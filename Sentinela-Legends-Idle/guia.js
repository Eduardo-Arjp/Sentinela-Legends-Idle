// Leituras e contas do guia de cada campeão. Nada aqui toca na página, então dá para testar no Node.
var SENT_GUIA = (() => {
  'use strict';
  const num = s => { const v = parseFloat(String(s).replace(/\./g, '').replace(',', '.').replace('−', '-')); return Number.isFinite(v) ? v : null; };
  // Dica do jogo sobre um item: quanto o Poder muda, quem sai e quanto a peça vale para o campeão aberto.
  function lerPoder(t) {
    t = String(t || ''); const a = /Poder ao (?:trocar|equipar)\s+([\d.]+)\s*\(\s*([+−-]?[\d.]+(?:,\d+)?)\s*\)/.exec(t), b = /(?:^|\n)\s*Poder (?:do item|neste conjunto)\s+([\d.]+(?:,\d+)?)/.exec(t), d = /Diferença entre os itens\s+([+−-]?[\d.]+(?:,\d+)?)/.exec(t), s = /No lugar de ([^\n]+?)(?: \+\d+)?\s*(?:\n|$)/.exec(t), e = /Equipado · (?:poder do item|neste conjunto)\s+([\d.]+(?:,\d+)?)/.exec(t), f = /Faixa (\d+)/.exec(t), q = /Qualidade (SSS|SS|S|A|B|C|D)\b/.exec(t);
    const usa = /Item [^\n]*· equipado|(?:Botas|Item)[^\n]* · equipado/.test(t); if (!a && !b && !(usa && e)) return null;
    return { tot: a ? num(a[1]) - num(a[2]) : null, dif: a ? num(a[2]) : d ? num(d[1]) : null, vale: b ? num(b[1]) : usa && e ? num(e[1]) : null, sai: s ? s[1].trim() : '', valeSai: e && !usa ? num(e[1]) : null, f: f ? +f[1] : 0, l: q ? q[1] : '', /* em foco, o jogo dá o valor da peça junto com as outras que ele veste; fora de foco, o dela sozinha */ nj: /neste conjunto/.test(t) };
  }
  const ATR = ['Dano de ataque', 'Velocidade de ataque', 'Chance de crítico', 'Dano crítico', 'Letalidade', 'Penetração de armadura', 'Roubo de vida', 'Alcance', 'Poder de habilidade', 'Aceleração de habilidade', 'Penetração mágica', 'Vampirismo universal', 'Cura e escudo', 'Vida', 'Armadura', 'Resistência mágica', 'Regeneração de vida', 'Tenacidade', 'Mana', 'Regeneração de mana', 'Velocidade de movimento'];
  // Janela Atributos (V): nome numa linha, número na seguinte.
  function lerAtributos(t) {
    const l = String(t || '').split('\n').map(x => x.trim()).filter(Boolean), o = {}; for (let i = 0; i + 1 < l.length; i++) if (ATR.includes(l[i]) && /^[\d.,]+( mil| mi)?(%|\/s)?$/.test(l[i + 1])) o[l[i]] = l[i + 1];
    return Object.keys(o).length > 5 ? o : null;
  }
  // Dica de um item da mochila: o que cada atributo ganha ou perde na troca. Espaço vago: tudo o que a peça dá.
  function lerMuda(t) {
    t = String(t || ''); if (/· equipado/.test(t)) return null; const s = /No lugar de ([^\n]+?)(?: \+\d+)?\s*(?:\n|$)/.exec(t), i = t.search(/Equipado · poder do item/), un = x => x.replace(/^Regeneração de (vida|mana) base$/, 'Regeneração de $1').trim(), l = [];
    if (s) { if (i < 0) return null; for (const m of t.slice(i).matchAll(/\n([^\n▲▼]+?)\s*[▲▼]\s*([+−-][\d.,]+%?)/g)) l.push([un(m[1]), m[2].replace('-', '−')]); }
    else { const c = t.split(/✦|\n\s*Poder do item|\n\s*Venda/)[0]; for (const m of c.matchAll(/\n([^\n(]+)\n\s*(\+[\d.,]+%?)(?=\s*(?:\n|$))/g)) if (!/^(Diferença|Poder ao)/.test(m[1])) l.push([un(m[1]), m[2]]); if (!l.length) return null; }
    return { l, sai: s ? s[1].trim() : '' };
  }
  // Aba Caçada do Hunt Analyzer.
  function lerSessao(t, numero) {
    t = String(t || '').replace(/[\u00a0\u202f]/g, ' ').replace(/\s*\n\s*/g, '\n'); const ab = /Monstros abatidos\n[\d.]+ · ([\d.]+)\/h/i.exec(t), m = /sessão\s+(?=\d+ ?(?:h|min))(?:(\d+) ?h ?)?(?:(\d+) ?min)?/i.exec(t), v = r => { const x = r.exec(t); return x ? numero(x[1]) : null; }, q = '([\\d.,]+(?: (?:mil|mi|bi))?)';
    const xp = v(new RegExp('XP por hora\\n' + q, 'i')), mo = /Mortes\n(\d+)/i.exec(t), sa = new RegExp('Saldo\\n[^\\n]*\\n([+−-])?' + q + ' por hora', 'i').exec(t);
    if (!m || xp === null || !mo) return null;
    return { min: (+m[1] || 0) * 60 + (+m[2] || 0), xp, ouro: v(new RegExp('Ouro por hora\\n' + q, 'i')) || 0, saldo: sa ? numero(sa[2]) * (/[−-]/.test(sa[1] || '') ? -1 : 1) : null, mortes: +mo[1], dps: v(new RegExp('Dano · por segundo\\n[^\\n]*· ' + q, 'i')) || 0, ...(ab ? { ab: numero(ab[1]) } : {}) };
  }
  // Compara a caçada fixada (a) com a de agora (b), no mesmo campeão e zona.
  function comparar(a, b) {
    if (b.em - (b.min + 1) * 60000 < a.em) return { espera: 'Troque o item, clique em Zerar no Hunt Analyzer (H) e volte com 10 minutos ou mais.' };
    if (Math.abs(a.n - b.n) > 1) return { espera: `Ele estava no nível ${a.n} e agora está no ${b.n}. Fixe de novo para comparar.` };
    const pct = (x, y) => x > 0 && y > 0 ? (y / x - 1) * 100 : null, it = (x, y) => { const s = y.slice(); return x.filter(k => { const i = s.indexOf(k); if (i < 0) return true; s.splice(i, 1); return false; }); };
    return { xp: pct(a.xp, b.xp), ab: pct(a.ab, b.ab), mo: [a, b].map(s => s.mortes * 60 / s.min), sai: a.it && b.it ? it(a.it, b.it) : null, entra: a.it && b.it ? it(b.it, a.it) : null, curta: Math.min(a.min, b.min) < 30 };
  }
  // Três iguais, sem refino e destrancados. D e C nunca falham; B passa em 25%.
  function trios(itens) {
    const g = new Map(); for (const x of itens) if (!x.t && !x.r && ['D', 'C', 'B'].includes(x.l)) { const k = [x.id, x.l, x.f || 0, x.min || 0].join(); g.set(k, [...(g.get(k) || []), x]); }
    return [...g.values()].filter(l => l.length >= 3).map(l => ({ x: l[0], n: l.length, vezes: Math.floor(l.length / 3), vira: { D: 'C', C: 'B', B: 'A' }[l[0].l], certo: l[0].l !== 'B' }));
  }
  // Combo de talentos que está quase completo.
  function combo(champ, mapa, arv, custo) {
    let m = null; for (const [n, ids, e] of champ.c) { let falta = 0, tem = 0; const quais = []; for (const i of ids) { const no = mapa[i]; if (!no) { falta = 1e9; break; } const de = arv[i] || 0; tem += de; if (de < no.t.l) { falta += custo(no, no.t.l) - custo(no, de); quais.push(`${no.t.n} ${de}→${no.t.l}`); } } if (tem && falta && falta <= 12 && (!m || falta < m.falta)) m = { n, e, falta, quais }; }
    return m;
  }
  return { comparar, num, lerAtributos, lerMuda, lerPoder, lerSessao, trios, combo };
})();
if (typeof module !== 'undefined') module.exports = SENT_GUIA;

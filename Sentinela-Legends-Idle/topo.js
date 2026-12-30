// Lê o Salão da fama (tecla R) e os perfis públicos: nível, Poder, itens e atributos. Só navega e olha; não fala com ninguém nem muda nada.
var SENT_TOPO = (() => {
  'use strict';
  const NOMES = { 'Dano de ataque': 'ad', 'Velocidade de ataque': 'as', 'Chance de crítico': 'critC', 'Dano crítico': 'critD', 'Letalidade': 'letal', 'Penetração de armadura': 'penA', 'Roubo de vida': 'roubo', 'Alcance': 'alc', 'Poder de habilidade': 'ap', 'Aceleração de habilidade': 'haste', 'Vampirismo universal': 'vamp', 'Cura e escudo': 'cura', 'Vida': 'vida', 'Armadura': 'arm', 'Resistência mágica': 'rm', 'Regeneração de vida': 'regV', 'Tenacidade': 'tenac', 'Mana': 'mana', 'Regeneração de mana': 'regM', 'Velocidade de movimento': 'ms' };
  const ROT = Object.keys(NOMES).sort((a, b) => b.length - a.length), num = t => +t.replace(/\./g, '').replace(',', '.');
  // "Poder de habilidade 1.047 Aumenta o dano…" -> { ap: 1047 }. A penetração mágica vem "20 + 8%".
  function lerAtributos(linhas) {
    const o = {}; for (const bruta of linhas) {
      const t = bruta.replace(/\s+/g, ' ').trim(), pm = /^Penetração mágica ([\d.,]+)(%?)(?: \+ ([\d.,]+)%)?/.exec(t); if (pm) { const f = pm[2] ? 0 : num(pm[1]), p = (pm[2] ? num(pm[1]) : pm[3] ? num(pm[3]) : 0) / 100; if (Number.isFinite(f + p)) { o.penMF = f; o.penM = p; } continue; }
      const n = ROT.find(r => t.startsWith(r + ' ')), m = n && /^([\d.,]+)\s*(%|mil(?=\s|$)|mi(?=\s|$))?/.exec(t.slice(n.length + 1)); const v = m && num(m[1]) * ({ '%': .01, mil: 1e3, mi: 1e6 }[m[2]] || 1); if (Number.isFinite(v)) o[NOMES[n]] = v; // "11,6 mil" de vida
    } return o;
  }
  const lerDica = d => ({ f: +(/Faixa (\d+)/.exec(d.innerText) || [])[1] || 0, g: [...((d.querySelector('.it-soc') || {}).children || [])].map(e => { const i = e.querySelector('img'), m = /gem-(\w+)\./.exec(i && i.getAttribute('src') || ''), p = /(\d+)\s*%/.exec(e.textContent); return m && p ? [m[1], +p[1]] : null; }).filter(Boolean) });
  const dorme = ms => new Promise(r => setTimeout(r, ms)), visto = e => e && e.getClientRects().length > 0, acha = s => [...document.querySelectorAll(s)].find(visto);
  let parado = () => false; // quem pediu a leitura diz se é para parar
  async function espera(f, ms = 4000) { const t = Date.now(); for (;;) { if (parado()) return null; const v = f(); if (v) return v; if (Date.now() - t > ms) return null; await dorme(60); } }
  const texto = e => (e.innerText || '').replace(/\s+/g, ' ').trim(), botao = (raiz, re) => [...raiz.querySelectorAll('button')].find(b => visto(b) && re.test(texto(b)));
  async function dicaDe(b, nome) {
    const r = b.getBoundingClientRect(), ev = (t, X) => b.dispatchEvent(new X(t, { bubbles: !/enter|leave/.test(t), clientX: r.left + 6, clientY: r.top + 6, pointerType: 'mouse' }));
    for (const [t, X] of [['pointerover', PointerEvent], ['pointerenter', PointerEvent], ['mouseover', MouseEvent], ['mouseenter', MouseEvent], ['pointermove', PointerEvent], ['mousemove', MouseEvent]]) ev(t, X);
    const d = await espera(() => { const j = acha('.it-tip'); return j && j.innerText.includes(nome) && /Faixa \d/.test(j.innerText) ? j : null; }, 900), o = d ? lerDica(d) : { f: 0, g: [] };
    for (const [t, X] of [['pointerout', PointerEvent], ['pointerleave', PointerEvent], ['mouseout', MouseEvent], ['mouseleave', MouseEvent]]) ev(t, X); return o;
  }
  // No perfil o rótulo do item é só o nome: a letra e o refino estão desenhados em cima.
  const lerItemPerfil = b => { const f = /\/items\/([a-z0-9-]+)\.png/.exec((b.querySelector('img') || { getAttribute() {} }).getAttribute('src') || ''), l = b.querySelector('.it-ql'), r = b.querySelector('.it-ref'); return f && l ? { id: f[1], l: l.textContent.trim(), r: r ? Math.min(10, +r.textContent.replace(/\D/g, '') || 0) : 0 } : null; };
  // Desde 29/12 o Perfil tem uma aba por campeão embaixo, os itens em volta do boneco e os atributos numa janela por cima.
  const abas = w => [...w.querySelectorAll('.fi-faces [role="tab"]')].map(b => { const m = /^(.+), Nível ([\d.]+)$/.exec(b.getAttribute('aria-label') || ''); return m && { b, n: m[1], nivel: num(m[2]) }; }).filter(Boolean);
  const fichaAberta = () => { const a = acha('.fi-all'); return a && a.closest('[role=dialog]'); };
  async function fecharFicha() { const d = fichaAberta(), x = d && d.querySelector('.qw-x'); if (x) { x.click(); await espera(() => !fichaAberta(), 2000); } }
  async function lerPerfilNovo(w, champNome) {
    const a = abas(w).find(x => x.n === champNome); if (!a) return null; if (a.b.getAttribute('aria-selected') !== 'true') a.b.click();
    const cab = () => texto(w.querySelector('.fi-cn') || w), pod = () => num((/([\d.]+)$/.exec(texto(w.querySelector('.fi-pow') || w)) || [])[1] || '0'), pecas = () => [...w.querySelectorAll('.fi-gear .it-slot, .fi-boot .it-slot')];
    if (!await espera(() => cab().startsWith(champNome) && new RegExp('Nível ' + a.nivel + '(?!\\d)').test(cab().replace(/\./g, '')) && pecas().length, 6000)) return null;
    let ant = '', vezes = 0; await espera(() => { const k = pod() + pecas().map(b => b.getAttribute('aria-label')).join(); vezes = k === ant ? vezes + 1 : 0; ant = k; return vezes >= 4; }, 2500); // o nome muda antes dos itens
    const itens = []; for (const b of pecas()) { const it = lerItemPerfil(b); if (!it) continue; itens.push({ ...it, ...await dicaDe(b, b.getAttribute('aria-label') || '') }); if (itens.length === 7) break; }
    const poder = pod(), mais = w.querySelector('.fi-more') || botao(w, /^Todos os atributos$/); if (!mais) return null; mais.click();
    const f = await espera(() => { const d = fichaAberta(); return d && d.querySelectorAll('.fi-all .fi-li').length > 15 && d.innerText.includes(champNome) ? d : null; }, 4000); if (!f) { await fecharFicha(); return null; }
    const at = lerAtributos([...f.querySelectorAll('.fi-all .fi-li')].map(e => e.innerText)); await fecharFicha(); if (Object.keys(at).length < 8) return null;
    return { nivel: a.nivel, poder, itens, at };
  }
  async function lerPerfil(champNome) {
    const w = acha('.pf-win'); if (!w) return null; if (w.querySelector('.fi-faces')) return lerPerfilNovo(w, champNome); let card = null;
    for (let v = 0; v < 6 && !card; v++) { card = [...w.querySelectorAll('.pf-card')].find(c => texto(c).replace(/ \d+$/, '') === champNome); if (!card) { const n = w.querySelector('.pf-next'); if (!n || n.disabled) return null; n.click(); await dorme(250); } }
    if (!card) return null; card.click(); const nivel = +(/(\d+)$/.exec(texto(card)) || [])[1] || 0;
    const cab = () => texto(w), certo = await espera(() => new RegExp(champNome + '.{0,60}Nível ' + nivel).test(cab().replace(texto(card), '')), 5000); if (!certo) return null;
    const volta = botao(w, /^Só o principal$/); if (volta) { volta.click(); await dorme(200); }
    await espera(() => w.querySelector('.pf-eq .it-slot'), 4000); const itens = [];
    for (const b of w.querySelectorAll('.pf-eq .it-slot')) { const it = lerItemPerfil(b); if (!it) continue; itens.push({ ...it, ...await dicaDe(b, b.getAttribute('aria-label') || '') }); if (itens.length === 7) break; }
    const todos = botao(w, /^Todos os atributos$/); if (!todos) return null; todos.click(); if (!await espera(() => w.querySelectorAll('.pf-all .pf-li').length > 15, 4000)) return null;
    const at = lerAtributos([...w.querySelectorAll('.pf-all .pf-li')].map(e => e.innerText)); if (Object.keys(at).length < 8) return null; // ficha que não entendi não serve para deduzir nada
    return { nivel, poder: num((/Poder ([\d.]+)/.exec(cab()) || [])[1] || '0'), itens, at };
  }
  // Deixa o Salão da fama aberto em Poder, com o campeão escolhido.
  // O jogo demora a carregar e ignora clique enquanto carrega: olha o que falta, clica, espera e confere de novo.
  // Sem campeão, fica na aba Conta, que é o ranking do servidor.
  let velha = null, cliquei = 0; // lista que o jogo não trocou da última vez, e quando pedi para abrir
  async function abrirSalao(champNome, ms = 20000) {
    await fecharFicha();
    const t0 = Date.now(), qual = champNome || 'Conta'; let ult = 0, folga = 0, antes = null, igual = '', vezes = 0;
    const lista = w => texto(w.querySelector('.rk-hall') || w), clica = (b, f, w) => { if (b && Date.now() - ult > folga) { if (w) antes = lista(w); b.click(); ult = Date.now(); folga = f; } };
    if (velha && velha.qual === qual) { antes = velha.l; ult = t0; }
    for (; Date.now() - t0 < ms && !parado(); await dorme(120)) {
      const w = acha('.rk-win');
      if (!w) { const pf = acha('.pf-win'), vo = pf && botao(pf, /^Voltar$/); if (vo) clica(vo, 1500); else if (!pf) clica([...document.querySelectorAll('button[aria-label^="Ranking"],button[aria-label^="Salão da fama"]')].find(visto), 6000), cliquei = Math.max(cliquei, ult); continue; }
      if (!folga || folga === 6000) { folga = 1; } const t = botao(w, champNome ? /^Poder$/ : /^Conta$/); if (!t) continue;
      if (!t.classList.contains('is-active')) { clica(t, 1500, w); continue; }
      if (champNome) { const c = [...w.querySelectorAll('.rk-pick button')].find(b => b.getAttribute('aria-label') === champNome); if (!c) continue; if (c.getAttribute('aria-checked') !== 'true') { clica(c, 1500, w); continue; } }
      const l = lista(w); if (l === antes && Date.now() - ult > 12000) { velha = { qual, l }; return null; } // a lista não trocou: melhor avisar do que ler a do campeão anterior
      if (!w.querySelector('.rk-go') || l === antes) { vezes = 0; continue; }
      vezes = l === igual ? vezes + 1 : 0; igual = l; if (vezes >= 2) { velha = null; return w; } // parou de mudar
    }
    return null;
  }
  function primeiros(w, n) {
    const l = [1, 2, 3].map(k => w.querySelector('.rk-step.is-' + k)).concat([...w.querySelectorAll('.rk-row:not(.is-me)')]).filter(Boolean).map(e => e.querySelector('.rk-go[aria-label^="Perfil de "]')).filter(Boolean).map(b => b.getAttribute('aria-label').slice(10));
    return [...new Set(l)].slice(0, n);
  }
  // Lugar de cada um contando a própria pessoa, que não entra na leitura.
  function posicoes(w) {
    const l = [1, 2, 3].map(k => w.querySelector('.rk-step.is-' + k)).filter(Boolean).concat([...w.querySelectorAll('.rk-row')]), m = new Map(); let n = 0;
    for (const e of l) { const b = e.querySelector('.rk-go[aria-label^="Perfil de "]'), k = b ? b.getAttribute('aria-label').slice(10) : e.classList.contains('is-me') ? '\0eu' : ''; if (k && !m.has(k)) m.set(k, ++n); }
    return m;
  }
  // Todos os campeões do perfil, com o nível, do mais upado para o menos. Volta para a primeira página no fim.
  async function campeoesDoPerfil() {
    const w = acha('.pf-win'), m = new Map(); if (!w) return []; if (w.querySelector('.fi-faces')) return abas(w).map(({ n, nivel }) => ({ n, nivel })).sort((a, b) => b.nivel - a.nivel);
    const junta = () => { const n = m.size; for (const c of w.querySelectorAll('.pf-card')) { const x = /^(.+?) (\d+)$/.exec(texto(c)); if (x) m.set(x[1], +x[2]); } return m.size > n; }, passa = async s => { const b = w.querySelector(s); if (!b || b.disabled) return false; b.click(); await dorme(250); return true; };
    junta(); let v = 0; while (v < 8 && await passa('.pf-next')) { v++; if (!junta()) break; } for (; v > 0; v--) if (!await passa('.pf-prev')) break;
    return [...m].map(([n, nivel]) => ({ n, nivel })).sort((a, b) => b.nivel - a.nivel);
  }
  // Quem abriu fui eu, então eu fecho. Voltar do perfil reabre o ranking com atraso, por isso espera um pouco.
  async function fecharSalao() {
    await fecharFicha();
    const t = Date.now(); let ult = cliquei, fechei = false; // se pedi para abrir agora há pouco, espero abrir para fechar
    while (Date.now() - t < 20000) {
      const pf = acha('.pf-win'), rk = acha('.rk-win'), b = rk ? rk.querySelector('.qw-x') : pf ? botao(pf, /^Voltar$/) || pf.querySelector('.qw-x') : null;
      if (b) { b.click(); ult = Date.now(); fechei = !!rk; } else if (fechei || Date.now() - ult > 8000) return;
      await dorme(500);
    }
  }
  // champNome vazio: os primeiros do servidor, cada um com o campeão mais upado dele.
  async function ler(champNome, { n = 5, anda = () => {}, parar = () => false }) {
    parado = parar; const l = [], estava = !!acha('.rk-win'); let w = await abrirSalao(champNome); if (!w && !parar()) { if (!estava) await fecharSalao(); throw new Error('Não consegui abrir o Salão da fama. Tente de novo em alguns segundos.'); }
    const nomes = w ? primeiros(w, n) : [], lugar = w ? posicoes(w) : new Map(); if (!nomes.length && !parar()) { if (!estava) await fecharSalao(); throw new Error('O ranking abriu vazio. Tente de novo em alguns segundos.'); }
    for (const [i, nome] of nomes.entries()) for (let v = 0; v < 2; v++) { // perfil que não carregou ganha mais uma chance
      if (parar()) break; anda(i, nomes.length, nome); if (i || v) w = await abrirSalao(champNome); if (!w) break;
      const b = [...w.querySelectorAll('.rk-go')].find(x => x.getAttribute('aria-label') === 'Perfil de ' + nome); if (!b) continue; const caixa = b.closest('.rk-row,.rk-step'), conta = champNome || !caixa ? 0 : Math.max(0, ...(texto(caixa).match(/\b\d{1,3}(?:\.\d{3})+\b/g) || []).map(num)); b.click();
      if (!await espera(() => { const p = acha('.pf-win'); if (!p) return null; const id = p.querySelector('.fi-name'); return id ? (texto(id).endsWith(nome) && p.querySelector('.fi-faces [role="tab"]') ? p : null) : texto(p).startsWith(nome) && p.querySelector('.pf-card') ? p : null; }, 8000)) continue;
      const todos = champNome ? null : await campeoesDoPerfil(), qual = champNome || (todos[0] || {}).n; if (!qual) continue;
      const p = await lerPerfil(qual); if (p && p.itens.length) { l.push({ nome, pos: lugar.get(nome) || i + 1, ...p, ...(todos ? { champ: qual, conta, todos } : {}) }); break; }
    }
    l.pedidos = nomes.length; const parou = parar(); parado = () => false;
    if (!estava) await fecharSalao(); else if (!parou) await abrirSalao(champNome, 8000); else { const pf = acha('.pf-win'), vo = pf && botao(pf, /^Voltar$/); if (vo) vo.click(); }
    return l;
  }
  return { ler, lerAtributos, lerPerfil, primeiros, posicoes, abrirSalao };
})();
if (typeof module !== 'undefined') module.exports = SENT_TOPO;

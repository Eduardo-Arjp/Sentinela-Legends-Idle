// Regras do jogo e contas. Nada aqui toca na página, então dá para testar no Node.
var SENT = (function () {
  'use strict';
  const PORTAO = [0, 0, 6, 6, 14, 30, 30, 45, 45, 45, 70, 100, 100, 140, 190, 190, 190];
  const CUSTO = [1, 1, 1, 1, 4, 3, 3, 7, 7, 7, 8, 5, 5, 13, 0, 0, 0];
  const LETRAS = ['D', 'C', 'B', 'A', 'S', 'SS', 'SSS'];
  const FORCA = { D: 73, C: 82, B: 91, A: 100, S: 110, SS: 121, SSS: 134 };
  const REFINO = [0, 2, 4, 7, 10, 14, 18, 23, 29, 36, 45];
  const OURO_REFINO = { D: 1250, C: 2500, B: 5000, A: 10000, S: 20000, SS: 40000, SSS: 80000 };
  const CHANCE = [[97, 95, 92, 90, 88, 84, 78], [93, 90, 87, 84, 80, 75, 67], [88, 85, 81, 77, 72, 66, 56], [83, 80, 75, 70, 65, 57, 46], [74, 70, 65, 60, 55, 45, 40], [54, 50, 45, 40, 35, 28, 24], [50, 47, 43, 39, 34, 27, 23], [44, 41, 37, 33, 29, 24, 21], [38, 35, 31, 27, 24, 21, 18], [32, 29, 25, 21, 18, 15, 12]];
  const CERTA = [[2, 2, 2, 2, 2, 2, 2], [2, 2, 2, 2, 2, 2, 3], [2, 2, 2, 2, 3, 3, 3], [2, 2, 2, 3, 3, 3, 4], [3, 3, 3, 3, 3, 4, 4], [3, 3, 4, 4, 5, 6, 7], [3, 4, 4, 4, 5, 6, 7]];
  // nome, começo, fim, nível que abre, chefe, abates por equipamento, dá lendário
  const ZONAS = [
    ['Rota Inferior', 1, 25, 1, ''], ['Rota do Meio', 15, 45, 13, 'Super Tropa gigante'], ['Krugs · Azul', 30, 65, 26, 'Aronguejo'],
    ['Lobos · Azul', 50, 95, 43, 'Vastilarva ×3'], ['Acuâminas · Azul', 80, 130, 68, ''], ['Rubrivira · Azul', 110, 160, 95, 'Dragão'],
    ['Rota Superior', 140, 190, 125, 'Arauto'], ['Gromp · Azul', 170, 220, 155, ''], ['Azuporã · Azul', 205, 255, 190, 'Barão'],
    ['Rota Inferior Vermelha', 240, 285, 225, ''], ['Krugs · Vermelho', 265, 315, 250, ''], ['Lobos · Vermelho', 295, 345, 280, ''],
    ['Rota do Meio Vermelha', 325, 370, 310, ''], ['Acuâminas · Vermelho', 350, 395, 335, ''], ['Rubrivira · Vermelho', 380, 425, 365, ''],
    ['Rota Superior Vermelha', 410, 460, 395, ''], ['Gromp · Vermelho', 440, 485, 425, ''], ['Azuporã · Vermelho', 465, 500, 450, '']
  ].map(z => ({ n: z[0], de: z[1], ate: z[2], abre: z[3], chefe: z[4] }));

  const simples = s => String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[’']/g, "'").replace(/\s+/g, ' ').trim();
  const pontosNoNivel = n => n < 6 ? n + 1 : Math.min(n, 500);
  const nivelDosPontos = p => p <= 6 ? Math.max(1, p - 1) : p;

  // ---------- árvore ----------
  function mapa(champ) {
    if (champ._m) return champ._m;
    const m = { [champ.r.i]: { t: champ.r, p: -1, r: -1 } }, nome = { [simples(champ.r.n)]: champ.r.i };
    champ.p.forEach((c, p) => c.t.forEach((t, r) => { m[t.i] = { t, p, r }; nome[simples(t.n)] = t.i; }));
    Object.defineProperty(champ, '_m', { value: { m, nome }, enumerable: false });
    return champ._m;
  }
  const custoAte = (no, l) => no.p < 0 ? l : no.r >= 14 ? [0, 40, 100][l] : CUSTO[no.r] * l;
  function gasto(champ, b, caminho) {
    const { m } = mapa(champ); let s = 0;
    for (const i in b) if (m[i] && (caminho === undefined || m[i].p === caminho)) s += custoAte(m[i], b[i]);
    return s;
  }
  function abaixo(champ, b, no) {
    const { m } = mapa(champ); let s = 0;
    for (const i in b) if (m[i] && m[i].p === no.p && PORTAO[m[i].r] < PORTAO[no.r]) s += custoAte(m[i], b[i]);
    return s;
  }
  function pode(champ, b, id) {
    const { m } = mapa(champ), no = m[id];
    if (no.p < 0) return true;
    const g = no.r >= 14 ? [14, 15, 16] : (no.r >= 7 && no.r <= 9) ? [7, 8, 9] : null;
    if (g && g.some(r => { const o = champ.p[no.p].t[r].i; return o !== id && b[o] > 0; })) return false;
    return abaixo(champ, b, no) >= PORTAO[no.r];
  }
  // Próximos passos do plano a partir do que a pessoa JÁ tem, mesmo se ela saiu da ordem.
  function proximos(champ, plano, tem, limite) {
    const { m } = mapa(champ), b = Object.assign({}, tem), saida = [], passos = champ.b[plano];
    let total = gasto(champ, b);
    while (saida.length < (limite || 99)) {
      const s = passos.find(([id, l]) => (b[id] || 0) < l && pode(champ, b, id));
      if (!s) break;
      const [id, l, pico] = s, de = b[id] || 0, custo = custoAte(m[id], l) - custoAte(m[id], de);
      if (total + custo > 500) break;
      b[id] = l; total += custo;
      saida.push({ id, de, para: l, max: m[id].t.l, custo, porNivel: custo / (l - de), total, nivel: nivelDosPontos(total), pico: !!pico, t: m[id].t, caminho: m[id].p });
    }
    return saida;
  }
  // Sem ter lido a árvore: supõe que os pontos gastos seguiram o plano.
  function supor(champ, plano, pontos) {
    const { m } = mapa(champ), b = {}; let resta = pontos;
    for (const [id, l] of champ.b[plano]) {
      const de = b[id] || 0;
      for (let x = de + 1; x <= l; x++) {
        const c = custoAte(m[id], x) - custoAte(m[id], x - 1);
        if (c > resta) return b;
        b[id] = x; resta -= c;
      }
    }
    return b;
  }
  // Caminhos que transformam Vida/Armadura em dano só rendem com o set.
  const pedeSet = c => /Vida|Armadura/.test(c.dep);
  // Quanto cada caminho rende perto deste nível, em % do melhor. Junta a faixa de agora com as duas seguintes,
  // para não mandar redistribuir a cada faixa nova.
  const FAIXAS = [1, 20, 50, 100, 150, 200, 250, 300, 350, 400, 450, 500], EMPATE = 95;
  function teto(champ, nivel) {
    let v = champ.s;
    if (champ.t) {
      let k = 0; while (k < 11 && FAIXAS[k + 1] <= (nivel || 1)) k++;
      const l = champ.t.slice(k, k + 3); v = [0, 1, 2].map(i => l.reduce((a, x) => a + x[i], 0) / l.length);
    }
    const mx = Math.max(...v); return v.map(x => Math.round(x / mx * 100));
  }
  function selo(champ, nivel, i) {
    const v = teto(champ, nivel), mx = Math.max(...v), perto = v.filter(x => x >= EMPATE).length;
    return v[i] >= EMPATE ? { bom: true, t: perto > 1 ? 'Empatado entre os melhores' : 'O que mais rende na simulação', v: v[i] } : { bom: false, t: v[i] + '% do melhor caminho', v: v[i] };
  }
  function escolher(champ, tem, nivel, fixo, usa) {
    if (fixo === 0 || fixo === 1 || fixo === 2) return { i: fixo, por: 'fixo' };
    const g = [0, 1, 2].map(p => gasto(champ, tem || {}, p)), mx = Math.max(...g);
    if (mx >= 4 && g.filter(x => x === mx).length === 1) return { i: g.indexOf(mx), por: 'investido' };
    // árvore ainda não lida ou sem pontos: os itens que ele já usa contam qual é a build
    const q = [0, 1, 2].map(p => new Set((usa || []).map(x => x.id).filter(x => champ.p[p].s.slice(0, 6).includes(x))).size), mq = Math.max(...q);
    if (mq >= 2 && q.filter(x => x === mq).length === 1) return { i: q.indexOf(mq), por: 'itens' };
    const tt = teto(champ, nivel), ordem = [0, 1, 2].sort((a, b) => tt[b] - tt[a]);
    if (nivel < 60) { const a = ordem.find(i => !pedeSet(champ.p[i])); if (a !== undefined) return { i: a, por: a === ordem[0] ? 'melhor' : 'cedo' }; }
    return { i: ordem[0], por: 'melhor' };
  }
  function lerNo(rotulo) {
    const p = String(rotulo || '').split(' · '); if (p.length < 3) return null;
    const m = /^(\d+)\s*\/\s*(\d+)$/.exec(p[p.length - 1].trim());
    return m && /^(P|Q|W|E|R|Passiva)$/.test(p[0].trim()) ? { n: p[1].trim(), tem: +m[1], max: +m[2] } : null;
  }
  function lerArvore(champ, rotulos) {
    const { nome } = mapa(champ), b = {}; let achou = 0;
    for (const r of rotulos) { const x = lerNo(r); if (!x) continue; const id = nome[simples(x.n)]; if (id) { achou++; if (x.tem) b[id] = x.tem; } }
    return achou >= 40 ? b : null;
  }

  // ---------- hunts ----------
  // Tudo sai das estimativas que o mapa do jogo faz para o campeão em foco, com os itens e a árvore dele.
  function minutos(t) { // "1 a cada 2 h 30 min" -> 150; "1 a cada 90 abates" -> null
    let s = 0, tem = false; const u = { s: 1 / 60, seg: 1 / 60, min: 1, h: 60, hora: 60, dia: 1440, semana: 10080, mes: 43200, ano: 525600 };
    for (const m of simples(String(t).replace(/^.*?1 a cada /, '').replace(/(\d)\.(?=\d{3}(?!\d))/g, '$1').replace(/(\d),(\d)/g, '$1.$2')).matchAll(/(\d+(?:\.\d+)?) ?(semana|hora|seg|mes|ano|dia|min|h|s)(?:es|s)?\b/g)) { s += +m[1] * u[m[2]]; tem = true; }
    return tem ? s : null;
  }
  function lerPino(rotulo) {
    const t = String(rotulo || '').replace(/\s+/g, ' ') /* o jogo usa espaço fixo entre o número e o mi */, z = ZONAS.filter(z => simples(t).startsWith(simples(z.n) + ' ')).sort((a, b) => b.n.length - a.n.length)[0]; if (!z) return null;
    const v = r => { const m = r.exec(t); return m ? numero(m[1]) : null; }, a = /abre no nível (\d+)/.exec(t);
    return { z: z.n, abre: a ? +a[1] : 0, xp: v(/([\d.,]+(?: (?:mil|mi|bi))?) XP\/h/), ouro: v(/([\d.,]+(?: (?:mil|mi|bi))?) ouro\/h/), morre: /costuma morrer|mortal/i.test(t) };
  }
  /* zonas: {nome: {xp, ouro, morre, l: {item: minutos}}}. falta: itens da build que ele não tem.
     Item que só vem na letra D vale menos: 73% dos atributos, contra 87% na média das letras C, B e A. */
  function hunts(zonas, falta, soD) {
    const l = Object.entries(zonas || {}).filter(([, z]) => z.xp > 0).map(([n, z]) => {
      let taxa = 0, nota = 0; const itens = []; for (const i of falta) { const m = z.l && z.l[i]; if (m > 0) { taxa += 1 / m; nota += (soD(i, n) ? .73 : .87) / m; itens.push([i, m]); } }
      return { n, xp: z.xp, ouro: z.ouro || 0, ab: z.ab || 0, morre: !!z.morre, lido: !!z.l, nota, cada: taxa ? 1 / taxa : null, itens: itens.sort((a, b) => a[1] - b[1]) };
    });
    const vivo = l.filter(z => !z.morre), top = k => vivo.filter(z => z[k] > 0).sort((a, b) => b[k] - a[k] || b.xp - a.xp)[0] || null;
    return { l, xp: top('xp'), ouro: top('ouro'), itens: top('nota') };
  }

  // ---------- time e zonas ----------
  function lerCartao(rotulo, champs) {
    const m = /^(.+?), nível (\d+)(?:, (.*))?$/.exec(String(rotulo || '').trim()); if (!m) return null;
    const id = Object.keys(champs).find(k => simples(champs[k].n) === simples(m[1])); if (!id) return null;
    const resto = m[3] || '', v = /vida em (\d+)%/.exec(resto);
    const z = ZONAS.filter(z => simples(resto).startsWith(simples(z.n))).sort((a, b) => b.n.length - a.n.length)[0];
    return { id, nivel: +m[2], zona: z ? z.n : '', vida: v ? +v[1] : null, cacando: /caçando/.test(resto), estado: resto.replace(/,? ?vida em \d+%/, '') };
  }
  const zonaIdeal = n => ZONAS.filter(z => z.de <= n).pop();
  const proximaZona = n => ZONAS.find(z => z.de > n) || null;
  const parteXp = (n, z) => n <= z.ate ? 100 : Math.max(10, 100 - 5 * (n - z.ate));

  // ---------- refino ----------
  // Média de ouro e essências; da +7 em diante a falha volta 1 nível.
  function refinar(letra, de, para) {
    const L = LETRAS.indexOf(letra), E = [], T = [];
    for (let n = 1; n <= 10; n++) {
      const p = CHANCE[n - 1][L] / 100, q = 1 - p, c = OURO_REFINO[letra] * n;
      if (n <= 7) { const k = CERTA[n - 1][L], t = (1 - Math.pow(q, k)) / p + Math.pow(q, k); E[n] = c * t; T[n] = t; }
      else { E[n] = (c + q * E[n - 1]) / p; T[n] = (1 + q * T[n - 1]) / p; }
    }
    let ouro = 0, ess = 0; const passos = [];
    for (let n = de + 1; n <= para; n++) { ouro += E[n]; ess += T[n]; passos.push({ n, ouro: E[n], ess: T[n], chance: CHANCE[n - 1][L] }); }
    return { ouro, ess, passos };
  }
  const forca = (letra, ref) => FORCA[letra] * (1 + REFINO[ref] / 100);

  // ---------- tempo ----------
  function ateHora(agora, horaUtc, diaSemana) {
    const d = new Date(agora); d.setUTCHours(horaUtc, 0, 0, 0);
    while (d.getTime() <= agora || (diaSemana !== undefined && d.getUTCDay() !== diaSemana)) d.setUTCDate(d.getUTCDate() + 1);
    return d.getTime() - agora;
  }
  const diaJogo = agora => new Date(agora - 9 * 3600e3).toISOString().slice(0, 10); // vira às 6h de Brasília
  function tempo(ms) {
    if (ms <= 0) return 'agora';
    const m = Math.floor(ms / 60000), d = Math.floor(m / 1440), h = Math.floor(m % 1440 / 60);
    if (!m) return 'menos de 1min';
    return d ? `${d}d ${h}h` : h ? `${h}h ${String(m % 60).padStart(2, '0')}min` : `${m}min`;
  }
  const n0 = n => Math.round(n).toLocaleString('pt-BR');
  function curto(n) {
    if (n === null || n === undefined || isNaN(n)) return '—';
    const f = (x, s) => x.toLocaleString('pt-BR', { maximumFractionDigits: x < 100 ? 1 : 0 }) + s;
    return n >= 1e9 ? f(n / 1e9, ' bi') : n >= 1e6 ? f(n / 1e6, ' mi') : n >= 1e4 ? f(n / 1e3, ' mil') : n0(n);
  }
  function numero(s) { // "189,3 mil" -> 189300
    const m = /([\d.]+(?:,\d+)?)\s*(bilh|bi|milh|mi(?!l)|mil|k)?/i.exec(String(s)); if (!m) return null;
    const u = (m[2] || '').toLowerCase(), k = u.startsWith('bi') ? 1e9 : (u === 'mil' || u === 'k') ? 1e3 : u.startsWith('mi') ? 1e6 : 1;
    return parseFloat(m[1].replace(/\./g, '').replace(',', '.')) * k;
  }
  const limpaCfg = (padrao, c) => { const o = Object.assign({}, padrao); for (const k in padrao) if (c && typeof c[k] === typeof padrao[k]) o[k] = c[k]; return o; };

  // "Faca de Statikk, qualidade B, +1, trancado" + "/items/statikk-shiv.png"
  // XP por hora medido pela barra do campeão. p: {k: zona, n: nível, cur, tot, base: XP acumulado no começo do nível}.
  // Média da última hora, como a do jogo. Guarda à parte os ganhos vistos um a um, para separar o XP de chefe.
  const JANELA_XP = 3600e3;
  function anotarXp(h, p, agora) {
    const tab = h && p.base !== undefined && h.base !== undefined;
    if (!h || h.k !== p.k || p.n < h.n || p.n > h.n + 1 && !tab) return { ...p, em: agora, ac: 0, vis: 0, g: [], l: [[agora, 0, 0]] };
    let g; if (tab) g = p.base + p.cur - h.base - h.cur; else if (p.n === h.n && p.tot === h.tot) g = p.cur - h.cur; else if (p.n > h.n && p.tot !== h.tot) g = h.tot - h.cur + p.cur; else return h; // nível e barra ainda não combinam: espera
    g = Math.max(0, g); // morrer tira XP, mas não muda o quanto ele ganha
    const dt = agora - h.em, perto = dt <= 4000, ac = h.ac + g, vis = h.vis + (perto ? dt : 0); let l = h.l, gs = perto && g ? [...h.g, [agora, g]] : h.g;
    if (agora - l[l.length - 1][0] >= 5000) { l = [...l, [agora, ac, vis]]; while (l.length > 2 && agora - l[1][0] >= JANELA_XP) l = l.slice(1); gs = gs.filter(x => x[0] > l[0][0]); }
    return { ...p, em: agora, ac, vis, g: gs, l };
  }
  function ritmoXp(h) {
    const a = h && h.l[0], b = h && h.l[h.l.length - 1]; if (!a || b[0] - a[0] < 60000 || b[1] <= a[1]) return null;
    const cru = (b[1] - a[1]) / (b[0] - a[0]) * 3600e3, g = h.g.filter(x => x[0] <= b[0]).map(x => x[1]), o = g.slice().sort((x, y) => x - y), meio = o[o.length >> 1], ms = b[2] - a[2];
    // Um chefe paga de 29 a 50 abates de uma vez; um monstro de elite, só 5.
    const comum = g.filter(x => x < meio * 20), chefe = g.length >= 8 && comum.length < g.length, sem = chefe && ms >= 60000 ? comum.reduce((x, y) => x + y, 0) / ms * 3600e3 : null;
    // Poucos ganhos e um deles enorme: ainda não dá para saber o que é chefe.
    if (g.length && g.length < 8 && o[o.length - 1] >= o[0] * 20) return null;
    // O chefe vem a cada centenas de abates. Num começo de medida ele pesaria como se viesse toda hora, então divido o XP dele por meia hora no mínimo.
    const doChefe = chefe ? g.filter(x => x >= meio * 20).reduce((x, y) => x + y, 0) : 0, v = sem !== null && b[0] - a[0] < 1800e3 ? Math.min(cru, sem + doChefe * 2) : cru;
    return { v, sem, ms: b[0] - a[0], falta: (h.tot - h.cur) / (sem || v) * 3600e3 };
  }
  // Ouro por hora do time inteiro, medido pelo ouro que entra na conta. p: {k: quem caça e onde, v: ouro agora, ok: nenhuma janela aberta, esp: ouro por ms que o jogo estima, se souber}.
  // Gasto, venda e prêmio não são caçada: o que muda com janela aberta, o que cai e o salto grande demais ficam de fora.
  function anotarOuro(h, p, agora) {
    if (!h || h.k !== p.k || agora - h.em > 600e3) return { ...p, em: agora, ac: 0, ms: 0, l: [[agora, 0, 0]] };
    const dt = agora - h.em, g = p.v - h.v, ritmo = h.ms >= 60000 ? h.ac / h.ms : 0;
    if (!p.ok || !h.ok || g < 0 || g > Math.min(p.esp ? 2 * Math.max(p.esp, ritmo) * (dt + 180e3) : Infinity, ritmo ? Math.max(30000, ritmo * (dt + 180e3)) : 60000 + dt)) return { ...h, v: p.v, ok: p.ok, em: agora };
    const ac = h.ac + g, ms = h.ms + dt; let l = h.l;
    if (agora - l[l.length - 1][0] >= 5000) { l = [...l, [agora, ac, ms]]; while (l.length > 2 && ms - l[1][2] >= JANELA_XP) l = l.slice(1); }
    return { ...p, em: agora, ac, ms, l };
  }
  function ritmoOuro(h) {
    const a = h && h.l[0], b = h && h.l[h.l.length - 1]; if (!a || b[2] - a[2] < 60000) return null;
    return { v: (b[1] - a[1]) / (b[2] - a[2]) * 3600e3, ms: b[2] - a[2] };
  }
  // Cartão do campeão que o jogo abre com o mouse: nome, XP/h e Ouro/h desta caçada.
  function lerDicaTime(t, champs) {
    const l = String(t || '').split('\n').map(x => x.trim()).filter(Boolean), id = Object.keys(champs).find(k => l.slice(0, 3).some(x => simples(x) === simples(champs[k].n)));
    const v = q => { const i = l.findIndex(x => simples(x) === q); return i >= 0 && l[i + 1] ? numero(l[i + 1]) || 0 : 0; };
    return id ? { id, xp: v(simples('XP/h')), ouro: v(simples('Ouro/h')) } : null;
  }
  // O que dá para comprar com os pontos que sobram no fim do plano. Cada opção é sozinha: não somam.
  function restantes(champ, plano, tem) {
    const b = { ...(tem || {}) }; for (const x of proximos(champ, plano, b)) b[x.id] = x.para;
    const saldo = 500 - gasto(champ, b), ops = [];
    for (const no of Object.values(mapa(champ).m)) {
      const t = no.t, de = b[t.i] || 0; if (de >= t.l || !pode(champ, b, t.i)) continue;
      let ate = de; while (ate < t.l && custoAte(no, ate + 1) - custoAte(no, de) <= saldo) ate++;
      if (ate > de) ops.push({ t, de, ate, custo: custoAte(no, ate) - custoAte(no, de) });
    }
    return { saldo, ops };
  }
  function lerItem(rotulo, foto, itens, porNome) {
    const m = /^(.+?), qualidade (D|C|B|A|S|SS|SSS)(?=,|$)(.*)$/.exec(rotulo || ''); if (!m) return null;
    const f = /\/items\/([a-z0-9-]+)\.png/.exec(foto || ''), id = f && itens[f[1]] ? f[1] : porNome[simples(m[1])]; if (!id) return null;
    const r = /, \+(\d+)/.exec(m[3]), n = /Precisa do nível (\d+)/.exec(m[3]);
    return { id, l: m[2], r: r ? Math.min(10, +r[1]) : 0, min: n ? +n[1] : 0, ...(/, trancado/.test(m[3]) ? { t: 1 } : {}) };
  }
  // Onde abrir uma janelinha de w × h: o canto que cobre menos. evita = [[caixa, peso]]; peso 5 ou mais não pode ser coberto.
  function lugarDica(w, h, W, H, item, tip, evita = []) {
    const l = [[item, 30], [tip, 12], ...evita].filter(x => x[0]), v = 8, ref = tip ? [tip, item] : [item], prende = (n, m) => Math.max(4, Math.min(n, m)), xs = [4, W - w - 4], ys = [4, H - h - 4];
    for (const [r, p] of l) if (p >= 5) { xs.push(r.x, r.x + r.w - w, r.x + r.w + v, r.x - w - v); ys.push(r.y, r.y + r.h - h, r.y + r.h + v, r.y - h - v); }
    const cobre = (x, y, r) => Math.max(0, Math.min(x + w, r.x + r.w) - Math.max(x, r.x)) * Math.max(0, Math.min(y + h, r.y + r.h) - Math.max(y, r.y)); let m = null;
    for (const a of xs) for (const b of ys) {
      const x = prende(a, W - w - 4), y = prende(b, H - h - 4); let n = 0, tapa = 0; for (const [r, p] of l) { const c = cobre(x, y, r); n += c * p; if (p >= 5) tapa += c; }
      for (const r of ref) n += 12 * Math.hypot(Math.max(0, r.x - x - w, x - r.x - r.w), Math.max(0, r.y - y - h, y - r.y - r.h)); if (!m || n < m.n - .01) m = { x, y, n, tapa };
    }
    return m;
  }
  // A wiki cola o título no texto: "Morte e ImpostosExecuta um monstro". Separa os títulos do que eles dizem.
  const textoItem = p => String(p || '').replace(/Interações(?:(?=Quando age)|(?=Com ))/g, 'Interações. ').replace(/(Quando age|Com outros itens|Com monstros)(?=[A-ZÀ-Ü])/g, '$1: ').replace(/([a-zà-ü)])(?=[A-ZÀ-Ü][a-zà-ü ])/g, '$1: ').trim();
  return { textoItem, teto, selo, lugarDica, restantes, lerItem, anotarXp, ritmoXp, anotarOuro, ritmoOuro, lerDicaTime, PORTAO, CUSTO, LETRAS, FORCA, REFINO, ZONAS, simples, pontosNoNivel, nivelDosPontos, mapa, custoAte, gasto, pode, proximos, supor, pedeSet, escolher, lerNo, lerArvore, minutos, lerPino, hunts, lerCartao, zonaIdeal, proximaZona, parteXp, refinar, forca, ateHora, diaJogo, tempo, n0, curto, numero, limpaCfg };
})();
if (typeof module !== 'undefined') module.exports = SENT;

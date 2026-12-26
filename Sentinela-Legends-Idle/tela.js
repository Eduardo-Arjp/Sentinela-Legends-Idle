// Arruma a tela do jogo: tamanho, lugar e o que fica escondido. Só mexe em estilo; desligar devolve tudo.
var SENT_TELA = (() => {
  'use strict';
  const PAINEIS = {
    mapa: { n: 'Minimapa', d: 'Com o nome da zona e o zoom', min: 60, max: 200, esconde: true, apaga: true },
    chat: { n: 'Chat', d: 'A caixa inteira', min: 60, max: 160 },
    time: { n: 'Campeões do time', d: 'Os retratos do lado direito', min: 50, max: 150 },
    camp: { n: 'Painel do campeão', d: 'Habilidades, vida, mana e itens', min: 50, max: 130 },
    menu: { n: 'Menu de cima', d: 'Mochila, Mercado e os outros botões', min: 50, max: 130 },
    perfil: { n: 'Seu nome e bônus', d: 'Canto de cima, à esquerda', min: 50, max: 130, esconde: true },
    vivo: { n: 'Quadro Ao vivo', d: 'Aviso de transmissões', min: 50, max: 130, esconde: true }
  };
  const FORMAS = ['jogo', 'coluna', 'linha'], ORDEM = ['menu', 'mapa', 'vivo', 'perfil', 'camp', 'chat', 'time'];
  const zero = () => ({ t: 100, f: [0, 0], c: [0, 0], o: false, a: 100 });
  const padrao = () => ({ v: 2, time: 'jogo', dx: 0, dy: 0, p: {} }); // dx e dy: ajuste fino dos campeões, igual na Fonte e na caçada
  const LADO = 1200, ALTO = 600;
  const de = (ui, k) => ({ ...zero(), ...(ui.p[k] || {}) });
  const limite = (v, a, b, d) => Number.isFinite(v) ? Math.max(a, Math.min(b, v)) : d;
  // Aceita o que vier do armazenamento ou de uma cópia colada, inclusive da versão 1.3.
  function limpar(u) {
    const s = padrao(); if (!u || typeof u !== 'object') return s; if (FORMAS.includes(u.time)) s.time = u.time;
    if (u.v !== 2) {
      const t = { time: u.timeTam, camp: u.campTam, menu: u.menuTam }; for (const k in t) if (Number.isFinite(t[k]) && t[k] !== 100) s.p[k] = { ...zero(), t: limite(t[k], PAINEIS[k].min, PAINEIS[k].max, 100) };
      return s; // o lugar antigo não vem: agora a lista desvia sozinha do menu e do mapa
    }
    s.dx = Math.round(limite(u.dx, -LADO, LADO, 0)); s.dy = Math.round(limite(u.dy, -ALTO, ALTO, 0));
    const par = x => Array.isArray(x) && x.length === 2 ? x.map(n => Math.round(limite(n, -4000, 4000, 0))) : [0, 0];
    for (const k in PAINEIS) { const x = u.p && u.p[k]; if (!x || typeof x !== 'object') continue; s.p[k] = { t: limite(x.t, PAINEIS[k].min, PAINEIS[k].max, 100), f: par(x.f), c: par(x.c), o: !!(PAINEIS[k].esconde && x.o), a: PAINEIS[k].apaga ? limite(x.a, 20, 100, 100) : 100 }; }
    return s;
  }
  const normal = x => x.t === 100 && !x.o && x.a === 100 && !x.f[0] && !x.f[1] && !x.c[0] && !x.c[1];

  function criar(lerCartao, host) {
    const mexidos = new Map(); let assin = '', alvos = [], erro = '', real = {}, depois = 0;
    function pinta(el, o) { let m = mexidos.get(el); if (!m) mexidos.set(el, m = {}); for (const k in o) { if (!(k in m)) m[k] = [el.style.getPropertyValue(k), el.style.getPropertyPriority(k)]; el.style.setProperty(k, o[k], 'important'); } }
    function despinta() { for (const [el, m] of mexidos) for (const k in m) if (m[k][0]) el.style.setProperty(k, ...m[k]); else el.style.removeProperty(k); mexidos.clear(); }
    const fora = e => e && !e.closest('[role=dialog]'), cx = e => e.getBoundingClientRect(), vis = e => { const r = cx(e); return r.width > 0 && r.height > 0; };
    const um = q => [...document.querySelectorAll(q)].find(e => fora(e) && vis(e)) || null;
    // Reserva para quando o jogo mudar o nome das classes: o maior bloco em volta do botão que não é a tela toda.
    function bloco(el) { let r = null; for (let e = el; e && e !== document.body; e = e.parentElement) { const q = cx(e); if (q.width > innerWidth * .75 || q.height > innerHeight * .5) break; if (q.width) r = e; } return r; }
    const cena = () => document.querySelector('.view.hunt, .hunt-stage') ? 'c' : 'f';
    function cartoes() { const u = [], cs = []; for (const b of document.querySelectorAll('button[aria-label*=", nível "]')) { const c = lerCartao(b.getAttribute('aria-label')); if (c && fora(b) && b.getClientRects().length && !u.includes(c.id)) { u.push(c.id); cs.push(b); } } return cs; }
    function achar() {
      const cs = cartoes(); let g = null; if (cs.length > 1) { g = cs[0].parentElement; while (g && !cs.every(b => g.contains(b))) g = g.parentElement; if (g === document.body || g === document.documentElement) g = null; }
      const po = um('[aria-label^="Poção de vida"]'), me = um('button[aria-label^="Mercado dos jogadores"]'), mini = um('canvas.hu-mini, .hu-mini');
      const perto = q => { const e = mini && um(q); if (!e) return null; const a = cx(mini), b = cx(e); return b.left < a.right + 60 && b.right > a.left - 60 && b.top > a.top - 80 && b.top < a.bottom + 150 ? e : null; };
      const lista = (...x) => x.filter(Boolean);
      return { cs, time: lista(g), mapa: lista(mini, perto('.hu-mini-tag'), perto('.gf-zoomw')), chat: lista(um('.ch-box')), camp: lista(um('footer.hd') || po && bloco(po)), menu: lista(um('.gf-right > .am') || me && bloco(me)), perfil: lista(um('.gf-left')), vivo: lista(um('.li-sb-badges')) };
    }
    const uniao = els => { const r = els.filter(vis).map(cx); if (!r.length) return null; const l = Math.min(...r.map(x => x.left)), t = Math.min(...r.map(x => x.top)), d = Math.max(...r.map(x => x.right)), b = Math.max(...r.map(x => x.bottom)); return { left: l, top: t, right: d, bottom: b, width: d - l, height: b - t }; };
    const dentro = (r, x, y) => [Math.round(Math.min(innerWidth - 2 - r.right, Math.max(2 - r.left, x))), Math.round(Math.min(innerHeight - 2 - r.bottom, Math.max(2 - r.top, y)))];
    const bate = (a, b) => a && b && a.left < b.right && a.right > b.left && a.top < b.bottom && a.bottom > b.top;

    function simples(k, el, x, s) {
      const r = cx(el), dir = r.left + r.width / 2 > innerWidth * .67, esq = r.left + r.width / 2 < innerWidth * .33, baixo = r.top + r.height / 2 > innerHeight / 2;
      pinta(el, { 'transform-origin': (esq ? 'left' : dir ? 'right' : 'center') + ' ' + (baixo ? 'bottom' : 'top'), scale: String(x.t / 100), translate: '0px 0px' });
      const q = cx(el), bx = esq ? r.left - q.left : dir ? r.right - q.right : (r.left + r.right - q.left - q.right) / 2, by = baixo ? r.bottom - q.bottom : r.top - q.top, p = dentro(q, bx + x[s][0], by + x[s][1]);
      pinta(el, { translate: `${p[0]}px ${p[1]}px` }); real[k] = [Math.round(p[0] - bx), Math.round(p[1] - by)];
    }
    // O mapa da Fonte recebe clique. Mudar largura e altura (e não a escala) mantém o clique no lugar certo.
    function mapa(els, x, s) {
      const [m, ...resto] = els, r = cx(m), baixo = r.top + r.height / 2 > innerHeight / 2, w = r.width * x.t / 100, a = r.height * x.t / 100, dw = w - r.width, da = a - r.height;
      const mov = [[m, -dw, baixo ? -da : 0], ...resto.map(e => [e, -dw / 2, baixo ? 0 : da])];
      pinta(m, { width: w + 'px', height: a + 'px', 'max-width': 'none', 'max-height': 'none', translate: '0px 0px', animation: 'none' }); if (x.a < 100) pinta(m, { opacity: String(x.a / 100) });
      const solto = cx(m); mov[0][1] = r.right - solto.right; mov[0][2] = baixo ? r.bottom - solto.bottom : r.top - solto.top;
      for (const [e, dx, dy] of mov) pinta(e, { translate: `${dx}px ${dy}px` });
      const p = dentro(uniao(els), x[s][0], x[s][1]); for (const [e, dx, dy] of mov) pinta(e, { translate: `${Math.round(dx + p[0])}px ${Math.round(dy + p[1])}px` }); real.mapa = p;
    }
    function time(a, x, s, ui) {
      const forma = ui.time;
      const el = a.time[0], ant = cx(el); if (ant.width > innerWidth * .75 && ant.height > innerHeight * .75) { erro = 'O jogo mudou o lugar dos campeões e não consigo arrumar com segurança.'; return; }
      if (forma !== 'jogo') {
        for (const b of a.cs) for (let e = b.parentElement; e && e !== el; e = e.parentElement) if (a.cs.filter(c => e.contains(c)).length > 1) pinta(e, { display: 'contents' });
        pinta(el, { display: 'flex', 'flex-direction': forma === 'coluna' ? 'column' : 'row', 'flex-wrap': 'nowrap', 'align-items': 'flex-end', width: 'max-content', height: 'auto', 'max-width': 'none', 'max-height': 'none' });
      }
      pinta(el, { 'transform-origin': 'right top', scale: String(x.t / 100), translate: '0px 0px' });
      let r = cx(el), bx = ant.right - r.right, by = ant.top - r.top; const nx = bx, ny = by;
      if (forma !== 'jogo' && !x[s][0] && !x[s][1]) {
        // sem lugar escolhido à mão: procura um canto livre à direita
        const mapaR = uniao(a.mapa), menuR = uniao(a.menu), tudo = [mapaR, menuR, uniao(a.vivo), uniao(a.camp), uniao(a.chat)].filter(Boolean), topo = menuR && menuR.top < innerHeight / 3 ? menuR.bottom + 8 : 8, dir = innerWidth - 6;
        const tenta = borda => { const w = r.width, h = r.height, em = (l, t) => ({ left: l, top: t, right: l + w, bottom: t + h }), l = dir - w, ops = [em(l, topo)]; if (mapaR) ops.push(em(l, mapaR.top - h - 8), em(l, mapaR.bottom + 8), em(mapaR.left - w - 10, topo), em(mapaR.left - w - 10, mapaR.top)); const v = uniao(a.vivo); if (v) ops.push(em(l, v.bottom + 8), em(v.left - w - 10, topo), em((mapaR ? mapaR.left : dir) - w - 10, v.bottom + 8)); return ops.find(o => (!borda || o.left === l) && o.top >= 4 && o.left >= 4 && o.bottom <= innerHeight - 4 && !tudo.some(b => bate(o, b))); };
        // primeiro a borda da direita, nem que precise juntar os retratos; só depois o meio da tela
        let o = tenta(true); if (!o) { const antes = getComputedStyle(el).gap; pinta(el, { gap: '1px' }); r = cx(el); o = tenta(true); if (!o) { pinta(el, { gap: antes }); r = cx(el); o = tenta(false); } }
        if (o) { bx = o.left - r.left; by = o.top - r.top; }
      }
      const p = dentro(r, bx + x[s][0] + ui.dx, by + x[s][1] + ui.dy); pinta(el, { translate: `${p[0]}px ${p[1]}px` }); real.time = [Math.round(p[0] - nx - ui.dx), Math.round(p[1] - ny - ui.dy)];
    }
    function aplicar(ui, forcar) {
      const a = achar(), s = cena(), todos = ORDEM.flatMap(k => a[k]).concat(a.cs);
      // um painel escondido por mim some da busca, mas continua sendo o mesmo: não é mudança
      const novo = JSON.stringify([ui, innerWidth, innerHeight, s]), some = alvos.some(e => !e.isConnected), entrou = todos.some(e => !alvos.includes(e));
      if (!forcar && novo === assin && !some && !entrou) { if (depois && Date.now() > depois) depois = 0; else return s; }
      else if (some || entrou) depois = Date.now() + 700; // espera a animação de entrada e confere de novo
      assin = novo; erro = ''; real = {}; despinta(); const b = achar(); alvos = ORDEM.flatMap(k => b[k]).concat(b.cs);
      for (const k of ORDEM) {
        const x = de(ui, k); if (normal(x) && !(k === 'time' && (ui.time !== 'jogo' || ui.dx || ui.dy))) continue; if (!b[k].length) { if (k !== 'vivo' && k !== 'mapa' && k !== 'chat' && !(k === 'time' && b.cs.length < 2)) erro = `Não achei nesta tela: ${PAINEIS[k].n.toLowerCase()}.`; continue; }
        if (x.o) { for (const e of k === 'mapa' ? b[k].filter(e => !e.matches('.gf-zoomw')) : b[k]) pinta(e, { display: 'none' }); continue; }
        if (k === 'mapa') mapa(b[k], x, s); else if (k === 'time') time(b, x, s, ui); else simples(k, b[k][0], x, s);
      }
      return s;
    }
    return { aplicar, cena, erro: () => erro, real: k => real[k] || null, caixa: k => { const a = achar(); return uniao(a[k]); }, soltar: despinta };
  }
  return { PAINEIS, FORMAS, LADO, ALTO, padrao, de, limpar, zero, criar };
})();
if (typeof module !== 'undefined') module.exports = SENT_TELA;

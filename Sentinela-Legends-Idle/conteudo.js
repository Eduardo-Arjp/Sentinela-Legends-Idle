// Interface da Sentinela. Lê a página e muda o visual dela. No jogo, só equipa itens da mochila,
// e só quando a pessoa aperta o botão.
(function () {
  'use strict';
  if (window.__sentinela) return; window.__sentinela = true;
  const S = SENT, D = SENT_DADOS, T = SENT_TEXTOS, M = SENT_ITENS, U = SENT_GUIA, C = D.champs, I = D.itens;
  const PADRAO = { som: true, avisoPontos: true, avisoCaca: true, avisoPocao: true, pocaoMin: 30, marcarArvore: true, marcarMochila: true, avisoDia: false, avisoWindows: true, modoMoch: 'farm', huntMeta: 'xp', festa: 'grande', festaEpico: false, festaMin: 'D', festaSom: false, faxina: true, cor: 'ouro', xpTela: true, ouroTela: true, attrTela: false, contar: true, atributos: true };
  const G = { cfg: { ...PADRAO }, fav: {}, arv: {}, copiada: {}, caminho: {}, modoDe: {}, hunt: {}, real: {}, xph: {}, oph: {}, lista: {}, pos: {}, notas: '', bolsa: null, veste: {}, faixas: {}, gemas: {}, patch: '', ui: SENT_TELA.padrao(), chat: { ...SENT_CHAT.PADRAO }, gole: [], drops: [], lota: null, poder: {}, atr: {}, bau: null, sessao: {}, base: 0, nov: '', hist: {}, marco: null, volta: null, golpe: {}, fixa: {}, topo: {}, sono: { h: 8, red: 0 }, junta: null, xpm: null, our: null, conta: null };
  const VERSAO = '3.0.5', PATCH = '28/12/2026b'; // PATCH: última atualização do jogo que mudou itens, Poder ou XP; o que foi lido antes dela não vale mais
  const PORNOME = Object.fromEntries(Object.keys(I).map(k => [S.simples(I[k].n), k]));
  let busca = '', aberto = false, aba = 'agora', foco = null, time = [], livres = 0, arvAberta = null, pocoes = null, ouro = null, lider = false;
  let champBuild = null, outroMoch = null, verTudo = false, buscaItem = '', filtroItem = 'l', filtroDrop = 'l', forja = { l: 'A', de: 0, para: 6, l2: 'B', r1: 6, r2: 7 }, bug = { t: '', p: '', e: '', a: '' }, vivo = true, chatSalva = 0;
  const jaAvisei = {};

  // ---------- base ----------
  const ok = () => { try { return !!chrome.runtime.id; } catch (e) { return false; } };
  const ecos = {}, salvar = (...k) => { for (const x of k) (ecos[x] = ecos[x] || []).push(JSON.stringify(G[x])); if (ok()) chrome.storage.local.set(Object.fromEntries(k.map(x => [x, G[x]]))).catch(() => {}); };
  function h(tag, p, ...f) {
    const e = document.createElement(tag);
    for (const k in p || {}) {
      const v = p[k]; if (v === undefined || v === null || v === false) continue;
      if (k === 'cl') e.className = v; else if (k === 'st') Object.assign(e.style, v); else if (k.startsWith('on')) e.addEventListener(k.slice(2), v);
      else if (k === 'value' || k === 'checked') e[k] = v; else e.setAttribute(k, v === true ? '' : v);
    }
    for (const x of f.flat(9)) if (x !== null && x !== undefined && x !== false) e.append(x.nodeType ? x : String(x));
    return e;
  }
  const bt = (t, f, p) => h('button', { cl: 'bt', type: 'button', onclick: f, ...p }, t);
  const fotoItem = id => h('img', { cl: 'it q-' + (I[id] ? I[id].c : ''), src: '/items/' + id + '.png', alt: '', loading: 'lazy' });
  const retrato = id => h('img', { cl: 'ret', src: '/art/portraits/' + id + '.png', alt: '' });
  function icone(champ, g) {
    const [k, x, y] = g.split(','), e = h('span', { cl: 'ic', 'aria-hidden': 'true' });
    if (k === 's') { e.style.backgroundImage = `url(/skills/${champ}-${x}.png)`; e.style.backgroundSize = 'cover'; }
    else { e.style.backgroundImage = `url(/ui/tree/${{ t: 'talents-32', d: 'arvores-icones-ad', p: 'arvores-icones-ap' }[k]}.png)`; e.style.backgroundPosition = `${x}px ${y}px`; }
    return e;
  }
  const estrela = id => h('button', { cl: 'estrela', type: 'button', 'aria-pressed': String(!!G.fav[id]), 'aria-label': (G.fav[id] ? 'Tirar dos favoritos: ' : 'Favoritar: ') + I[id].n, title: 'Favorito', onclick: () => { if (G.fav[id]) delete G.fav[id]; else G.fav[id] = 1; salvar('fav'); pintar(); } }, G.fav[id] ? '★' : '☆');

  const host = h('div', { id: 'sentinela-raiz' }); host.style.cssText = 'all:initial;position:fixed;z-index:2147483000;top:0;left:0';
  const sombra = host.attachShadow({ mode: 'open' }), raiz = h('div', { cl: 'raiz', lang: 'pt-BR' });
  const folha = document.createElement('style'); folha.textContent = SENT_CSS; sombra.append(folha, raiz); // textContent: o Firefox barra nó de texto pela política da página
  // O que se digita ou clica aqui não vira atalho do jogo.
  for (const ev of ['keydown', 'keyup', 'keypress', 'pointerdown', 'mousedown', 'click', 'wheel']) host.addEventListener(ev, e => { if (ev === 'keydown' && e.key === 'Escape') { if (edicao) editar(false); else if (dicaPresa) { dicaPresa = false; fecharDica(); } else if (aberto) abrir(false); } e.stopPropagation(); });
  const selo = h('b', { hidden: true }), bolha = h('button', { cl: 'bolha', type: 'button', 'aria-label': 'Abrir a Sentinela', title: 'Sentinela (arraste para mover)' }, h('img', { src: SENT_ICONE, alt: '' }), selo);
  const camada = h('div'), marcas = h('div', { 'aria-hidden': 'true' }), toasts = h('div', { cl: 'toasts', role: 'status' });
  const corpo = h('main', { tabindex: '-1' }), menu = h('nav', { 'aria-label': 'Seções da Sentinela' }), sub = h('small');
  const campoBusca = h('input', { type: 'search', cl: 'busca', placeholder: 'Buscar', 'aria-label': 'Buscar campeão, item, aba ou dica', oninput: () => { busca = campoBusca.value; pintar(true); }, onkeydown: e => { if (e.key === 'Enter') { const b = corpo.querySelector('.achado'); if (b) b.click(); } else if (e.key === 'Escape' && busca) { e.stopPropagation(); limparBusca(); pintar(true); } } });
  const limparBusca = () => { busca = ''; campoBusca.value = ''; };
  const vivoEl = h('span', { cl: 'agora', hidden: true, title: 'Sentinelas abertas agora, no mundo todo. Conta só quem tem a versão 2.7.4 ou mais nova. Dá para desligar em Ajustes.' });
  const topo = h('div', { cl: 'topo' }, h('h2', {}, 'Sentinela', vivoEl), campoBusca, sub, h('button', { cl: 'x', type: 'button', 'aria-label': 'Fechar', onclick: () => abrir(false) }, '×'));
  const painel = h('section', { cl: 'painel', role: 'dialog', 'aria-label': 'Sentinela', hidden: true }, topo, menu, corpo);
  const xpEl = h('button', { cl: 'xph', type: 'button', hidden: true, title: 'Média da última hora. O Hunt Analyzer conta desde o começo da caçada, então os dois podem diferir um pouco. O XP de chefe é dividido por meia hora no mínimo. Arraste para mover, clique para ver quanto falta em cada nível.' }), xpH = {};
  const stEl = h('button', { cl: 'sts', type: 'button', hidden: true, 'aria-label': 'Atributos do campeão em foco. Clique para ver todos.' });
  const ouEl = h('button', { cl: 'xph ouh', type: 'button', hidden: true }); let ouM = null, ouGuarda = 0;
  raiz.append(xpEl, ouEl, stEl, marcas, camada, toasts, bolha, painel);

  const prende = (v, max) => Math.max(4, Math.min(v, Math.max(4, max)));
  function colocar(e, p, dx, dy) {
    const r = e.getBoundingClientRect(), w = r.width || 46, a = r.height || 46;
    e.style.left = prende(p ? p[0] : dx, innerWidth - w - 4) + 'px'; e.style.top = prende(p ? p[1] : dy, innerHeight - a - 4) + 'px';
  }
  // As caixinhas de XP e de ouro moram soltas na tela. Se a janela encolhe, o chat do jogo sobe: elas vão para cima dele em vez de tampar as abas.
  function porNaTela() {
    const c = document.querySelector('.ch-box'), q = c && c.getBoundingClientRect(), l = [[ouEl, G.pos.ou, 66, 146], [xpEl, G.pos.xp, 66, 114]].filter(([e]) => !e.hidden && !e.dataset.mexeu && !e.matches(':active'));
    for (const [e, p, x, y] of l) colocar(e, p, x, y); if (!q || !q.width || !q.height) return;
    const bate = l.filter(([e]) => { const r = e.getBoundingClientRect(); return r.left < q.right && r.right > q.left && r.top < q.bottom && r.bottom > q.top; }).sort(([a], [b]) => b.getBoundingClientRect().top - a.getBoundingClientRect().top);
    let y = q.top; for (const [e] of bate) { const r = e.getBoundingClientRect(); y -= r.height + 2; if (y < 4) break; e.style.top = y + 'px'; }
  }
  function arrastavel(alca, alvo, nome, clique) {
    let i = null;
    alca.addEventListener('pointerdown', e => { if (e.button || (e.target.closest('.x,input') && alca !== alvo)) return; const r = alvo.getBoundingClientRect(); i = { x: e.clientX, y: e.clientY, l: r.left, t: r.top, m: false }; alca.setPointerCapture(e.pointerId); });
    alca.addEventListener('pointermove', e => { if (!i) return; const dx = e.clientX - i.x, dy = e.clientY - i.y; if (!i.m && Math.hypot(dx, dy) < 5) return; i.m = true; colocar(alvo, [i.l + dx, i.t + dy]); });
    const fim = () => { if (i && i.m) { const r = alvo.getBoundingClientRect(); G.pos[nome] = [r.left, r.top]; salvar('pos'); alvo.dataset.mexeu = '1'; setTimeout(() => delete alvo.dataset.mexeu, 60); } i = null; };
    alca.addEventListener('pointerup', fim); alca.addEventListener('pointercancel', fim);
    if (clique) alca.addEventListener('click', () => { if (!alvo.dataset.mexeu) clique(); });
  }
  arrastavel(bolha, bolha, 'bolha', () => abrir(!aberto)); arrastavel(topo, painel, 'painel'); arrastavel(xpEl, xpEl, 'xp', () => abrir(true, 'jornada')); arrastavel(ouEl, ouEl, 'ou', () => abrir(true, 'agora')); arrastavel(stEl, stEl, 'st', () => { const b = document.querySelector('button[aria-label^="Atributos (V"]'); if (b) b.click(); });
  // Tamanho do painel: puxe a borda direita, a de baixo ou o canto. Duplo clique volta ao padrão.
  const MIN = [520, 340], caber = () => { const r = painel.getBoundingClientRect(); return [innerWidth - r.left - 4, innerHeight - r.top - 4]; };
  function tamPainel(t, livre) {
    if (!t) { painel.style.width = painel.style.height = ''; return; }
    const m = livre || [innerWidth - 8, innerHeight - 8]; ['width', 'height'].forEach((k, i) => { painel.style[k] = Math.round(Math.max(Math.min(MIN[i], m[i]), Math.min(t[i], m[i]))) + 'px'; });
  }
  const guardarTam = () => { const r = painel.getBoundingClientRect(); G.pos.tam = [r.width, r.height]; G.pos.painel = [r.left, r.top]; salvar('pos'); };
  for (const lado of ['d', 'b', 'c']) {
    const canto = lado === 'c', a = h('div', { cl: 'puxa puxa-' + lado, title: 'Arraste para mudar o tamanho. Duplo clique volta ao padrão.', ...(canto ? { role: 'separator', tabindex: '0', 'aria-label': 'Tamanho do painel: use as setas, ou Home para o padrão' } : { 'aria-hidden': 'true' }) }); let i = null;
    const padrao = () => { delete G.pos.tam; delete G.pos.painel; salvar('pos'); arrumar(); };
    a.addEventListener('pointerdown', e => { if (e.button) return; const r = painel.getBoundingClientRect(); i = { x: e.clientX, y: e.clientY, w: r.width, h: r.height, m: false }; a.setPointerCapture(e.pointerId); e.preventDefault(); });
    a.addEventListener('pointermove', e => { if (!i) return; const dx = lado === 'b' ? 0 : e.clientX - i.x, dy = lado === 'd' ? 0 : e.clientY - i.y; if (!i.m && Math.hypot(dx, dy) < 3) return; i.m = true; tamPainel([i.w + dx, i.h + dy], caber()); });
    const fim = () => { if (i && i.m) guardarTam(); i = null; }; a.addEventListener('pointerup', fim); a.addEventListener('pointercancel', fim); a.addEventListener('dblclick', padrao);
    if (canto) a.addEventListener('keydown', e => { const p = { ArrowRight: [24, 0], ArrowLeft: [-24, 0], ArrowDown: [0, 24], ArrowUp: [0, -24] }[e.key]; if (e.key === 'Home') { e.preventDefault(); padrao(); } else if (p) { e.preventDefault(); e.stopPropagation(); const r = painel.getBoundingClientRect(); tamPainel([r.width + p[0], r.height + p[1]], caber()); guardarTam(); } });
    painel.append(a);
  }
  const arrumar = () => { colocar(bolha, G.pos.bolha, 12, 108); porNaTela(); if (aberto) { tamPainel(G.pos.tam); colocar(painel, G.pos.painel, (innerWidth - painel.offsetWidth) / 2, 8); } };
  addEventListener('resize', arrumar);
  const calmo = matchMedia('(prefers-reduced-motion: reduce)'), mover = (e, q, ms) => { if (!calmo.matches && e.animate) e.animate(q, { duration: ms, easing: 'cubic-bezier(.16,1,.3,1)' }); };
  function abrir(sim, qual) {
    if (!vivo) { parou(); return; }
    if (qual) aba = qual; if (sim && edicao) editar(false); aberto = sim; if (sim) contar(true); painel.hidden = !sim; ladoToasts();
    if (sim) { for (const t of [...toasts.children]) if (/^Enquanto você/.test(t.textContent)) t.remove(); limparBusca(); pintar(true); arrumar(); mover(painel, [{ opacity: 0, transform: 'translateY(8px)' }, { opacity: 1, transform: 'none' }], 170); corpo.focus({ preventScroll: true }); } else bolha.focus({ preventScroll: true });
  }

  // ---------- leitura da tela ----------
  const meuDialogo = () => [...document.querySelectorAll('[role=dialog]')].filter(d => d.getClientRects().length).find(d => /^Árvore de talentos/.test(d.getAttribute('aria-label') || '') || (d.innerText || '').startsWith('Árvore de talentos'));
  function lerTela() {
    const cart = [...document.querySelectorAll('button[aria-label*=", nível "]')], novo = [];
    let f = null;
    for (const b of cart) { const c = S.lerCartao(b.getAttribute('aria-label'), C); if (!c || novo.some(x => x.id === c.id)) continue; novo.push(c); if (b.getAttribute('aria-pressed') === 'true') f = c; }
    if (!f) { // conta com um campeão só: usa o retrato das habilidades e o nível do HUD
      const e = [...document.querySelectorAll('[class*="hd-"] img[src*="/skills/"], [class*="hd-"] [style*="/skills/"]')][0];
      const m = e && /\/skills\/([a-z-]+)-[pqwer]\.png/.exec((e.getAttribute('src') || '') + (e.getAttribute('style') || '')), n = /\d+/.exec((document.querySelector('.hd-lvchip') || {}).innerText || '');
      if (m && C[m[1]] && n) { f = novo.find(x => x.id === m[1]) || { id: m[1], nivel: +n[0], zona: '', vida: null, cacando: false, estado: '' }; if (!novo.includes(f)) novo.push(f); }
      else if (novo.length === 1) f = novo[0];
    }
    const ant = time; time = novo; foco = f || (foco && novo.find(x => x.id === foco.id)) || null;
    const al = document.querySelector('[aria-label^="Árvore de talentos. "]'), m = al && /(\d+) pontos? de talento/.exec(al.getAttribute('aria-label')); livres = m ? +m[1] : 0;
    const po = document.querySelector('[aria-label^="Poção de vida"]'), pn = po && (po.innerText || '').match(/\d[\d.]*/g), pq = pn && pn.filter((x, i) => i || pn.length === 1 && x !== '1'); pocoes = pq && pq.length ? +pq[pq.length - 1].replace(/\./g, '') : null; // o primeiro número é a tecla [1]
    // cartão do time aberto com o mouse: aproveita o XP por hora que o jogo mostra
    for (const t of document.querySelectorAll('.tct')) { if (!t.getClientRects().length) continue; const x = S.lerDicaTime(t.innerText, C), c = x && novo.find(y => y.id === x.id); if (!c) continue;
      if (x.xp && x.xp !== G.xph[c.id]) { G.xph[c.id] = x.xp; salvar('xph'); } if (x.ouro && (!G.oph[c.id] || G.oph[c.id].v !== x.ouro || G.oph[c.id].z !== c.zona)) { G.oph[c.id] = { v: x.ouro, z: c.zona }; salvar('oph'); } }
    const oq = document.querySelector('[aria-label^="Mochila: "][aria-label$="de ouro"]'), on = oq && /^Mochila: ([\d.]+)/.exec(oq.getAttribute('aria-label')); ouro = on ? +on[1].replace(/\./g, '') : null;
    if (vistas.size && naForja()) vistas.clear(); anotarGole(); medirXp(); medirOuro(); lerArvoreAberta(); if (!obra) lerMochila(); lerBau(); lerSessao(); lerMapa(); lerJunta(); contar(); avisosDoTime(ant);
  }
  // ---------- quantas Sentinelas estão abertas ----------
  // Manda só um número sorteado, trocado todo dia. Nada da conta, do time ou do jogo.
  let contaEm = 0, contaIndo = false;
  function mostrarConta(n) { const v = G.cfg.contar && n > 0; vivoEl.hidden = !v; if (v) vivoEl.textContent = `${S.n0(n)} online`; }
  async function contar(ja) {
    if (!ok() || contaIndo) return; if (!G.cfg.contar) { if (contaEm) pararConta(); return; } if (!lider && !aberto) return; if (Date.now() - contaEm < (ja ? 60e3 : 300e3)) return;
    contaEm = Date.now(); contaIndo = true; const dia = new Date().toISOString().slice(0, 10);
    if (!G.conta || G.conta.dia !== dia) { G.conta = { dia, id: [...crypto.getRandomValues(new Uint8Array(16))].map(x => x.toString(16).padStart(2, '0')).join('') }; salvar('conta'); }
    let r = null; try { r = await chrome.runtime.sendMessage({ t: 'contar', id: G.conta.id }); } catch (e) { /* sem internet: tenta na próxima */ }
    contaIndo = false; mostrarConta(r && r.agora);
  }
  function pararConta() { contaEm = 0; mostrarConta(0); if (G.conta) chrome.runtime.sendMessage({ t: 'contar', id: G.conta.id, sair: 1 }).catch(() => {}); }
  // ---------- vida juntada do Sion ----------
  // Cada abate dá vida até ele voltar à Fonte. Leio a barra de vida quando ele está em foco e desconto o que é dele e dos itens.
  // A tela mostra a vida sem os abates por alguns segundos ao trocar de campeão: queda só vale se durar.
  let juntaCai = 0, juntaK = '';
  const juntaDe = () => G.junta && Date.now() - G.junta.em < 12 * 3600e3 ? G.junta.v : 0, naTela = v => S.curto(v * M.escala(nivelDe('sion'))), muitaVida = () => juntaDe() >= 27000 * Math.min(1, nivelDe('sion') / 60);
  function lerJunta() {
    const c = time.find(x => x.id === 'sion'); if (!c) return; let v = null;
    if (!c.cacando) v = 0;
    else if (foco && foco.id === 'sion' && G.veste.sion && !G.veste.sion.x) {
      const e = [...document.querySelectorAll('footer.hd .hd-bt')].find(x => /^\s*Vida/.test(x.textContent)), m = e && /\/\s*([\d.,]+\s*(?:mil|mi)?)/.exec(e.textContent), t = m && S.numero(m[1]);
      if (t) { const it = G.veste.sion.it.reduce((n, x) => n + (I[x.id] ? M.atributos(I, x, c.nivel).HP || 0 : 0), 0); v = Math.max(0, Math.round(t / M.escala(c.nivel) - (M.vidaBase(c.nivel) + it) * 1.1)); if (v < 1500) v = 0; }
    }
    const a = juntaDe();
    if (v === null || v >= a * .7) juntaCai = 0; else { if (!juntaCai) juntaCai = Date.now(); if (Date.now() - juntaCai < 15000) v = null; }
    if (v !== null && (!G.junta || Math.abs(v - G.junta.v) > a * .02 || Date.now() - G.junta.em > 600e3)) { G.junta = { v, em: Date.now() }; salvar('junta'); }
    const n = juntaDe(), k = n ? String(Math.round(Math.log(n) * 8)) : ''; M.juntar(n); if (k !== juntaK) { juntaK = k; geracao++; contas.clear(); camadaTxt = ''; }
    if (lider && muitaVida() && umaVez('junta', 6 * 3600e3)) avisar('a:junta', `Sion juntou ${naTela(n)} de vida`, 'Não dê B com ele: na Fonte ele perde tudo e recomeça do zero.', null, 'build');
  }
  document.addEventListener('pointerover', e => { if (e.target instanceof Element && e.target.closest('button[aria-label="Fonte"]') && foco && foco.id === 'sion' && juntaDe() && umaVez('juntaB', 60e3)) toast('Sion vai perder a vida juntada', `Na Fonte ele perde ${naTela(juntaDe())} de vida e recomeça do zero.`, null, 'build'); }, { passive: true, capture: true });
  function blocoSion(i) {
    const v = juntaDe(), lim = S.curto(27000 * Math.min(1, nivelDe('sion') / 60) * M.escala(nivelDe('sion'))), big = muitaVida(), tank = C.sion.p[0].n;
    return h('div', { cl: 'aviso' }, h('div', {}, h('b', { cl: 'ouro' }, big ? `Sion juntou ${naTela(v)} de vida: a melhor build é a tank` : 'Com muita vida juntada, a melhor build é a tank'),
      h('div', { cl: 'peq' }, `${tank} transforma vida em dano, e cada abate dá mais vida. Passa o ${C.sion.p[1].n} a partir de uns ${lim} de vida juntada, umas 2 horas de caçada.${v && !big ? ` Ele tem ${naTela(v)} agora.` : ''}`),
      h('div', { cl: 'peq ruim' }, 'Se ele der B, perde toda essa vida e recomeça do zero. Mochila cheia em “Guardar no baú” e redistribuir a árvore também levam ele à Fonte.'),
      big && i !== 0 ? h('div', { cl: 'peq' }, `Não volte só para trocar de caminho. Dá para aproveitar essa vida caçando: ${G.veste.sion && G.veste.sion.it.some(x => x.id === 'overlords-bloodmail') ? '' : `equipe ${I['overlords-bloodmail'].n} e `}ponha os próximos pontos em Peso Morto.`) : null));
  }
  // ---------- hunts ----------
  let faixaTier = null, champTier = null, tierVista = 'farm', faixaPvp = null, champPvp = null;
  const dura = m => m < 60 ? `${Math.max(1, Math.round(m))} min` : m < 2880 ? `${Math.round(m / 60)} h` : `${Math.round(m / 1440)} dias`;
  const mapaJogo = () => [...document.querySelectorAll('.mp-win')].find(d => d.getClientRects().length), pinos = () => { const d = mapaJogo(); return d ? [...d.querySelectorAll('.mp-pin')].map(b => ({ b, p: S.lerPino(b.getAttribute('aria-label')) })).filter(x => x.p) : []; };
  const jeito = id => G.veste[id] ? G.veste[id].it.map(x => x.id + x.l + x.r).sort().join() : '';
  const daBuild = id => new Set(C[id].p.flatMap(p => p.s).filter(x => I[x] && I[x].c === 'l'));
  // Lê o mapa aberto, sem clicar em nada. As estimativas são sempre do campeão em foco.
  function lerMapa() {
    const ps = pinos(), id = foco && foco.id; if (!ps.length || !id) return null;
    const c = time.find(x => x.id === id), ant = G.hunt[id], nivel = c ? c.nivel : 1, serve = ant && ant.n === nivel && (!ant.it || !jeito(id) || ant.it === jeito(id)), z = {}; let prox = null;
    for (const { p } of ps) { if (p.abre) { if (!prox || p.abre < prox.abre) prox = { n: p.z, abre: p.abre }; continue; } const v = serve && ant.z[p.z] || {}; z[p.z] = { ...v, xp: p.xp || v.xp || 0, ouro: p.ouro || v.ouro || 0, morre: p.morre }; }
    const sel = ps.find(x => x.b.classList.contains('is-sel')), d = mapaJogo(), nums = d.querySelector('.mp-nums'), pane = d.querySelector('.mp-pane'); let lido = '';
    if (sel && z[sel.p.z] && nums) {
      const a = z[sel.p.z], t = nums.innerText.replace(/\s+/g, ' '), g = r => { const m = r.exec(t); return m ? S.numero(m[1]) : 0; }, q = '([\\d.,]+(?: (?:mil|mi|bi))?)';
      const xp = g(new RegExp('XP/h ' + q)), abas = pane ? [...pane.querySelectorAll('.qw-tab')].map(x => x.innerText) : [];
      if (xp) { a.xp = xp; a.ouro = g(new RegExp('Ouro/h ' + q)) || a.ouro; a.ab = g(new RegExp('Abates/h ' + q)); if (/costuma morrer/i.test([...pane.querySelectorAll('.mp-ov,.mp-ds,.mp-ok,.mp-bad,.mp-warn')].map(x => x.innerText).join(' '))) a.morre = true; }
      const quer = daBuild(id), l = {}; let len = 0, comTempo = 0; for (const b of d.querySelectorAll('.mp-grid .it-slot')) { const m = /^(.+): (1 a cada .+)$/.exec(b.getAttribute('aria-label') || ''), i = m && PORNOME[S.simples(m[1])], min = m && S.minutos(m[2]); if (min) comTempo++; if (i && I[i].c === 'l') { len++; if (min && quer.has(i)) l[i] = Math.round(min); } }
      if (xp && comTempo && (len || !abas.some(x => /^Lendários/.test(x)))) { a.l = l; lido = sel.p.z; }
    }
    if (!Object.values(z).some(x => x.xp)) return null;
    const novo = { n: nivel, it: jeito(id), z, prox }, { em, ...velho } = ant || {}; if (JSON.stringify(velho) !== JSON.stringify(novo) || Date.now() - em > 600000) { G.hunt = { ...G.hunt, [id]: { ...novo, em: Date.now() } }; salvar('hunt'); }
    return { lido, z };
  }
  // O jogador é quem abre o mapa e clica nas zonas. Aqui só releio a tela logo depois do clique dele.
  document.addEventListener('click', () => { if (vivo && mapaJogo()) for (const ms of [250, 700, 1500]) setTimeout(() => { try { lerMapa(); } catch (e) { /* o mapa fechou */ } }, ms); }, true);
  // Os números do mapa chegam aos poucos, e quem abre pela tecla M não clica em nada: relê enquanto o mapa estiver aberto.
  setInterval(() => { if (vivo && !obra && mapaJogo()) try { lerMapa(); } catch (e) { /* o mapa fechou */ } }, 1500);
  // os itens do caminho para o nível dele: a lista da faixa. Sem faixa, a build do caminho
  const daFaixa = (cam, n) => { const f = cam.fx && (cam.fx.find(x => n >= x[0] && n < x[1]) || cam.fx[cam.fx.length - 1]); return f ? f[2] : cam.ini && n < 100 ? cam.ini : cam.s; };
  const usaItem = (cam, i) => cam.s.includes(i) || (cam.ini || []).includes(i) || (cam.fx || []).some(f => f[2].includes(i));
  function huntDe(id) {
    const g = G.hunt[id]; if (!g) return null; const c = time.find(x => x.id === id), v = G.veste[id], tem = new Set([...(v ? v.it : []), ...(G.bolsa || [])].map(x => x.id));
    const build = [...new Set(daFaixa(C[id].p[caminhoDe(id)], c ? c.nivel : g.n))].filter(x => I[x] && I[x].c === 'l'), falta = build.filter(x => !tem.has(x)), soD = (i, z) => !(I[i].z || []).includes(z);
    const velha = c && Math.abs(c.nivel - g.n) > 1 ? `Lida no nível ${g.n}, e agora ele está no ${c.nivel}.` : g.it && jeito(id) && g.it !== jeito(id) ? 'Os itens dele mudaram depois da leitura.' : Date.now() - g.em > 864e5 ? `Lida ${quandoFoi(g.em)}.` : '';
    // O jogo tira 5% de XP e de ouro por nível acima da zona. A leitura antiga é corrigida para o nível de agora.
    const zs = Object.fromEntries(Object.entries(g.z).map(([k, z]) => { const q = S.ZONAS.find(x => x.n === k), f = q && c ? S.parteXp(c.nivel, q) / S.parteXp(g.n, q) : 1; return [k, { ...z, xp: z.xp * f, ouro: (z.ouro || 0) * f }]; }));
    return { ...S.hunts(zs, falta, soD), build, falta, soD, velha, longe: !!c && Math.abs(c.nivel - g.n) > 10, prox: g.prox, em: g.em, aqui: c && c.zona, completo: Object.values(g.z).every(z => z.l) };
  }

  // Os 8 números do campeão em foco. O jogo os mantém no rodapé, mas esconde em tela baixa ou estreita: aí a Sentinela mostra os mesmos.
  const NOMES_ST = { Attack_damage: 'Dano de ataque', Ability_power: 'Poder de habilidade', Armor: 'Armadura', Magic_resistance: 'Resistência mágica', Attack_speed: 'Velocidade de ataque', Ability_haste: 'Aceleração de habilidade', Critical_strike_chance: 'Chance de crítico', Movement_speed: 'Velocidade de movimento' };
  let stTxt = '', stId = '';
  function mostrarStats() {
    const s = document.querySelector('footer.hd .hd-stats'), l = s ? [...s.querySelectorAll('.hd-st')] : [], some = !l.length || !foco || !G.cfg.attrTela || aberto || !!edicao || janelaAberta() || l[0].getClientRects().length > 0;
    if (some) { stEl.hidden = true; return; }
    const v = l.map(e => { const i = e.querySelector('img'), b = e.querySelector('b'), src = i ? i.getAttribute('src') : ''; return [src, b ? b.textContent.trim() : '', b && b.classList.contains('is-up') ? 'verde' : b && b.classList.contains('is-down') ? 'ruim' : '', NOMES_ST[decodeURIComponent(src).replace(/^.*\/|\.png.*$/g, '').replace(/ /g, '_')] || '']; }), t = JSON.stringify(v);
    if (t !== stTxt) {
      if (stId !== foco.id || stEl.children.length !== v.length) stEl.replaceChildren(...v.map(([src, n, cor, nome]) => h('span', { title: nome }, h('img', { src, alt: nome, draggable: 'false' }), h('b', { cl: cor }, n))));
      else v.forEach(([, n, cor], i) => { // só o número que mudou pisca, verde se subiu e vermelho se caiu
        const b = stEl.children[i].lastChild, ant = b.textContent; b.className = cor; if (ant === n) return; b.textContent = n; const d = S.numero(n) - S.numero(ant);
        if (d && !calmo.matches && b.animate) b.animate([{ color: d > 0 ? '#4be0ae' : '#ff8b7b' }, {}], { duration: 900, easing: 'ease-out' });
      });
      stTxt = t; stId = foco.id;
    }
    stEl.classList.toggle('larga', innerWidth < 700 || innerHeight < 480); stEl.hidden = false; if (stEl.dataset.mexeu || stEl.matches(':active')) return;
    // Encostado no rodapé. Se não couber antes dos efeitos ativos do jogo, sobe para cima deles.
    const f = document.querySelector('footer.hd').getBoundingClientRect(), fx = document.querySelector('footer.hd .hd-fx'), x = fx && fx.getBoundingClientRect(), topo = x && x.width && f.left + stEl.offsetWidth > x.left ? Math.min(f.top, x.top) : f.top, k = [G.pos.st, f.left, topo, innerWidth, innerHeight, stEl.offsetWidth, stEl.offsetHeight].join();
    if (stEl.dataset.k !== k) { stEl.dataset.k = k; colocar(stEl, G.pos.st, f.left, topo - stEl.offsetHeight - 5); }
  }
  // XP por hora do campeão em foco, sem abrir o Hunt Analyzer.
  let xpSalvo = 0, xpGuarda = 0;
  function medirXp() {
    const e = foco && foco.cacando && document.querySelector('footer.hd svg[aria-label$=" XP"]'), m = e && /^([\d.]+) \/ ([\d.]+) XP$/.exec(e.getAttribute('aria-label')), n = x => +x.replace(/\./g, '');
    if (m) { const a = Date.now(), x = xpH[foco.id] = S.anotarXp(xpH[foco.id], { k: foco.zona, n: foco.nivel, cur: n(m[1]), tot: n(m[2]), ...(D.xp[foco.nivel] - D.xp[foco.nivel - 1] === n(m[2]) ? { base: D.xp[foco.nivel - 1] } : {}) }, a), r = S.ritmoXp(x); if (r && r.ms >= 180000 && a - xpSalvo > 60000) { xpSalvo = a; const v = Math.round(r.sem || r.v); G.xph[foco.id] = v; G.real = { ...G.real, [foco.id]: { z: foco.zona, v } }; salvar('xph', 'real'); } }
    else if (foco && !foco.cacando) delete xpH[foco.id];
    if (m && lider && Date.now() - xpGuarda > 20000) { xpGuarda = Date.now(); G.xpm = Object.fromEntries(Object.entries(xpH).filter(([, x]) => xpGuarda - x.em < 3600e3)); salvar('xpm'); }
    mostrarXp(!!m);
  }
  function mostrarXp(tem) {
    const some = !tem || !G.cfg.xpTela || aberto || !!edicao || janelaAberta(); if (some) { xpEl.hidden = true; return; }
    const r = S.ritmoXp(xpH[foco.id]), t = r ? [S.curto(Math.round(r.v)) + ' XP/h', [r.sem && r.v > r.sem * 1.05 ? `${S.curto(Math.round(r.sem))} sem chefe` : '', r.falta < 360000e3 ? `nível ${foco.nivel + 1} em ${S.tempo(r.falta)}` : ''].filter(Boolean).join(' · ')] : ['Medindo XP/h', 'leva 1 min'];
    const k = foco.id + t.join('|'); if (xpEl.dataset.k !== k) { xpEl.dataset.k = k; xpEl.replaceChildren(retrato(foco.id), h('b', {}, t[0]), t[1] ? h('span', {}, t[1]) : ''); }
    xpEl.hidden = false; porNaTela();
  }
  // Ouro por hora somando todos os campeões que estão caçando.
  const ouroDe = c => { if (!c.cacando) return null; const a = G.oph[c.id], m = G.hunt[c.id], z = m && m.z && m.z[c.zona]; return a && a.z === c.zona ? { v: a.v, real: true } : z && z.ouro ? { v: z.ouro, real: false } : null; };
  function medirOuro() {
    const l = time.filter(c => c.cacando); if (!l.length || ouro === null) { ouEl.hidden = true; if (!l.length) ouM = null; return; }
    const n = l.length, de = l.map(ouroDe), soma = de.every(Boolean) ? de.reduce((x, y) => x + y.v, 0) : 0;
    ouM = S.anotarOuro(ouM, { esp: soma / 3600e3, k: l.map(c => c.id + '@' + c.zona).sort().join('|'), v: ouro, ok: !janelaAberta() }, Date.now());
    if (lider && Date.now() - ouGuarda > 20000) { ouGuarda = Date.now(); G.our = ouM; salvar('our'); }
    if (!G.cfg.ouroTela || aberto || !!edicao || janelaAberta()) { ouEl.hidden = true; return; }
    const r = S.ritmoOuro(ouM), quem = n > 1 ? `${n} caçando` : C[l[0].id].n;
    const t = r ? [S.curto(Math.round(r.v)) + ' ouro/h', quem] : soma ? ['~' + S.curto(Math.round(soma)) + ' ouro/h', quem + ' · medindo'] : ['Medindo ouro/h', 'leva 1 min'];
    const dica = [`Ouro que entrou na conta, somando ${n > 1 ? `os ${n} campeões que estão caçando` : 'a caçada'}. Média de até 1 hora, sem contar vendas, gastos nem prêmios grandes.`, ...l.map((c, i) => `${C[c.id].n}: ${de[i] ? S.curto(Math.round(de[i].v)) + ' ouro/h' + (de[i].real ? '' : ' (estimativa do mapa)') : 'passe o mouse no cartão dele'}`), 'Arraste para mover.'].join('\n');
    const k = t.join('|') + dica; if (ouEl.dataset.k !== k) { ouEl.dataset.k = k; ouEl.title = dica; ouEl.replaceChildren(h('i', { cl: 'moeda', 'aria-hidden': 'true' }), h('b', {}, t[0]), h('span', {}, t[1])); }
    ouEl.hidden = false; porNaTela();
  }
  // Ritmo das poções: anota uma vez por minuto e recomeça quando a pessoa compra mais.
  function anotarGole() {
    if (pocoes === null || !time.some(c => c.cacando)) return; const g = G.gole, u = g[g.length - 1], a = Date.now(); if (u && a - u[0] < 60000 && pocoes <= u[1]) return;
    G.gole = u && (pocoes > u[1] || a - u[0] > 900000) ? [[a, pocoes]] : g.concat([[a, pocoes]]).slice(-90); if (lider) salvar('gole');
  }
  function horasDePocao() { const g = G.gole, a = g[0], b = g[g.length - 1]; if (!a || pocoes === null || !pocoes || b[0] - a[0] < 600000 || a[1] <= b[1]) return null; return pocoes / ((a[1] - b[1]) / ((b[0] - a[0]) / 3600e3)); }
  function lerArvoreAberta() {
    arvAberta = null; const d = foco && meuDialogo(); if (!d) return;
    const nos = [...d.querySelectorAll('button[aria-label]')].filter(b => S.lerNo(b.getAttribute('aria-label')));
    if (nos.length < 40) return;
    const nomes = new Set(nos.map(b => S.simples(S.lerNo(b.getAttribute('aria-label')).n)));
    // confere de quem é a árvore pelos nomes dos talentos, não pelo foco
    const id = Object.keys(C).map(k => [k, C[k].p.reduce((s, p) => s + p.t.filter(t => nomes.has(S.simples(t.n))).length, 0)]).sort((a, b) => b[1] - a[1])[0];
    if (id[1] < 40) return;
    const b = S.lerArvore(C[id[0]], nos.map(x => x.getAttribute('aria-label'))); if (!b) return;
    const lv = /Nv\.?\s*(\d+)/.exec(d.innerText || ''), pl = /(\d+)\s*\n?\s*pontos? livres?/.exec(d.innerText || '');
    arvAberta = { id: id[0], nos, livres: pl ? +pl[1] : 0, nivel: lv ? +lv[1] : 0 };
    if (JSON.stringify(G.arv[id[0]]) !== JSON.stringify(b)) { G.arv[id[0]] = b; salvar('arv'); }
  }
  const escolha = (id, nivel) => {
    const usa = G.veste[id] && G.veste[id].it, e = S.escolher(C[id], G.arv[id], nivel, G.caminho[id], usa); if (e.por === 'fixo' || e.por === 'investido') return e;
    const i = M.peloCorpo(I, id, C[id], usa); return i === null ? e : { i, por: 'itens' };
  };
  function plano(id, nivel, olhando) {
    const base = C[id], lida = !!G.arv[id], pts = S.pontosNoNivel(nivel || 1), cp = olhando === undefined && G.copiada[id];
    const e = olhando === undefined ? escolha(id, nivel) : { i: olhando, por: 'olhando' }, ch = cp ? { ...base, b: base.b.map((b, i) => i === e.i ? [...cp.ord, ...base.b[cp.i]] : b) } : base; // árvore copiada na frente, plano da Sentinela depois
    const tem = lida ? G.arv[id] : S.supor(base, e.i, Math.max(0, pts - (foco && foco.id === id ? livres : 0))); // sem ler a árvore, não suponho que ela já seja a copiada
    return { ch, lida, tem, i: e.i, por: e.por, gasto: S.gasto(ch, tem), pts, prox: S.proximos(!cp && id === 'sion' && e.i !== 0 && muitaVida() ? { ...ch, b: ch.b.map(b => [['x2', 6, 1], ...b]) } : ch, e.i, tem) };
  }

  // ---------- destaque na árvore ----------
  function marcar() {
    marcas.textContent = '';
    if (!G.cfg.marcarArvore || !arvAberta || aberto || edicao) return;
    const { id, nos } = arvAberta, pl = plano(id, arvAberta.nivel || 1), d = nos[0].closest('[role=dialog]').getBoundingClientRect(); let n = 0;
    const primeiro = pl.prox[0];
    for (const p of pl.prox) {
      if (n >= 3) break; if (marcas.querySelector(`[data-i="${p.id}"]`)) continue;
      const b = nos.find(b => S.simples(S.lerNo(b.getAttribute('aria-label')).n) === S.simples(p.t.n)), r = b && b.getBoundingClientRect(); if (!r || !r.width) continue;
      const cx = r.left + r.width / 2, cy = r.top + r.height / 2, em = document.elementFromPoint(cx, cy); n++;
      if (em && em !== host && !b.contains(em) && !em.contains(b)) continue; // coberto por outra janela
      marcas.append(h('div', { cl: 'marca' + (n > 1 ? ' dep' : ''), 'data-i': p.id, st: { left: r.left + 'px', top: r.top + 'px', width: r.width + 'px', height: r.height + 'px' } }, h('b', {}, n)));
    }
    if (primeiro) {
      const f = h('div', { cl: 'faixa', st: { left: d.left + 16 + 'px', top: Math.max(2, d.top - 14) + 'px' } }, dizPasso(id, primeiro, arvAberta.livres, arvAberta.nivel || nivelDe(id))); marcas.append(f);
      // ao lado do título da janela, se couber antes do botão de fechar
      const tit = nos[0].closest('[role=dialog]').querySelector('.qw-title');
      if (tit) { const g = document.createRange(); g.selectNodeContents(tit); const q = g.getBoundingClientRect(), w = f.getBoundingClientRect(); if (q.width && q.right + 18 + w.width < d.right - 70) { f.style.left = q.right + 18 + 'px'; f.style.top = q.top + (q.height - w.height) / 2 + 'px'; } }
    }
  }

  // ---------- mochila ----------
  const janelaMochila = () => [...document.querySelectorAll('[role=dialog][aria-label^="Mochila"]')].find(d => d.getClientRects().length);
  let moch = null, ultMoch = '', dica = null, bolsaTxt = '', obra = null, desfazer = null;
  const chaveIt = x => x.id + '/' + x.l + '/' + x.r;
  function lerSlot(b) { const f = b.querySelector('img[src*="/items/"]'); return S.lerItem(b.getAttribute('aria-label'), f && f.getAttribute('src'), I, PORNOME); }
  // Gemas só aparecem na dica do item: imagem do tipo e a força em %. Guardo por peça; no corpo, por campeão.
  const temEncaixe = x => /^(B|A|S+)$/.test(x.l), gemasDe = (x, ch) => ch && G.gemas[ch + '|' + chaveIt(x)] || G.gemas['|' + chaveIt(x)] || null;
  const vistas = new Set(); let lendoJa = false; // o que já conferi desde a última visita ao Ornn: lá as gemas mudam
  const naForja = () => [...document.querySelectorAll('[role=dialog]')].some(d => d.getClientRects().length && /^\s*(Forja do Ornn|Craft)/.test(d.getAttribute('aria-label') || d.textContent || ''));
  function guardarGemas(b, dicaJogo) {
    const it = lerSlot(b), t = dicaJogo.innerText; if (!it || !moch || !moch.id || !temEncaixe(it) || !S.simples(t).includes(S.simples(I[it.id].n))) return false;
    const ch = b.closest('.it-eq') ? moch.id : '', k = ch + '|' + chaveIt(it); if (!ch && moch.slots.filter(x => chaveIt(x.it) === chaveIt(it)).length > 1) return true; // cópias iguais: não sei qual é qual
    const s = dicaJogo.querySelector('.it-soc'), l = s ? [...s.children].map(e => { const i = e.querySelector('img'), m = /gem-(\w+)\./.exec(i && i.getAttribute('src') || ''), p = /(\d+)\s*%/.exec(e.textContent); return m && p ? [m[1], +p[1]] : null; }).filter(Boolean) : [];
    if (JSON.stringify(G.gemas[k]) !== JSON.stringify(l)) { G.gemas[k] = l; salvar('gemas'); } vistas.add(k); return true;
  }
  // Passa o mouse de mentira nos itens que ainda não conheço, só para o jogo abrir a dica e eu ler as gemas. Não clica em nada.
  async function olha(b, fica) {
      const r = b.getBoundingClientRect(), ev = (t, X) => b.dispatchEvent(new X(t, { bubbles: !/enter|leave/.test(t), clientX: r.left + 6, clientY: r.top + 6, pointerType: 'mouse' }));
      for (const [t, X] of [['pointerover', PointerEvent], ['pointerenter', PointerEvent], ['mouseover', MouseEvent], ['mouseenter', MouseEvent], ['pointermove', PointerEvent], ['mousemove', MouseEvent]]) ev(t, X);
      await espera1(() => { const j = [...document.querySelectorAll('.it-tip')].find(e => e.getClientRects().length); const x = lerSlot(b); if (!j || !x || (temEncaixe(x) ? !guardarGemas(b, j) : !S.simples(j.innerText).includes(S.simples(I[x.id].n)))) return false; anotarPoder(x, j.innerText); return true; }, 500, fica ? 8 : 16); // o Poder ao trocar, que o jogo mostra na mesma dica, confirma ou barra a troca
      if (fica) return; /* a próxima peça troca a dica sozinha */ const fora = moch && moch.d; for (const [t, X] of [['pointerout', PointerEvent], ['pointerleave', PointerEvent], ['mouseout', MouseEvent], ['mouseleave', MouseEvent]]) b.dispatchEvent(new X(t, { bubbles: !/leave/.test(t), relatedTarget: fora, pointerType: 'mouse' }));
      if (fora) for (const [t, X] of [['pointerover', PointerEvent], ['mouseover', MouseEvent]]) fora.dispatchEvent(new X(t, { bubbles: true, relatedTarget: b, pointerType: 'mouse' })); // sem isso a dica do jogo ficava aberta
  }
  // Ao abrir a lista de trocas: confere as gemas do que está na mochila e serve ao time, sem trocar de campeão nem mexer na rolagem.
  async function lerJa() {
    if (lendoJa || obra || !moch) return; const p = planoTime(); if (!p) return; lendoJa = true;
    const fim = Date.now() + 3000, entra = new Set(p.passos.filter(x => x.it).map(x => x.it.id)), quer = new Set(time.flatMap(c => [...C[c.id].p[caminhoDe(c.id)].s, ...daFaixa(C[c.id].p[caminhoDe(c.id)], c.nivel), ...((G.veste[c.id] || {}).it || []).map(x => x.id)]).map(M.fam));
    const rola = [...moch.d.querySelectorAll('*')].filter(e => e.scrollTop > 0).map(e => [e, e.scrollTop]), some = h('style', {}, '.it-tip{opacity:0!important}'); document.head.append(some);
    try {
      const mede = moch.id && modoDe(moch.id) === 'poder', l = moch.slots.filter(x => mede && semPoder(moch.id, x.it) || (entra.has(x.it.id) || quer.has(M.fam(x.it.id))) && temEncaixe(x.it) && !vistas.has('|' + chaveIt(x.it))).sort((a, b) => entra.has(b.it.id) - entra.has(a.it.id)), ja = moch.veste.filter(b => { const x = lerSlot(b); return x && temEncaixe(x) && !vistas.has(moch.id + '|' + chaveIt(x)); });
      for (const b of [...l.map(x => x.b), ...ja]) { if (obra || Date.now() > fim || !janelaMochila()) break; if (b.isConnected) await olha(b); }
    } finally { some.remove(); for (const [e, y] of rola) if (e.scrollTop !== y) e.scrollTop = y; lendoJa = false; }
    if (!obra && janelaMochila()) { lerMochila(); camadaTxt = ''; marcarMochila(); }
  }
  // No objetivo Poder, quem decide é o número do jogo: lê na dica quanto cada peça da mochila vale para o campeão aberto.
  // O valor de cada peça muda com as outras que ele veste. Depois de uma troca, relê só o que ainda pode ganhar.
  const poderBom = id => { const p = G.poder[id]; return p && p.nj && p.m && Math.abs(p.n - nivelDe(id)) <= 3 ? p : null; };
  const semPoder = (id, x) => { if (x.min > nivelDe(id)) return false; const p = poderBom(id), k = chaveIt(x); if (!p || p.m[k] === undefined) return true; if (p.m[k] === jeito(id) || p.v[k] === undefined) return false; const u = G.veste[id].it.map(y => p.v[chaveIt(y)]).filter(v => v > 0); return G.veste[id].it.some(y => chaveIt(y) === k) || M.bota(I, x.id) || !u.length || p.v[k] > Math.min(...u) * .7; };
  const faltaPoder = id => { if (modoDe(id) !== 'poder' || fica(id) || !G.veste[id] || !G.bolsa) return false; const p = poderBom(id); return !p || p.lido !== jeito(id) || G.bolsa.some(x => p.m[chaveIt(x)] === undefined && M.serve(I, x, nivelDe(id))); };
  async function medirPoder(ids) {
    const l = ids.filter(x => modoDe(x) === 'poder'); if (!l.length) return; const ini = time.find(c => c.id + c.nivel === emFocoAgora()), some = h('style', {}, '.it-tip{opacity:0!important}'); document.head.append(some); G.poder = { ...G.poder }; medindo = true;
    try {
      for (const id of l) { // só com o campeão em foco o jogo mostra o Poder que ele vai ter depois da troca
        if (obra && obra.parar) return; if (!await focar(id) || !await irPara(id)) continue; const fim = Date.now() + 25000, ja = new Set(), j = jeito(id); let todo = true, ult = null;
        for (const { b, it } of [...moch.veste.map(b => ({ b, it: lerSlot(b) })), ...moch.slots]) { if (obra && obra.parar) return; if (Date.now() > fim) { todo = false; break; } if (!it || ja.has(chaveIt(it)) || !semPoder(id, it)) continue; if (!b.isConnected || !moch || moch.id !== id) { todo = false; continue; } ja.add(chaveIt(it)); b.scrollIntoView({ block: 'nearest' }); await olha(b, true); ult = b; }
        if (ult && ult.isConnected) await olha(ult); const p = poderBom(id); if (todo && p && jeito(id) === j) { const m = { ...p.m }; for (const k of ja) if (m[k] === undefined) m[k] = j; G.poder = { ...G.poder, [id]: { ...p, m, lido: j } }; }
      }
    } finally { medindo = false; poderV++; salvar('poder'); some.remove(); if (ini && emFocoAgora() !== ini.id + nivelDe(ini.id)) await focar(ini.id); }
  }
  async function verGemas(ids) {
    const fim = Date.now() + 12000, p = planoTime(); if (!p) return; const quem = p.quem.filter(q => ids.includes(q.champ) && q.trocas.length); if (!quem.length) return;
    for (const q of quem) {
      if (obra && obra.parar || Date.now() > fim || !await irPara(q.champ)) return;
      const falta = b => { const x = lerSlot(b); return x && temEncaixe(x) && !vistas.has((b.closest('.it-eq') ? q.champ : '') + '|' + chaveIt(x)); }, entra = new Set(q.trocas.map(x => chaveIt(x.it)));
      for (const b of [...moch.veste.filter(falta), ...moch.slots.filter(x => entra.has(chaveIt(x.it))).map(x => x.b).filter(falta)]) { if (obra && obra.parar || Date.now() > fim) return; if (b.isConnected) { b.scrollIntoView({ block: 'nearest' }); await olha(b); } }
    }
  }
  const bonecoMudou = () => !!moch && moch.firme && moch.d.isConnected && (() => { const l = moch.d.querySelectorAll('.it-eq .it-slot'); return l.length !== moch.vt.length || moch.vt.some((x, i) => x !== l[i].getAttribute('aria-label')); })();
  const cheio = b => /, qualidade /.test(b.getAttribute('aria-label') || ''); // tem item, mesmo que eu não o conheça
  // Ao passar de um campeão para outro, o nome muda antes dos itens. Só guarda a leitura depois que ela assenta.
  let titVisto = '', titEm = 0, relerEm = 0, poucoEm = 0, poucoId = ''; const ASSENTA = 500;
  function lerMochila() {
    const d = janelaMochila(); if (!d) { moch = null; titVisto = ''; return; }
    const tt = tituloMoch(); if (tt !== titVisto) { titVisto = tt; titEm = Date.now(); }
    // a faixa só aparece no detalhe do item selecionado: guarda quando passa por ela
    const g = d.querySelector('.it-slot.it-big'), gi = g && lerSlot(g), fx = gi && /Faixa (\d+)/.exec((g.closest('.it-det') || g.parentElement.parentElement).innerText || '');
    if (fx && G.faixas[chaveIt(gi)] !== +fx[1]) {
      // duas peças iguais de faixas diferentes: fica a menor, senão a conta mudaria a cada clique
      const copias = [...d.querySelectorAll('.it-eq .it-slot, .it-groups .it-slot')].map(lerSlot).filter(x => x && chaveIt(x) === chaveIt(gi)).length, f0 = G.faixas[chaveIt(gi)];
      if (!f0 || copias < 2 || +fx[1] < f0) { G.faixas[chaveIt(gi)] = +fx[1]; salvar('faixas'); }
    }
    const comFaixa = (x, ch) => { const gm = gemasDe(x, ch); return { ...x, f: G.faixas[chaveIt(x)] || 0, ...(gm && gm.length ? { g: gm } : {}) }; };
    const veste = [...d.querySelectorAll('.it-eq .it-slot')], slots = [...d.querySelectorAll('.it-groups .it-slot')].map(b => ({ b, it: lerSlot(b) })).filter(x => x.it).map(x => ({ b: x.b, it: comFaixa(x.it) }));
    const quem = /^(.+?) · Nv\.? *([\d.]+)/.exec(((d.querySelector('.it-who-mid b') || {}).textContent || '').trim()), id = quem && Object.keys(C).find(k => C[k].n === quem[1]), nq = quem ? +quem[2].replace(/\./g, '') : 0;
    // item pedindo um nível que ele já tem = etiquetas ainda do campeão anterior
    const passou = Date.now() - titEm, firme = passou >= ASSENTA && (passou > 3000 || !slots.some(x => x.it.min && x.it.min <= nq));
    if (!firme && !relerEm && !obra) relerEm = setTimeout(() => { relerEm = 0; if (!obra) lerMochila(); }, ASSENTA + 20);
    if (firme && id && veste.length) { const v = { n: +quem[2].replace(/\./g, ''), it: veste.map(lerSlot).filter(Boolean).map(x => comFaixa(x, id)) }; if (veste.some(b => cheio(b) && !lerSlot(b))) v.x = 1; const era = G.veste[id], sumiu = !v.it.length || era && era.it.length - v.it.length > 1; /* o jogo às vezes desenha o boneco vazio antes de carregar: só acredito se durar */ if (!sumiu || poucoId !== id) poucoEm = 0; poucoId = id; if (sumiu && !poucoEm) poucoEm = Date.now(); const cedo = sumiu && Date.now() - poucoEm < 3500; if (cedo && !relerEm && !obra) relerEm = setTimeout(() => { relerEm = 0; if (!obra) lerMochila(); }, 700); const igual = cedo || id !== ultMoch && ultMoch && G.veste[ultMoch] && v.it.length > 2 && JSON.stringify(G.veste[ultMoch].it) === JSON.stringify(v.it); ultMoch = id; /* nome novo com o boneco antigo: espera a próxima leitura */ if (!igual && JSON.stringify(G.veste[id]) !== JSON.stringify(v)) { G.veste[id] = v; salvar('veste'); } }
    // com um filtro do jogo ligado, só parte aparece: não troca a leitura completa por ela
    const lt = /Mochila · (\d+)\/(\d+)/.exec(d.innerText || ''), usados = lt ? +lt[1] : 0; if (lt && (!G.lota || G.lota.u !== usados || G.lota.t !== +lt[2])) { G.lota = { u: usados, t: +lt[2] }; salvar('lota'); }
    const inteira = slots.length >= usados;
    if (firme && (slots.length ? inteira || !G.bolsa : !usados && G.bolsa)) { const l = M.lembrar(G.bolsa, slots.map(x => x.it), quem ? +quem[2].replace(/\./g, '') : 0); slots.forEach((s, i) => { s.it = l[i]; }); const t = JSON.stringify(l); if (t !== bolsaTxt) { bolsaTxt = t; G.bolsa = l; salvar('bolsa'); } }
    moch = { d, slots, veste, id, inteira, firme, vt: veste.map(b => b.getAttribute('aria-label')) }; if (g && !obra) anotarPoder(gi, (g.closest('.it-det') || g.parentElement).innerText);
  }
  // Poder que o próprio jogo mostra na dica do item. Só leio a dica que a pessoa abriu com o mouse.
  let poderV = 0, sobre = null, medindo = false; // lendo muitas peças seguidas, o plano do time só é refeito no fim
  const poderTopo = () => { const e = moch && moch.d.querySelector('.qw-window-meta'), m = e && /Poder\s*([\d.]+)/.exec(e.innerText || ''); return m ? U.num(m[1]) : null; };
  function anotarPoder(it, texto) {
    const id = moch && moch.firme && moch.id, p = it && id && G.veste[id] && U.lerPoder(texto); if (!p || p.l !== it.l || !S.simples(texto).includes(S.simples(I[it.id].n))) return;
    const n = nivelDe(id), j = jeito(id), a = G.poder[id], perto = a && Math.abs(a.n - n) <= 3; if (perto && a.nj && !p.nj) return; // o valor da peça sozinha não se mistura com o valor dela no conjunto
    const o = perto && !!a.nj === p.nj ? { ...a, v: { ...a.v }, m: { ...a.m }, d: difs(id, a) } : { n, nj: p.nj, v: {}, d: {}, m: {}, ...(perto && a.nao ? { nao: a.nao } : {}) }, k = chaveIt(it); o.j = j; o.m[k] = j;
    if (p.tot) o.tot = Math.round(p.tot); if (p.vale !== null) o.v[k] = p.vale; if (p.dif !== null) o.d[k] = [p.dif, p.sai ? PORNOME[S.simples(p.sai)] || '?' : ''];
    const s = p.valeSai !== null && G.veste[id].it.filter(x => I[x.id].n === p.sai); if (s && s.length === 1) o.v[chaveIt(s[0])] = p.valeSai;
    if (p.f && !G.faixas[k] && copiasDe(it) < 2) { G.faixas[k] = p.f; salvar('faixas'); }
    if (medindo) { G.poder[id] = o; return; } if (JSON.stringify(o) !== JSON.stringify(a)) { G.poder = { ...G.poder, [id]: o }; poderV++; salvar('poder'); }
  }
  // Quanto o Poder do jogo muda nesta troca. null = ainda não vi a dica das duas peças.
  const poderPerto = id => { const p = G.poder[id]; return p && Math.abs(p.n - nivelDe(id)) <= 3 ? p : null; };
  const poderReal = (id, it, sai) => M.difPoder(poderPerto(id), jeito(id), it, sai);
  const valeDe = id => { const pod = poderPerto(id); return pod ? { pod: { tot: pod.tot, v: pod.v, d: pod.d, j: pod.j, nao: pod.nao }, j: jeito(id) } : {}; };
  // A diferença lida vale enquanto a peça que sai for a mesma; para espaço vago, só com o mesmo corpo.
  const difs = (id, a) => Object.fromEntries(Object.entries((a && a.d) || {}).filter(([, [, s]]) => s ? G.veste[id].it.some(x => x.id === s) : a.j === jeito(id)));
  const comSinal = v => (v > 0 ? '+' : v < 0 ? '−' : '') + Math.abs(v).toLocaleString('pt-BR', { maximumFractionDigits: 1 });
  // A dica do jogo fica por cima do que eu desenho.
  function olharDica() {
    if (lendoJa) return;
    const j = [...document.querySelectorAll('.it-tip')].find(e => e.getClientRects().length), g = j && j.getBoundingClientRect();
    for (const e of [...camada.children, ...faxCamada.children, ...atrCamada.children]) { if (e === dica) continue; const r = g && e.getBoundingClientRect(), v = r && r.left < g.right && r.right > g.left && r.top < g.bottom && r.bottom > g.top ? 'hidden' : ''; if (e.style.visibility !== v) e.style.visibility = v; }
    if (j && !obra && moch && sobre && sobre.isConnected && moch.d.contains(sobre)) { guardarGemas(sobre, j); anotarPoder(lerSlot(sobre), j.innerText); anotarMuda(lerSlot(sobre), j.innerText); }
  }
  document.addEventListener('pointermove', e => { const s = e.target instanceof Element && e.target.closest('.it-slot'); if (s === sobre) return; sobre = s; /* ao sair de cima também: é quando a dica some e a tira pode voltar */ if (vivo) for (const ms of [40, 140, 350]) setTimeout(() => { try { olharDica(); } catch (x) { /* a dica fechou */ } }, ms); }, { passive: true, capture: true });
  // Baú, na janela que só mostra: abre de qualquer lugar e não tira ninguém da caçada.
  function lerBau() {
    const d = [...document.querySelectorAll('[role=dialog].bk-win.is-peek')].find(x => x.getClientRects().length); if (!d) return;
    const m = /(\d+)\s*\/\s*(\d+)/.exec((d.querySelector('.bk-line') || d).innerText || ''), l = [...d.querySelectorAll('.bk-grid .it-slot')].filter(cheio), it = l.map(lerSlot).filter(Boolean); if (!m || l.length !== +m[1]) return;
    const novo = M.lembrar(G.bau && G.bau.it, it, foco ? foco.nivel : 0); if (!G.bau || JSON.stringify(G.bau.it) !== JSON.stringify(novo) || G.bau.t !== +m[2]) { G.bau = { it: novo, u: +m[1], t: +m[2], em: Date.now() }; salvar('bau'); }
  }
  // Sessão do Hunt Analyzer aberto. Menos de 10 minutos diz pouco, então não guardo.
  function lerSessao() {
    const d = [...document.querySelectorAll('.hu-card')].find(x => x.getClientRects().length); if (!d) return; const chip = d.querySelector('.hu-chip[aria-pressed="true"]'), nome = chip && /Ver a sessão de (.+?)(?: \(em foco\))?$/.exec(chip.getAttribute('aria-label') || ''), id = nome ? Object.keys(C).find(k => C[k].n === nome[1]) : !chip && foco && foco.id, s = id && U.lerSessao(d.innerText, S.numero); if (!s || s.min < 10) return;
    const z = S.ZONAS.filter(z => (d.innerText || '').split('\n').some(t => t.trim() === z.n)).pop(); if (!z) return; const v = { ...s, n: nivelDe(id), ...(G.veste[id] && !G.veste[id].x ? { it: G.veste[id].it.map(x => `${I[x.id].n} ${x.l}${x.r ? ' +' + x.r : ''}`) } : {}) }, a = (G.sessao[id] || {})[z.n], { em, ...velho } = a || {};
    if (JSON.stringify(velho) !== JSON.stringify(v) && (!em || Date.now() - em > 30000)) { G.sessao = { ...G.sessao, [id]: { ...G.sessao[id], [z.n]: { ...v, em: Date.now() } } }; salvar('sessao'); }
  }
  const contas = new Map();
  const nivelDe = id => { const c = time.find(x => x.id === id); return c ? c.nivel : G.veste[id] ? G.veste[id].n : Math.max(1, ...time.map(x => x.nivel)); };
  const caminhoDe = id => escolha(id, nivelDe(id)).i;
  function melhorDe(id) {
    if (!G.bolsa || !G.bolsa.length) return null;
    const n = nivelDe(id), pl = caminhoDe(id), v = G.veste[id], a = contas.get(id);
    if (a && a.n === n && a.pl === pl && a.v === v && a.b === G.bolsa) return a.r;
    const r = { ...M.melhores(I, id, C[id], pl, n, G.bolsa, v && v.it.length ? v.it : null), n, pl }; contas.set(id, { n, pl, v, b: G.bolsa, r }); return r;
  }
  const nomeIt = x => `${I[x.id].n} ${x.l}${x.r ? ' +' + x.r : ''}`, mesmo = (a, b) => a && b && chaveIt(a.it) === chaveIt(b.it);
  const modo = () => M.MODOS.includes(G.cfg.modoMoch) ? G.cfg.modoMoch : 'farm', sinal = n => (n > 0 ? '+' : n < 0 ? '−' : '') + Math.abs(n) + '%', plural = (n, a, b) => `${n} ${n === 1 ? a : b}`;
  // Objetivo: o do time, ou o que a pessoa escolheu para aquele campeão. 'fica' = não mexer nos itens dele.
  const OBJ = { farm: { n: 'Farmar', q: 'farmar', d: 'Limpa os bandos mais rápido', g: 'farmando' }, dano: { n: 'Dano', q: 'dar mais dano', d: 'Bate mais forte num alvo só', g: 'de dano' }, poder: { n: 'Poder', q: 'ter Poder', d: 'O número do jogo, que conta a defesa', g: 'de Poder' } };
  const modoDe = id => G.modoDe[id] || modo(), fica = id => G.modoDe[id] === 'fica', ganho = (x, k) => `${sinal(x[k])} ${OBJ[k].g}`;
  const mudarModo = k => { G.cfg.modoMoch = k; salvar('cfg'); camadaTxt = ''; dicaPresa = false; };
  const ganhos = (x, m) => [m, ...M.MODOS.filter(k => k !== m)].map((k, i) => [i ? ' · ' : null, h('span', { cl: x[k] < 0 ? 'ruim' : i ? 'fraco' : 'verde' }, ganho(x, k) + (k === 'poder' && !x.visto ? ' (estimado)' : ''))]);
  // O motor confere o plano antes de valer: simula a caçada com e sem cada troca, e a peça que perde fica de fora daquele campeão.
  let vetos = {}, vetosM = {}, confereK = '', conferindo = null; const notasM = new Map(), selo1 = () => Object.keys(vetos).map(c => c + [...vetos[c]].sort()).join('|');
  async function notasDe(c, listas, arv) {
    const base = { champ: c.id, nivel: c.nivel, zona: c.zona && S.ZONAS.some(z => z.n === c.zona) ? c.zona : S.zonaIdeal(c.nivel).n, arv }, ks = listas.map(l => JSON.stringify([c.id, c.nivel, base.zona, arv, praMotor(l).map(x => JSON.stringify(x)).sort()])), falta = ks.map((k, i) => i).filter(i => !notasM.has(ks[i]) && ks.indexOf(ks[i]) === i);
    if (falta.length) { const x = await motor('caca', { lista: falta.map(i => ({ ...base, itens: praMotor(listas[i]) })), horas: .5, sementes: 4 }); if (notasM.size > 4000) notasM.clear(); falta.forEach((i, j) => notasM.set(ks[i], x[j].abates)); } return ks.map(k => notasM.get(k));
  }
  async function conferirPlano() {
    const g0 = grupoDe(time.map(c => c.id)).map(x => ({ ...x, veta: new Set() })), melhor = {}, bolsa = G.bolsa, mod = modo(), fol = folga();
    for (let rod = 0; rod < 4; rod++) {
      let mudou = false; const q = (await arruma(pedido(g0, bolsa, mod, 2, fol))).quem;
      for (const x of q) {
        const e = g0.find(y => y.champ === x.champ), c = time.find(y => y.id === x.champ), arv = G.arv[x.champ], pr = x.modo !== 'poder' && arv && c && M.provas(x, e.usa); if (!pr) continue;
        const nt = await notasDe(c, pr.listas, arv), v = nt[1] / nt[0]; if (!Number.isFinite(v)) continue; if (!melhor[x.champ] || v > melhor[x.champ].v) melhor[x.champ] = { v, s: new Set(e.veta) };
        const ruim = M.reprovadas(pr, nt, x.modo === 'dano'); if (ruim.length) { ruim.forEach(m => e.veta.add(m)); mudou = true; }
      }
      if (!mudou) break;
    }
    const novo = {}, mds = {}; for (const id in melhor) { const md = (g0.find(y => y.champ === id) || {}).modo, s = melhor[id].v >= (md === 'dano' ? .97 : 1.005) ? melhor[id].s : new Set(['*']); mds[id] = md; if (s.size) novo[id] = s; } const era = selo1(); vetos = novo; vetosM = mds;
    if (selo1() !== era) { geracao++; camadaTxt = ''; if (vivo) pintar(); }
  }
  function agendarConferencia(k) {
    if (conferindo || obra || lendoJa || confereK === k) return; confereK = k;
    conferindo = new Promise(ok => setTimeout(ok, 60)).then(() => conferirPlano()).catch(e => { console.warn('[Sentinela] o motor não conferiu o plano', e); }).then(() => { conferindo = null; }); // sem motor, vale a conta de sempre
  }
  const grupoDe = (ids, cegos = semArv()) => ids.filter(id => !cegos.includes(id) && G.veste[id] && !G.veste[id].x && !fica(id)).map(id => ({ champ: id, modo: modoDe(id), p: caminhoDe(id), nivel: nivelDe(id), ...valeDe(id), veta: vetosM[id] === modoDe(id) ? vetos[id] : undefined /* o que o motor barrou para farmar não vale para outro objetivo */, usa: G.veste[id].it.map(x => ({ ...x, ok: nivelDe(id) })) }));
  // Plano do time: quem fica com o quê, sem prometer a mesma peça para dois.
  // A conta roda no segundo plano da extensão. Aqui fica o último plano pronto de cada assunto; quando algo muda, ele continua na tela até o novo chegar.
  const folga = () => !G.lota || G.lota.u < G.lota.t, prontos = new Map(); let geracao = 0, girando = false;
  const pedido = (g, bolsa, md, minimo = 2, fol = true) => ({ g: g.map(x => ({ ...x, veta: x.veta && [...x.veta] })), bolsa, modo: md, minimo, folga: fol, junta: juntaDe() });
  async function arruma(q) { let r = null; try { r = await chrome.runtime.sendMessage({ t: 'plano', q }); } catch (e) { /* o segundo plano dormiu ou reiniciou */ } if (r && r.ok) return M.religar(r.r); if (r) console.warn('[Sentinela] plano', r.erro); return M.arrumarPedido(I, C, q); }
  // faz() monta o pedido só na hora de mandar; vira() arruma a resposta. Devolve o que houver de mais novo, ou undefined se ainda não há nada.
  function emConta(nome, k, faz, vira) {
    k = geracao + k; let p = prontos.get(nome); if (!p) prontos.set(nome, p = { k: null, r: undefined, quer: null }); if (p.k !== k && (!p.quer || p.quer.k !== k)) { p.quer = { k, faz, vira }; girar(); } else if (p.k === k) p.quer = null; return p.r;
  }
  async function girar() {
    if (girando) return; girando = true; let fez = false;
    try {
      await pausa(30); for (;;) { const e = [...prontos].find(([, p]) => p.quer); if (!e || !vivo) break; const [, p] = e, q = p.quer, r = q.vira(await arruma(q.faz())); p.k = q.k; p.r = r; if (p.quer === q) p.quer = null; fez = true; }
    } catch (e) { console.error('[Sentinela] plano do time', e); for (const p of prontos.values()) p.quer = null; } finally { girando = false; }
    if (fez && vivo) { planoN++; camadaTxt = ''; try { if (!medindo) marcarMochila(); } catch (e) { /* a mochila fechou */ } }
  }
  let planoN = 0; const fazendo = () => girando || [...prontos.values()].some(p => p.quer);
  // Antes de mexer em item, espera a conta com o que há agora na mochila.
  async function fresco(ids) { const t = Date.now(); for (;;) { planoTime(); ids.forEach(planoDe); if (!fazendo() || Date.now() - t > 20000 || obra && obra.parar) return; await pausa(40); } }
  // O que o baú tem de melhor do que a mochila, para o time inteiro.
  function planoBau() {
    if (!G.bau || !G.bau.it.length || !time.length) return []; const g = grupoDe(time.map(c => c.id)); if (!g.length) return [];
    return emConta('bau', JSON.stringify([modo(), g.map(x => [x.champ, x.modo, x.p, x.nivel, x.usa]), bolsaTxt.length, G.bau.em, poderV]) + bolsaTxt, () => pedido(g, [...(G.bolsa || []), ...G.bau.it.map(x => ({ ...x, bau: 1 }))], modo()), r => r.quem.flatMap(q => q.trocas.filter(x => x.it.bau))) || [];
  }
  // Onde está cada item da build deste campeão.
  function onde(id, item) { // o que vem de outro item (Seraph vem do Cajado) procura pelos dois
    const r = onde1(id, item), de = M.VEM[item]; if (!de || r.tem) return r; const o = onde1(id, de), n = I[de].n;
    return o.tem === 2 ? { tem: 2, t: `Ele usa ${n}: falta evoluir na Fonte` } : o.tem ? { tem: 1, t: `${o.t}, como ${n}. Evolui na Fonte` } : { tem: 0, t: /^Cai/.test(o.t) ? `Vem de ${n}. ${o.t}` : r.t };
  }
  function onde1(id, item) {
    const n = nivelDe(id), acha = l => (l || []).filter(x => x.id === item).sort((a, b) => S.LETRAS.indexOf(b.l) - S.LETRAS.indexOf(a.l)), pede = x => { const m = Math.max(x.min || 0, x.f || 0); return m > n ? `, pede nível ${m}` : ''; }, v = acha(G.veste[id] && G.veste[id].it)[0]; if (v) return { tem: 2, t: `Ele usa: ${v.l}${v.r ? ' +' + v.r : ''}` };
    const b = acha(G.bolsa)[0]; if (b) return { tem: 1, t: `Na mochila: ${b.l}${pede(b)}` }; const u = acha(G.bau && G.bau.it)[0]; if (u) return { tem: 1, t: `No baú: ${u.l}${pede(u)}` };
    const o = time.find(c => c.id !== id && G.veste[c.id] && G.veste[c.id].it.some(x => x.id === item)); if (o) return { tem: 1, t: `Com ${C[o.id].n}` };
    const h = G.hunt[id], z = h && Object.entries(h.z).filter(([, z]) => z.l && z.l[item] && !z.morre).sort((a, b) => a[1].l[item] - b[1].l[item])[0]; if (z) return { tem: 0, t: `Cai em ${z[0]}, 1 a cada ${dura(z[1].l[item])}` };
    const dz = I[item].z || [], ab = S.ZONAS.filter(z => dz.includes(z.n) && z.abre <= n).pop(); return { tem: 0, t: ab ? `Cai em ${ab.n}` : dz[0] ? `Cai a partir de ${dz[0]}` : 'Não sei onde cai' };
  }
  const somaBau = l => l.map(x => `${nomeIt(x.it)}${x.sai ? ` no lugar de ${nomeIt(x.sai)}` : ''}`).join(', ');
  function planoTime() {
    if (!G.bolsa || !time.length) return null;
    const g = grupoDe(time.map(c => c.id)), k = JSON.stringify([modo(), g.map(x => [x.champ, x.modo, x.p, x.nivel, x.usa]), G.faixas, poderV, folga(), semArv()]);
    if (g.some(x => x.modo !== 'poder')) agendarConferencia(k + bolsaTxt.length + JSON.stringify(time.map(c => [c.zona, G.arv[c.id]])) + G.bolsa.map(x => x.id + x.l + (x.r || 0)).join());
    const faltam = time.map(c => c.id).filter(id => (!G.veste[id] || semArv().includes(id)) && !fica(id)), r = emConta('time', k + bolsaTxt, () => pedido(g, G.bolsa, modo(), 2, folga()), r => r); return r ? { ...r, faltam } : { modo: modo(), passos: [], quem: [], sobra: [], faltam, cedo: 1 };
  }
  // Plano de um campeão só: não depende de quem já foi lido, então não muda quando se passa de um para outro.
  function planoDe(id) {
    if (fica(id)) return { champ: id, fica: true, trocas: [], passos: [] };
    const g = G.bolsa ? grupoDe([id]) : []; if (!g.length) return null;
    return emConta('so ' + id, JSON.stringify([modoDe(id), g[0].p, g[0].nivel, g[0].usa, poderV]) + bolsaTxt, () => pedido(g, G.bolsa, modo()), p => ({ ...p.quem[0], passos: p.passos })) || { champ: id, trocas: [], passos: [], cedo: 1 };
  }
  const trocaCom = (q, it) => q && q.trocas.find(x => chaveIt(x.it) === chaveIt(it)), copiasDe = it => G.bolsa.filter(x => chaveIt(x) === chaveIt(it)).length;
  // O número no retrato tem que bater com o Equipar time: peça única que rende mais em outro não conta aqui (a janela dele ainda explica).
  function contam(q) { const p = q && q.trocas && q.trocas.length ? planoTime() : null; if (!p) return q && q.trocas || []; return q.trocas.filter(x => { const d = p.quem.filter(o => trocaCom(o, x.it)).map(o => o.champ); return !d.length || d.includes(q.champ) || copiasDe(x.it) > d.length; }); }
  const quemQuer = it => time.map(c => c.id).filter(id => trocaCom(planoDe(id), it));
  const donosDe = it => { const p = planoTime(); return p ? p.quem.filter(q => trocaCom(q, it)).map(q => q.champ) : []; };
  const juntaNomes = l => l.map(id => C[id].n).join(', ').replace(/, ([^,]*)$/, ' e $1');
  function disputa(it, id) {
    const l = quemQuer(it).filter(x => x !== id), n = copiasDe(it); if (!l.length || n > l.length) return '';
    const d = donosDe(it); return d.includes(id) || !d.length ? `Também serve para ${juntaNomes(l)}${d.length ? ', mas rende mais aqui' : ''}.` : `Você só tem ${n}, e no time rende mais em ${juntaNomes(d)}.`;
  }
  const comPoder = x => { const pr = poderReal(x.champ, x.it, x.sai); return pr === null ? x : { ...x, visto: 1, poder: Math.round(pr / (G.poder[x.champ].tot || 1500) * 100) }; }; // visto no jogo, vale mais do que a estimativa
  function linhaTroca(x, n, nota) {
    const pr = poderReal(x.champ, x.it, x.sai); x = comPoder(x);
    return h('div', { cl: 'troca' }, n ? h('b', { cl: 'numero' }, n) : null,
      h('div', { cl: 'par' }, x.sai ? h('span', { cl: 'sai' }, fotoItem(x.sai.id)) : h('span', { cl: 'vago' }, 'vago'), h('span', { cl: 'seta', 'aria-hidden': 'true' }, '→'), h('span', { cl: 'entra' }, fotoItem(x.it.id))),
      h('div', { cl: 'cresce' }, h('div', {}, x.sai ? ['Tire ', h('b', {}, nomeIt(x.sai)), ' e ponha '] : 'No espaço vago, ponha ', h('b', { cl: 'q-' + I[x.it.id].c }, nomeIt(x.it))), h('div', { cl: 'peq' }, x.por.split('\n').map(t => h('div', {}, t))), nota ? h('div', { cl: 'peq ouro' }, nota) : null,
        h('div', { cl: 'peq num' }, ganhos(x, modoDe(x.champ))), pr === null ? (modoDe(x.champ) === 'poder' ? h('div', { cl: 'peq fraco' }, 'Confiro o Poder no jogo antes de trocar.') : null) : h('div', { cl: 'peq num ' + (pr < 0 ? 'ruim' : 'verde') }, `Poder que o jogo mostra: ${comSinal(pr)}`)));
  }
  // Qual build está valendo na conta, e de onde ela veio.
  function linhaCam(id, botao) {
    const e = escolha(id, nivelDe(id)), g = [0, 1, 2].map(p => S.gasto(C[id], G.arv[id] || {}, p)), m = g.indexOf(Math.max(...g)), outro = e.por === 'fixo' && g[m] >= 4 && m !== e.i, chute = e.por === 'melhor' || e.por === 'cedo';
    const t = outro ? `Você escolheu este caminho, mas ele tem ${g[m]} pontos em ${C[id].p[m].n}.` : chute ? (G.arv[id] ? 'Ele quase não tem pontos na árvore. Escolha o caminho que você quer.' : 'Ainda não vi a árvore dele. Abra com a tecla K ou escolha o caminho.') : e.por === 'fixo' ? 'Você escolheu.' : e.por === 'itens' ? 'Pelos itens que ele usa.' : 'Pela árvore dele.';
    return h('div', { cl: 'lin quebra', st: { marginBottom: '6px' } }, h('span', { cl: 'peq cresce' }, 'Build: ', h('b', {}, C[id].p[e.i].n), '. ', h('span', { cl: outro || chute ? 'ouro' : 'fraco' }, t), G.modoDe[id] && OBJ[G.modoDe[id]] && G.modoDe[id] !== modo() ? h('div', { cl: 'ouro' }, `Objetivo só dele: ${OBJ[G.modoDe[id]].n}. O time está em ${OBJ[modo()].n}. Mude na aba Mochila.`) : null), botao ? bt('Mudar', () => { dicaPresa = false; fecharDica(); champBuild = id; abrir(true, 'build'); }) : null);
  }
  const real = q => { const l = q.trocas.map(x => poderReal(q.champ, x.it, x.sai)), p = G.poder[q.champ]; return l.length && l.every(v => v !== null) ? { ...q, visto: 1, poder: Math.round(l.reduce((a, b) => a + b, 0) / (p.tot || 1500) * 100) } : q; };
  const noBau = id => { const l = planoBau().filter(x => x.champ === id); return l.length ? h('p', { cl: 'peq ouro' }, `No baú tem melhor: ${somaBau(l)}.`) : null; };
  function trocasDe(id, botao) {
    if (fica(id)) return [h('p', { cl: 'fraco' }, 'Você pediu para não mexer nos itens dele.')];
    const q = planoDe(id);
    if (!G.bolsa) return [h('p', { cl: 'fraco' }, 'Abra a Mochila (I) uma vez para eu ler seus itens.')];
    if (!q && G.veste[id]) return [h('p', { cl: 'fraco' }, 'Ele usa um item que ainda não conheço, então não arrisco comparar. O jogo deve ter ganhado itens novos.')];
    if (!q) return [h('p', { cl: 'fraco' }, G.veste[id] ? 'Ainda não vi a árvore dele. Sem ela eu não sei quais itens combinam.' : 'Ainda não vi o que este campeão está usando.'), h('div', { cl: 'lin' }, bt('Ler o time', () => lerTodos()))];
    if (q.cedo) return [linhaCam(id, botao), h('p', { cl: 'fraco' }, 'Comparando com a sua mochila…')];
    if (!q.trocas.length && faltaPoder(id)) return [linhaCam(id, botao), h('p', { cl: 'fraco' }, 'Ainda não conferi no jogo o Poder que cada peça da mochila dá para ele.'), botao ? h('div', { cl: 'lin' }, bt('Conferir e equipar', () => equipar(id), { cl: 'bt cheio' })) : null];
    if (!q.trocas.length) return [linhaCam(id, botao), h('p', { cl: 'verde' }, `Já está com o melhor para ${OBJ[modoDe(id)].q}. Nada da mochila supera.`), noBau(id)];
    return [linhaCam(id, botao), q.trocas.map((x, i) => linhaTroca(x, i + 1, disputa(x.it, id))), noBau(id), botao ? h('div', { cl: 'lin quebra', st: { marginTop: '8px' } }, bt(`Equipar em ${C[id].n}`, () => equipar(id), { cl: 'bt cheio' }), h('span', { cl: 'peq num' }, 'Junto: ', ganhos(real(q), modoDe(id)))) : null];
  }
  // Para quem está fora do time: não há o que equipar, só o que serviria.
  function linhaIt(x, rotulo, cor) { return h('div', { cl: 'mi' }, fotoItem(x.it.id), h('div', { cl: 'cresce' }, h('div', { cl: 'peq ' + cor }, rotulo), h('div', { cl: 'q-' + I[x.it.id].c }, h('b', {}, nomeIt(x.it))), h('div', {}, x.por), x.sai && x.pct ? h('div', { cl: 'peq fraco' }, `Tire ${nomeIt(x.sai)}.`) : null)); }
  function explica(id) {
    const r = melhorDe(id); if (!r) return [h('p', { cl: 'fraco' }, 'Abra a Mochila (I) uma vez para eu ler seus itens.')];
    const s = [], par = (r, bota) => { // o mesmo item para dois objetivos aparece uma vez só
      const l = []; for (const k of M.MODOS) { const a = r[bota ? 'bota' + k[0].toUpperCase() + k.slice(1) : k][0]; if (!a) continue; const j = l.find(y => mesmo(y.a, a)); if (j) j.q.push(k); else l.push({ a, q: [k] }); }
      for (const y of l) s.push(linhaIt(y.a, (bota ? 'Botas para ' : 'Para ') + y.q.map(k => OBJ[k].q).join(', ').replace(/, ([^,]*)$/, ' e $1'), y.q[0] === 'farm' ? 'verde' : 'ouro'));
    };
    par(r); par(r, true); return s.length ? s : [h('p', { cl: 'fraco' }, 'Nada da mochila serve para ele neste nível.')];
  }

  // ---------- equipar ----------
  // Só roda quando a pessoa aperta o botão. Faz o mesmo que arrastar o item até o espaço, um de cada vez, e confere cada troca.
  const pausa = ms => new Promise(r => setTimeout(r, ms));
  const espera1 = async (f, ms, cada = 80) => { const t = Date.now(); for (;;) { const v = f(); if (v) return v; if (Date.now() - t > ms) return null; await pausa(cada); } };
  const tituloMoch = () => { const d = janelaMochila(), b = d && d.querySelector('.it-who-mid b'); return b ? b.textContent : ''; };
  async function abrirMochila() { if (janelaMochila()) { await tirarFiltro(); lerMochila(); return true; } const b = [...document.querySelectorAll('button[aria-label^="Mochila"]')].find(x => !x.closest('[role=dialog]') && x.getClientRects().length); if (!b) return false; b.click(); await espera1(() => tituloMoch(), 4000); await tirarFiltro(); lerMochila(); return !!moch; }
  // Com filtro ou busca, parte da mochila some da tela. Volta para "Todos" antes de mexer.
  async function tirarFiltro() {
    const d = janelaMochila(); if (!d) return; const g = d.querySelector('.it-groups'), fora = q => [...d.querySelectorAll(q)].filter(b => b.getClientRects().length && !(g && g.contains(b))); let fez = false;
    const todos = fora('button[role="radio"]').find(b => b.textContent.trim() === 'Todos'); if (todos && todos.getAttribute('aria-checked') === 'false') { todos.click(); fez = true; await pausa(120); }
    for (const l of S.LETRAS) { const b = fora('button[aria-pressed="true"]').find(b => !b.classList.contains('it-slot') && b.textContent.trim() === l); if (b) { b.click(); fez = true; await pausa(120); } }
    const busca = fora('input').find(e => /search|text/.test(e.type) && e.value); if (busca) { Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set.call(busca, ''); busca.dispatchEvent(new Event('input', { bubbles: true })); fez = true; }
    if (fez) await espera1(() => { lerMochila(); return moch && moch.inteira; }, 2500);
  }
  async function irPara(id) {
    for (let i = 0; i < 16; i++) { lerMochila(); if (!moch) return false; if (moch.id === id) { if (!await espera1(() => Date.now() - titEm >= ASSENTA, 2000)) return false; await pausa(60); lerMochila(); if (!moch) return false; if (moch.id === id) return true; continue; /* a pessoa apertou a seta enquanto eu esperava */ } const s = moch.d.querySelectorAll('.it-who-arrow'), t = tituloMoch(); if (s.length < 2) return false; s[1].click(); if (!await espera1(() => tituloMoch() !== t, 2000) && i > 12) return false; await pausa(120); }
    return false;
  }
  // Desde 28/12 o jogo segue o mouse (aperta, move, solta) e olha o que está embaixo do ponto. Antes era o arrasto do navegador.
  const naMao = () => { const d = janelaMochila(); return !!d && !!d.querySelector('.it-slot.is-nofit,.it-slot.is-fit'); };
  let mouseId = navigator.userAgent.includes('Firefox') ? 0 : 1; // o número muda de navegador para navegador: aprendo com o mouse da pessoa
  const ponteiro = (e, t, [x, y], solto) => e.dispatchEvent(new PointerEvent(t, { bubbles: true, cancelable: true, composed: true, pointerId: mouseId, pointerType: 'mouse', isPrimary: true, button: t === 'pointermove' ? -1 : 0, buttons: solto ? 0 : 1, clientX: x, clientY: y }));
  // Um ponto do alvo que esteja mesmo à vista. No espaço da mochila, de preferência fora de outro item.
  function ponto(e) {
    const r = e.getBoundingClientRect(), l = []; for (const fy of [.5, .3, .7, .1, .9, .02, .98]) for (const fx of [.5, .3, .7, .1, .9, .98]) { const q = [r.left + r.width * fx, r.top + r.height * fy], s = document.elementFromPoint(q[0], q[1]); if (s && e.contains(s)) { if (e.matches('.it-slot') || !s.closest('.it-slot')) return q; l.push(q); } }
    return l[0] || null;
  }
  // A pessoa está com um item na mão: espera ela soltar. Se não soltar, desisto em vez de brigar pelo mouse.
  const maoLivre = async () => { if (apertou && !await espera1(() => !apertou, 15000)) throw new Error('Você está segurando o mouse. Solte e tente de novo.'); };
  // Aconteça o que acontecer, não deixo item meu preso na mão. Se a pessoa estiver com o mouse apertado, largar() espera ela soltar.
  const arrastar = async (de, para) => { try { await levar(de, para); } finally { if (naMao()) { maoPresa = de; largar(); } } };
  async function levar(de, para) {
    const tit = tituloMoch(), mesmo = () => tituloMoch() === tit; /* a pessoa pode apertar as setas da mochila no meio: o espaço passa a ser de outro campeão */ await maoLivre(); if (!mesmo()) return;
    if (de.draggable) {
      const dt = new DataTransfer(), ev = (t, e) => { const r = e.getBoundingClientRect(); e.dispatchEvent(new DragEvent(t, { bubbles: true, cancelable: true, composed: true, dataTransfer: dt, clientX: r.left + r.width / 2, clientY: r.top + r.height / 2 })); };
      ev('dragstart', de); await quadro(); await pausa(60); ev('dragenter', para); ev('dragover', para); ev('drop', para); if (de.isConnected) ev('dragend', de); maoPresa = de; await quadro(); largar(); return;
    }
    for (let i = 0; i < 3; i++) {
      para.scrollIntoView({ block: 'nearest', inline: 'nearest' }); await quadro(); await maoLivre(); if (!de.isConnected || !para.isConnected || !mesmo()) return;
      const m = de.getBoundingClientRect(), a = [m.left + m.width / 2, m.top + m.height / 2]; host.toggleAttribute('solta', true); let b = ponto(para); if (!b) { host.removeAttribute('solta'); await pausa(300); continue; }
      maoPresa = de; ponteiro(de, 'pointerdown', a); await pausa(40); for (let k = 1; k <= 3; k++) { ponteiro(de, 'pointermove', [a[0] + (b[0] - a[0]) * k / 3, a[1] + (b[1] - a[1]) * k / 3]); await pausa(30); }
      await quadro(); const pegou = naMao() && de.isConnected && !apertou && mesmo(); host.toggleAttribute('solta', true); b = pegou && ponto(para);
      if (b) { ponteiro(de, 'pointermove', b); ponteiro(de, 'pointerup', b, true); if (de.isConnected) de.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true, composed: true, detail: 1, clientX: b[0], clientY: b[1] })); } // o navegador manda esse clique depois de soltar, e o jogo espera por ele
      else ponteiro(de, 'pointercancel', a, true); // não pegou: larga sem soltar em lugar nenhum
      if (!apertou) host.removeAttribute('solta'); await quadro(); largar(); if (b) return; await maoLivre(); await pausa(200);
    }
  }
  let maoPresa = null; const quadro = () => Promise.race([new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r))), pausa(400)]);
  // Avisa ao jogo que o arrasto acabou. Só depois de um arrasto meu, nunca durante um da pessoa.
  function largar() {
    if (!maoPresa || apertou || arrastando) return; if (!janelaMochila()) { maoPresa = null; return; } if (!naMao()) return;
    const b = maoPresa.isConnected ? maoPresa : [...janelaMochila().querySelectorAll('.it-groups .it-slot, .it-eq .it-slot')].find(cheio); if (!b) return;
    if (b.draggable) { b.dispatchEvent(new DragEvent('dragend', { bubbles: true })); return; } ponteiro(maoPresa, 'pointercancel', [0, 0], true); if (naMao()) ponteiro(b, 'pointercancel', [0, 0], true);
    // O espaço de onde o item saiu pode ter sumido da tela, e aí o cancelar não chega. Perder a captura do mouse chega, e também não solta o item em ninguém.
    for (const s of [maoPresa, ...janelaMochila().querySelectorAll('.it-slot')]) { if (!naMao()) break; ponteiro(s, 'lostpointercapture', [0, 0], true); }
  }
  const conta = (l, x) => l.filter(y => y && chaveIt(y) === chaveIt(x)).length;
  async function trocar(p, depois) {
    const n = C[p.champ].n, sai = p.vazio ? null : p.sai; if (!await irPara(p.champ)) throw new Error(janelaMochila() ? `Não consegui chegar em ${n} pelas setas da mochila.` : 'A mochila foi fechada.');
    const usa = () => { lerMochila(); return moch && moch.id === p.champ ? moch.veste.map(lerSlot) : []; }, antes = usa(), alvo = p.it || p.sai; if (moch && moch.veste.some((b, j) => cheio(b) && !antes[j])) throw new Error(`${n} usa um item que ainda não conheço.`);
    if (!moch.inteira) throw new Error('Tire o filtro ou a busca da mochila e tente de novo.'); if (antes.length !== 7) throw new Error('O boneco da mochila mudou e não reconheci os espaços.');
    let de, para;
    if (!p.it) { de = moch.veste[antes.findIndex(x => x && chaveIt(x) === chaveIt(p.sai))]; para = moch.d.querySelector('.it-groups'); }
    else {
      const s = moch.slots.filter(x => chaveIt(x.it) === chaveIt(p.it)); const serveJa = s.filter(x => !(lerSlot(x.b) || {}).min);
      if (s.length && !serveJa.length) return { nivel: lerSlot(s[0].b).min }; // conferido agora, com a mochila deste campeão aberta
      de = (serveJa.find(x => x.it.f === p.it.f) || serveJa[0] || {}).b;
      const eB = M.bota(I, p.it.id), i = sai ? antes.findIndex(x => x && chaveIt(x) === chaveIt(sai)) : antes.findIndex((x, j) => !x && (j === 6) === eB); para = moch.veste[i];
    }
    if (depois && (!de || !para)) return { falta: 1 }; if (!de || !para) throw new Error(`Os itens de ${n} mudaram no meio do caminho. Abra a mochila e veja o plano novo.`);
    const q0 = conta(antes, alvo), tit = tituloMoch(), entrou = () => { const d = usa(); return d.length === 7 && conta(d, alvo) === q0 + (p.it ? 1 : -1) && (!p.it || !sai || chaveIt(sai) === chaveIt(p.it) || conta(d, sai) === conta(antes, sai) - 1); };
    await arrastar(de, para); const saiu = () => tituloMoch() !== tit;
    if (await espera1(() => entrou() || saiu() && 2, 5000) !== true) {
      if (!saiu() || (p.vez || 0) >= 3) throw new Error(`O jogo não aceitou ${nomeIt(alvo)} em ${n}.`);
      await pausa(500); largar(); if (!await irPara(p.champ)) throw new Error('A mochila mudou de campeão no meio da troca. Clique em Equipar de novo.'); // a pessoa mexeu nas setas: volta, confere e, se não entrou, tenta de novo
      if (!await espera1(entrou, 1500)) return trocar({ ...p, vez: (p.vez || 0) + 1 }, depois);
    }
    { const a = p.it && '|' + chaveIt(p.it), z = sai && p.champ + '|' + chaveIt(sai), ga = a && G.gemas[a], gz = z && G.gemas[z]; if (a) { delete G.gemas[a]; if (ga) G.gemas[p.champ + a] = ga; } if (z) { if (!p.it || p.champ + a !== z) delete G.gemas[z]; if (gz) G.gemas['|' + chaveIt(sai)] = gz; } if (ga || gz) salvar('gemas'); } // a gema vai junto com a peça
    await pausa(450); // o jogo reclama de pedidos rápidos demais
  }
  // O Poder no topo da mochila é sempre o do campeão em foco, mesmo com outro aberto nela.
  const emFocoAgora = () => { const b = [...document.querySelectorAll('button[aria-label*=", nível "][aria-pressed="true"]')].map(b => S.lerCartao(b.getAttribute('aria-label'), C)).find(Boolean); return b ? b.id + b.nivel : ''; };
  // Até a 2.5.0, olhar um caminho já fixava. Uma vez só, solta os fixados que não batem com a árvore.
  function soltarFixados() {
    if (G.cfg.fixadosOk) return; const r = {}; for (const id in G.caminho) if (C[id] && G.arv[id] && !camTrocado(id)) r[id] = G.caminho[id];
    if (Object.keys(r).length !== Object.keys(G.caminho).length) { G.caminho = r; salvar('caminho'); } G.cfg.fixadosOk = true; salvar('cfg');
  }
  // Clicar no retrato põe o campeão em foco e a mochila vai junto.
  async function focar(id) {
    const b = [...document.querySelectorAll('button[aria-label*=", nível "][aria-pressed]')].find(b => { const c = S.lerCartao(b.getAttribute('aria-label'), C); return c && c.id === id; }); if (!b) return false;
    if (b.getAttribute('aria-pressed') !== 'true') { b.click(); await espera1(() => b.getAttribute('aria-pressed') === 'true', 1200); await espera1(() => tituloMoch().startsWith(C[id].n), 1200); }
    return b.getAttribute('aria-pressed') === 'true';
  }
  // Só roda quando a pessoa aperta o botão. Abre o mapa do jogo, relê as estimativas de cada campeão e aperta "Caçar aqui" na que rende mais.
  const fecharMapa = async () => { const d = mapaJogo(), x = d && [...d.querySelectorAll('button')].find(b => /^fechar/i.test(b.getAttribute('aria-label') || '')); if (x) { x.click(); await espera1(() => !mapaJogo(), 1500); } };
  async function mandarUm(id, meta) {
    const nome = C[id].n; if (!await focar(id) || !await espera1(() => foco && foco.id === id, 2500)) return { nao: `Não consegui abrir ${nome}.` };
    await fecharMapa(); const bm = [...document.querySelectorAll('button.hd-map, button[aria-label="Mapa"]')].find(b => !b.closest('[role=dialog]') && b.getClientRects().length); if (!bm) throw new Error('Não achei o botão do mapa.');
    bm.click(); if (!await espera1(() => pinos().length, 3000)) throw new Error('O mapa não abriu.');
    let txt = '', em = Date.now(); const pronto = await espera1(() => { const p = pinos(), t = p.map(x => x.b.getAttribute('aria-label')).join(); if (t !== txt) { txt = t; em = Date.now(); } return p.some(x => x.p[meta] > 0) && Date.now() - em > 700; }, 7000); // os números do mapa chegam aos poucos
    lerMapa(); const c = () => time.find(x => x.id === id) || {}, aqui = c().zona, l = pinos().map(x => x.p).filter(p => !p.abre && p[meta] > 0).sort((a, b) => b[meta] - a[meta]), at = l.find(p => p.z === aqui);
    if (!l.length) return { nao: `O mapa não mostrou as estimativas de ${nome}.` };
    if (!at && c().cacando && aqui && !(pinos().find(x => x.p.z === aqui) || { p: {} }).p.morre) return { nao: `O mapa não mostrou quanto ${nome} rende em ${aqui}, então deixei onde está.` };
    if (!pronto) return { nao: `As estimativas de ${nome} não pararam de mudar, então deixei onde está.` };
    for (const p of l) {
      if (p.morre) continue; if (p.z === aqui || at && !at.morre && p[meta] < at[meta] * 1.05) return { fica: aqui };
      if (obra && obra.parar) return { parou: true }; const b = pinos().find(x => x.p.z === p.z); if (!b) continue; b.b.click();
      const certo = () => { const x = pinos().find(y => y.p.z === p.z), g = mapaJogo() && mapaJogo().querySelector('.mp-go'); return x && x.b.classList.contains('is-sel') && g && !g.disabled && /^\s*Caçar aqui/i.test(g.innerText) && !(foco && foco.id !== id) ? g : null; };
      if (!await espera1(certo, 2500)) continue; await espera1(() => /XP\/h\s*[\d.,]/.test((mapaJogo().querySelector('.mp-nums') || {}).innerText || ''), 3000); lerMapa();
      const z = G.hunt[id] && G.hunt[id].z[p.z]; if (z && z.morre) continue; const g = certo(); if (!g) continue; if (obra && obra.parar) return { parou: true }; g.click();
      if (await espera1(() => c().zona === p.z, 8000)) return { foi: p.z, v: p[meta], era: at ? at[meta] : 0 }; throw new Error(`Apertei Caçar aqui em ${p.z}, mas o jogo não mandou ${nome}. Confira no mapa.`);
    }
    return { nao: `Não achei zona segura melhor para ${nome}.` };
  }
  // Enquanto leio o ranking, nada mais mexe nas janelas do jogo.
  const navegando = () => { if (!ocupado || !ocupado.nav) return false; toast('Estou lendo o ranking', 'Espere terminar ou clique em Parar na aba Top 5.'); return true; };
  async function irZona(ids, meta) {
    if (obra || navegando() || !ids.length) return; obra = { n: 0, tot: ids.length, rotulo: 'Mandando', parar: false }; fecharDica(); dicaPresa = false; abrir(false); camadaTxt = ''; const ini = foco && foco.id, foi = [], fica = [], nao = []; let erro = '', parou = false;
    try { for (const id of ids) { if (obra.parar) break; obra.n++; const r = await mandarUm(id, meta); if (r.foi) foi.push(`${C[id].n}: ${r.foi}${r.era ? `, +${Math.round((r.v / r.era - 1) * 100)}%` : ''}`); else if (r.fica) fica.push(C[id].n); else if (r.nao) nao.push(r.nao); } } catch (e) { erro = e.message; }
    parou = obra.parar; try { await fecharMapa(); if (ini) await focar(ini); } catch (e) { /* o foco fica onde está */ } obra = null; camadaTxt = '';
    const q = meta === 'ouro' ? 'ouro' : 'XP'; toast(erro ? 'Parei no meio' : parou ? 'Parado' : foi.length ? `Zona de mais ${q}` : 'Ninguém mudou de zona', [erro, foi.length ? foi.join('. ') + '.' : '', fica.length ? `Já na melhor zona: ${fica.join(', ')}.` : '', ...nao].filter(Boolean).join(' '));
  }
  let podAc = new Map(); // Poder de cada um antes e depois, somando as rodadas do mesmo clique
  const podTxt = m => [...m].filter(([, [a, b]]) => a !== b).map(([id, [a, b]]) => `${C[id].n} ${S.n0(a)} → ${S.n0(b)}`).join(', ');
  async function rodar(passos, rotulo, fim) {
    if (obra || navegando() || !passos.length) return; obra = { n: 0, tot: passos.length, rotulo, parar: false }; fecharDica(); dicaPresa = false; abrir(false); camadaTxt = ''; const feitos = [], pulei = [], tirados = new Map(), presos = new Set(), pod = rotulo === 'Equipando' ? podAc : new Map(), focoIni = time.find(c => c.id + c.nivel === emFocoAgora()); let erro = '', parei = false;
    try { if (!await abrirMochila()) throw new Error('Não achei o botão da mochila. Abra com a tecla I e tente de novo.'); for (const p of passos) { if (obra.parar) { parei = true; break; } obra.n++; camadaTxt = ''; marcarMochila(); if (p.it && presos.has(chaveIt(p.it))) { if (p.sai) presos.add(chaveIt(p.sai)); continue; } if (rotulo === 'Equipando' && modoDe(p.champ) === 'poder') await focar(p.champ); const ve = async () => rotulo === 'Equipando' && emFocoAgora() === p.champ + nivelDe(p.champ) && await irPara(p.champ); let conf = await ve(); if (!conf && rotulo === 'Equipando' && modoDe(p.champ) === 'poder') { await pausa(600); await focar(p.champ); conf = await ve(); } /* logo depois de trocar o foco, a tela pode demorar */ const p0 = conf ? poderTopo() : null, r = await trocar(p, pulei.length); if (r && r.falta) { if (p.sai) presos.add(chaveIt(p.sai)); continue; } if (r && r.nivel) { pulei.push(`${nomeIt(p.it)} pede nível ${r.nivel}, e ${C[p.champ].n} ainda não tem.`); if (p.sai) presos.add(chaveIt(p.sai)); continue; }
      if (p0 !== null) { // o número do topo é do jogo: no objetivo Poder, se caiu, volta
        await espera1(() => poderTopo() !== p0, 700); const p1 = emFocoAgora() === p.champ + nivelDe(p.champ) ? poderTopo() : null, a = pod.get(p.champ);
        if (p1 !== null && p1 < p0 && modoDe(p.champ) === 'poder' && p.it && p.sai && !p.vazio) { await trocar({ champ: p.champ, it: p.sai, sai: p.it }); const o = G.poder[p.champ] || { n: nivelDe(p.champ), v: {}, d: {} }; G.poder = { ...G.poder, [p.champ]: { ...o, tot: p0, nao: { ...o.nao, [chaveIt(p.it)]: 1 }, j: jeito(p.champ), d: { ...difs(p.champ, o), [chaveIt(p.it)]: [p1 - p0, p.sai.id] } } }; poderV++; salvar('poder'); presos.add(chaveIt(p.sai)); pulei.push(`${nomeIt(p.it)} baixou o Poder de ${C[p.champ].n} de ${S.n0(p0)} para ${S.n0(p1)}. Voltei ${nomeIt(p.sai)}.`); continue; }
        if (p1 !== null) pod.set(p.champ, [a ? a[0] : p0, p1]);
      }
      if (!p.it && p.sai && rotulo === 'Equipando') tirados.set(p.champ, p); else if (p.vazio) tirados.delete(p.champ); feitos.push(p); } } catch (e) { erro = e.message; }
    for (const [q, i] of tirados) try { obra.parar = false; const v = await trocar({ champ: q, it: i.sai, sai: null }); if (v && (v.nivel || v.falta)) throw new Error('não voltou'); feitos.splice(feitos.indexOf(i), 1); } catch (e) { const d = feitos.slice(feitos.indexOf(i) + 1).find(x => x.it && chaveIt(x.it) === chaveIt(i.sai)); erro = erro || (d ? `${nomeIt(i.sai)} saiu de ${C[q].n} e já está com ${C[d.champ].n}. Falta uma peça em ${C[q].n}: clique em Equipar para terminar ou em Desfazer para voltar.` : `Tirei ${nomeIt(i.sai)} de ${C[q].n} e não consegui pôr de volta. Está na mochila.`); }
    if (focoIni && emFocoAgora() !== focoIni.id + nivelDe(focoIni.id)) try { await focar(focoIni.id); } catch (e) { /* o foco fica onde está */ }
    const parou = parei || obra.parar; obra = null; camadaTxt = ''; lerMochila(); const segue = fim(feitos, erro, parou, podTxt(pod), pulei.length); if (pulei.length && (!segue || /baixou o Poder/.test(pulei[0]))) toast(pulei.length === 1 ? 'Pulei um item' : `Pulei ${pulei.length} itens`, pulei[0]);
  }
  // Antes de trocar, olha a árvore de novo. Se ela mudou a build, equipa os itens da build nova.
  // O jogo só escreve "Precisa do nível" para quem ainda não tem. Com o de menor nível aberto aparecem todas as travas,
  // então a leitura feita aqui vale mais que a lembrança: uma peça nova pode ser igual a outra que já serviu.
  async function verNiveis() {
    const c = time.slice().sort((a, b) => a.nivel - b.nivel)[0]; if (!c || time.length < 2 && moch && moch.id === c.id) return;
    if (await irPara(c.id)) { await espera1(() => { lerMochila(); return moch && moch.firme && moch.id === c.id; }, 3500); lerMochila(); }
  }
  async function equipar(id) {
    if (obra || navegando()) return; const ids = (id ? [id] : time.map(c => c.id)).filter(x => !fica(x)), antes = ids.map(x => caminhoDe(x)); let mudou = '';
    obra = { n: 0, tot: ids.length, rotulo: 'Lendo', parar: false }; fecharDica(); dicaPresa = false; abrir(false); camadaTxt = ''; let parou = false;
    try { if (await abrirMochila()) { if (botaoArv()) await lerArvores(ids); if (!obra.parar) await verNiveis(); lerMochila(); if (!obra.parar) await fresco([]); if (!obra.parar) await verGemas(ids); if (!obra.parar) await medirPoder(ids); } } catch (e) { console.error('[Sentinela] leitura antes de equipar', e); } finally { parou = obra.parar; obra = null; camadaTxt = ''; lerMochila(); }
    if (parou) return; mudou = ids.filter((x, i) => caminhoDe(x) !== antes[i]).map(x => `${C[x].n} está em ${C[x].p[caminhoDe(x)].n}`).join(', ');
    planoTime(); if (conferindo) { obra = { n: 0, tot: 1, rotulo: 'Simulando', parar: false }; camadaTxt = ''; await Promise.race([conferindo, new Promise(ok => setTimeout(ok, 8000))]); parou = obra.parar; obra = null; camadaTxt = ''; if (parou) return; }
    equiparJa(id, mudou);
  }
  async function equiparJa(id, mudou, volta = 0, ja = []) {
    if (obra) return; if (!volta) podAc = new Map(); let parou = false; obra = { n: volta + 1, tot: volta + 1, rotulo: 'Comparando', parar: false }; camadaTxt = '';
    try { await fresco(id ? [id] : []); } finally { parou = obra.parar; obra = null; camadaTxt = ''; } if (parou) { if (ja.length) fimEquipar(ja, '', true, podTxt(podAc), 0, mudou, '', ja.length); return; }
    const p = planoTime(); if (!p) return; let l = p.passos;
    if (id) l = ((planoDe(id) || {}).passos || []).filter(x => conta(G.bolsa, x.it));
    const quanto = (id ? [planoDe(id)] : p.quem).filter(q => q && q.trocas.length).map(q => `${C[q.champ].n} ${ganho(q, modoDe(q.champ))}`).join(', ');
    if (!l.length && volta) { fimEquipar(ja, '', false, podTxt(podAc), 1, mudou, ''); return; }
    if (!l.length) { toast('Nada para equipar', id ? 'Ele já está com o melhor da mochila.' : 'O time já está com o melhor da mochila.'); return; }
    rodar(l, 'Equipando', (feitos, erro, parou, pod, pulou) => {
      const todos = [...ja, ...feitos]; if (todos.length) desfazer = todos.slice().reverse().map(x => ({ champ: x.champ, it: x.vazio ? null : x.sai || null, sai: x.it }));
      // Pulou alguma peça: agora já sei por quê. Refaz o plano e continua, sem pedir outro clique.
      const seguir = !erro && !parou && volta < 3, solto = feitos.some(x => x.sai) && time.some(c => modoDe(c.id) === 'poder' && (!id || c.id === id));
      // O que um soltou pode servir a outro: lê o Poder dessas peças antes de refazer o plano.
      if (seguir && solto) { (async () => { let p = false; obra = { n: volta + 1, tot: volta + 1, rotulo: 'Lendo', parar: false }; try { await medirPoder(id ? [id] : time.map(c => c.id)); } catch (e) { console.error('[Sentinela] Poder entre rodadas', e); } finally { p = obra.parar; obra = null; camadaTxt = ''; lerMochila(); } if (p) fimEquipar(todos, '', true, podTxt(podAc), 0, mudou, '', todos.length); else equiparJa(id, mudou, volta + 1, todos); })(); return true; }
      if (pulou && seguir) { equiparJa(id, mudou, volta + 1, todos); return true; }
      fimEquipar(todos, erro, parou, pod, pulou, mudou, volta ? '' : quanto, ja.length + l.length);
    });
  }
  function fimEquipar(feitos, erro, parou, pod, pulou, mudou, quanto, tot) {
    if (erro) toast(feitos.length ? `Parei em ${feitos.length} de ${tot}` : 'Não equipei', erro); else if (!feitos.length && !parou) toast('Nada para equipar', 'O que sobrou na mochila pede um nível que eles ainda não têm, ou baixaria o Poder.');
    else toast(parou ? 'Parado' : 'Pronto', `${plural(feitos.length, 'item equipado', 'itens equipados')}.${!parou && !pulou && quanto && !(pod && modo() === 'poder') ? ` Estimativa: ${quanto}.` : ''}${pod ? ` Poder: ${pod}.` : ''}${mudou ? ` A árvore mudou, então segui a nova: ${mudou}.` : ''} Se não gostar, use Desfazer na mochila.`);
  }
  const voltar = () => { const l = desfazer; if (l) rodar(l, 'Desfazendo', (feitos, erro, parou, _, pulou) => { const resta = l.filter(p => !feitos.includes(p)), para = parou && resta.length; desfazer = (erro || para) && resta.length ? resta : null; toast(erro ? 'Não desfiz tudo' : para ? 'Parado' : resta.length ? 'Desfeito em parte' : 'Desfeito', erro || (para ? 'O que falta ainda está no botão Desfazer.' : resta.length ? `Voltei ${feitos.length} de ${l.length}.${pulou ? '' : ' O resto não estava mais no lugar.'}` : 'Cada item voltou para onde estava.')); }); };
  // A árvore decide a build. Quem eu ainda não vi entra no Ler o time.
  const tenteiArv = new Set(), nosArv = () => [...document.querySelectorAll('.li-tree-node')].filter(b => b.getClientRects().length), botaoArv = () => [...document.querySelectorAll('button[aria-label^="Árvore de talentos"]')].find(b => !b.closest('[role=dialog]') && b.getClientRects().length);
  const semArv = () => botaoArv() ? time.map(c => c.id).filter(id => !G.arv[id] && !tenteiArv.has(id)) : [];
  async function lerArvores(ids) {
    const b = botaoArv(), ini = time.find(c => c.id + c.nivel === emFocoAgora()); if (!b || !ids.length) return; const abri = !nosArv().length;
    try {
      if (abri) { b.click(); if (!await espera1(() => nosArv().length > 40, 2500)) { ids.forEach(id => tenteiArv.add(id)); return; } }
      for (const id of ids) { if (obra) { if (obra.parar) break; if (obra.rotulo === 'Lendo') obra.n = Math.min(obra.tot, ids.indexOf(id) + 1); } tenteiArv.add(id); if (await focar(id)) await espera1(() => { lerArvoreAberta(); return arvAberta && arvAberta.id === id; }, 2500); }
    } finally {
      const n = nosArv()[0], d = n && n.closest('[role=dialog]'), x = abri && d && [...d.querySelectorAll('button')].find(b => /^fechar/i.test(b.getAttribute('aria-label') || '')); if (x) { x.click(); await espera1(() => !nosArv().length, 1500); }
      lerArvoreAberta(); if (ini) await focar(ini.id);
    }
  }
  async function lerTodos(equipa) {
    if (obra || navegando()) return; let parou = false; obra = { n: 0, tot: time.length, rotulo: 'Lendo', parar: false }; fecharDica(); dicaPresa = false; abrir(false); camadaTxt = ''; const ids = time.map(c => c.id); let ultimo = null, leu = 0;
    if (await abrirMochila()) { ultimo = moch.id; for (const id of ids) { if (obra.parar) break; obra.n++; if (await irPara(id)) leu++; } if (!obra.parar) try { await lerArvores(ids); } catch (e) { console.error('[Sentinela] árvores', e); } if (equipa && !obra.parar) await verNiveis(); else if (ultimo) await irPara(ultimo); }
    parou = obra.parar; obra = null; camadaTxt = ''; if (parou) return; if (leu < ids.length) { toast('Não li todos', 'Passe pelos campeões com as setas ‹ › da mochila.'); return; } if (equipa) { lerMochila(); equiparJa(); }
  }
  let confEm = 0; // o segundo clique em Equipar time confirma; os 400 ms evitam o clique duplo sem querer
  function confirmar(alvo) {
    const p = planoTime(); if (!p) return; fecharDica(); dicaPresa = '*';
    const c = h('div', { cl: 'dica larga', role: 'dialog', 'aria-label': 'Trocas do time' }, h('div', { cl: 'lin' }, h('div', { cl: 'tit cresce' }, `Equipar o time para ${OBJ[modo()].q}`), h('button', { cl: 'x', type: 'button', 'aria-label': 'Fechar', onclick: () => { dicaPresa = false; fecharDica(); } }, '×')),
      p.quem.filter(q => q.trocas.length).map(q => h('div', { cl: 'bloco' }, h('div', { cl: 'lin' }, retrato(q.champ), h('b', { cl: 'cresce' }, C[q.champ].n, G.modoDe[q.champ] ? h('span', { cl: 'peq fraco' }, ` · ${OBJ[q.modo].n}`) : null), h('span', { cl: 'peq num' }, ganhos(real(q), q.modo))), q.trocas.map((x, i) => linhaTroca(x, i + 1)))),
      h('p', { cl: 'peq fraco' }, 'Seus conjuntos salvos no banco não mudam, mas um item deles pode mudar de campeão. Dá para desfazer.'), h('div', { cl: 'lin pe' }, bt(`Fazer ${plural(p.passos.length, 'troca', 'trocas')}`, () => equipar(), { cl: 'bt cheio' }), bt('Agora não', () => { dicaPresa = false; fecharDica(); })));
    por(c, alvo);
  }

  // ---------- marcas na mochila ----------
  let camadaTxt = '', dicaPresa = false, zonas = [], dicaDe = null, apertou = false, arrastando = false;
  function por(c, alvo) { c.classList.toggle('presa', !!dicaPresa); camada.append(c); const r = alvo.getBoundingClientRect(), q = c.getBoundingClientRect(); c.style.left = prende(r.left, innerWidth - q.width - 8) + 'px'; c.style.top = (r.bottom + 8 + q.height > innerHeight && r.top > q.height + 8 ? r.top - q.height - 8 : prende(r.bottom + 8, innerHeight - q.height - 4)) + 'px'; dica = c; }
  function abrirDica(id, alvo) { fecharDica(); por(h('div', { cl: 'dica', role: 'tooltip' }, h('div', { cl: 'lin' }, retrato(id), h('div', { cl: 'tit cresce' }, C[id].n), h('span', { cl: 'peq fraco' }, 'Nv ' + nivelDe(id))), trocasDe(id, dicaPresa === id), dicaPresa === id ? null : h('p', { cl: 'peq fraco' }, 'Clique para fixar e equipar.')), alvo); }
  const fecharDica = () => { if (dica) dica.remove(); dica = null; dicaDe = null; };
  // Quem aproveita este item, quanto ganha e por quê.
  function dicaDoItem(it, alvo) {
    fecharDica(); const ids = quemQuer(it), n = copiasDe(it), d = donosDe(it); if (!ids.length) return;
    por(h('div', { cl: 'dica', role: 'tooltip' }, h('div', { cl: 'lin' }, fotoItem(it.id), h('div', { cl: 'tit cresce q-' + I[it.id].c }, nomeIt(it))), h('p', { cl: 'peq fraco' }, 'Serve para:'),
      ids.map(id => { const x = comPoder(trocaCom(planoDe(id), it)); return h('div', { cl: 'mi' }, retrato(id), h('div', { cl: 'cresce' }, h('div', {}, h('b', {}, C[id].n), ids.length > n && d.includes(id) ? h('span', { cl: 'peq verde' }, ' · rende mais aqui') : null), h('div', { cl: 'peq num' }, ganhos(x, modoDe(id))), h('div', { cl: 'peq porque' }, x.por), h('div', { cl: 'peq fraco' }, x.sai ? `No lugar de ${nomeIt(x.sai)}` : 'No espaço vago'))); }),
      ids.length > n ? h('p', { cl: 'peq ouro' }, `Você só tem ${n}. Escolha com quem fica.`) : null), alvo);
  }
  // Perto do item, no canto livre: sem cobrir a dica do jogo, o próprio item nem os Atributos. Se não couber, fica só o essencial.
  function ladoDoJogo(b) {
    if (!dica || dicaDe !== b || !b.isConnected) return; const cx = e => { const r = e && e.getBoundingClientRect(); return r && r.width ? { x: r.left, y: r.top, w: r.width, h: r.height } : null; };
    const j = [...document.querySelectorAll('.it-tip')].find(e => e.getClientRects().length), item = cx(b), tip = cx(j), eq = moch && moch.d.querySelector('.it-eq'), det = moch && moch.d.querySelector('.it-det');
    const tenta = () => { const q = dica.getBoundingClientRect(); return S.lugarDica(q.width, q.height, innerWidth, innerHeight, item, tip, [[cx(atrCamada.firstElementChild), 8], [cx(eq), 1], [cx(det), 1], ...(moch ? moch.slots.map(x => [cx(x.b), 2]) : [])]); };
    dica.classList.remove('curta'); let l = tenta(); if (l.tapa) { dica.classList.add('curta'); l = tenta(); }
    dica.style.left = Math.round(l.x) + 'px'; dica.style.top = Math.round(l.y) + 'px';
  }
  const mostrarCamada = sim => { arrastando = !sim; camada.style.visibility = sim ? '' : 'hidden'; host.toggleAttribute('solta', !sim); };
  // Os retratos não recebem o mouse: quem pega e arrasta é sempre o item do jogo. Aqui só olho por onde o mouse passa.
  function olharMouse(e) {
    if (arrastando) mostrarCamada(true); // durante o arrasto do navegador não há pointermove
    if (!zonas.length || apertou || dicaPresa || obra) return;
    const z = e.composedPath()[0] instanceof Element && !e.composedPath().includes(host) ? zonas.find(z => z.b.isConnected && z.b.contains(e.composedPath()[0])) : null;
    if (z ? dicaDe === z.b : !dicaDe) return; fecharDica(); if (!z) return;
    dicaDoItem(z.it, z.b); if (dica) { dicaDe = z.b; ladoDoJogo(z.b); for (const ms of [60, 200, 500]) setTimeout(() => ladoDoJogo(z.b), ms); }
  }
  // Só volto a receber o mouse depois que o jogo viu onde o item caiu.
  const soltou = () => { apertou = false; setTimeout(() => { if (apertou) return; if (arrastando) mostrarCamada(true); else host.removeAttribute('solta'); }, 0); };
  document.addEventListener('pointermove', e => { if (e.isTrusted && e.pointerType === 'mouse') mouseId = e.pointerId; if (e.pointerType !== 'touch') olharMouse(e); }, { passive: true, capture: true });
  document.addEventListener('pointerdown', e => { if (!e.isTrusted || e.composedPath().includes(host)) return; apertou = true; maoPresa = null; if (e.target instanceof Element && e.target.closest('.it-slot')) host.toggleAttribute('solta', true); if (dicaDe) fecharDica(); }, { passive: true, capture: true });
  document.addEventListener('pointerup', e => { if (!e.isTrusted) return; soltou(); if (e.pointerType === 'touch') olharMouse(e); }, { passive: true, capture: true });
  document.addEventListener('pointercancel', e => { if (!e.isTrusted) return; apertou = false; if (!arrastando) host.removeAttribute('solta'); }, { passive: true, capture: true });
  document.addEventListener('dragstart', e => { if (e.isTrusted) { maoPresa = null; if (dicaDe) fecharDica(); mostrarCamada(false); } }, { passive: true, capture: true });
  for (const ev of ['dragend', 'drop']) document.addEventListener(ev, e => { if (e.isTrusted) soltou(); }, { passive: true, capture: true });
  // A barra se redesenha sozinha (nível novo, item novo). Com o mouse parado num campeão, a dica dele volta; se o mouse já saiu, fecha.
  let passando = '', ratoXY = null; const quemSob = () => { const e = ratoXY && sombra.elementFromPoint(...ratoXY), b = e && e.closest('.quem'); return b ? b.dataset.c : ''; };
  addEventListener('pointermove', e => { ratoXY = [e.clientX, e.clientY]; if (passando && !dicaPresa && quemSob() !== passando) { passando = ''; fecharDica(); } }, { capture: true, passive: true });
  const ouvinte = (id, abre = a => abrirDica(id, a)) => ({ onpointerenter: e => { if (e.pointerType !== 'touch') { passando = id; if (!dicaPresa) abre(e.currentTarget); } }, onpointerleave: e => { if (e.pointerType !== 'touch') { passando = ''; if (!dicaPresa) fecharDica(); } }, onclick: e => { const a = dicaPresa === id; dicaPresa = a ? false : id; if (a) fecharDica(); else abre(e.currentTarget); } });
  // Outra janela do jogo por cima da mochila: aí não desenho nada.
  function mochilaCoberta() { const r = moch.d.getBoundingClientRect(), t = moch.d.querySelector('.qw-title'), q = t && t.getBoundingClientRect(); return [[r.left + 14, r.top + r.height / 2], q ? [q.left + 8, q.top + q.height / 2] : [r.left + 14, r.top + 40], [r.right - 14, r.top + r.height / 2]].some(([x, y]) => { const e = document.elementsFromPoint(x, y).find(e => e !== host); return e && !moch.d.contains(e) && !e.contains(moch.d); }); }
  function limparCamada() { if (camadaTxt) { camadaTxt = ''; camada.textContent = ''; dica = null; dicaPresa = false; } zonas = []; dicaDe = null; }
  function marcarMochila() {
    ladoToasts(); if (!obra) largar();
    if (!moch || !moch.d.isConnected || !moch.d.getClientRects().length || !G.cfg.marcarMochila || aberto || edicao || !time.length || (!obra && mochilaCoberta())) { limparCamada(); return; }
    const dr = moch.d.getBoundingClientRect(), tit = moch.d.querySelector('.qw-title'), meta = moch.d.querySelector('.qw-window-meta'), tr = tit && tit.getBoundingClientRect(), fimT = tit && tit.lastElementChild ? tit.lastElementChild.getBoundingClientRect().right : dr.left + 190;
    const dir = meta ? meta.getBoundingClientRect().left : dr.right - 130, p = planoTime(), larg = time.length * 78 + 262 + (desfazer ? 96 : 0), cabe = dir - fimT > larg + 24, tres = cabe && dir - fimT > larg + 184, pinos = [], alvos = new Map();
    const visivel = (b, r) => { const e = document.elementsFromPoint(r.left + r.width / 2, r.top + r.height - 6).find(e => e !== host); return e && (b.contains(e) || e === b); };
    // cada peça mostra todos que a aproveitam, na ordem do time: igual em qualquer campeão aberto
    if (p && !obra) for (const c of time) { const q = planoDe(c.id); if (q) contam(q).forEach((x, i) => {
      const ig = moch.slots.filter(y => chaveIt(y.it) === chaveIt(x.it)), s = ig.find(y => y.it.f === x.it.f && y.it.min === x.it.min) || ig[0]; if (s) { if (!alvos.has(s.b)) alvos.set(s.b, []); alvos.get(s.b).push([c.id, i + 1]); }
      if (c.id === moch.id && x.sai) { const b = moch.veste.find(b => { const y = lerSlot(b); return y && chaveIt(y) === chaveIt(x.sai); }), r = b && b.getBoundingClientRect(); if (r && r.width && visivel(b, r)) pinos.push(['s', c.id, i + 1, Math.round(r.left), Math.round(r.top), Math.round(r.width), Math.round(r.height)]); }
    }); }
    for (const [b, l] of alvos) {
      const r = b.getBoundingClientRect(); if (!r.width || !visivel(b, r)) continue; const eu = l.findIndex(y => y[0] === moch.id), m = eu > 1 ? [l[0], l[eu]] : l.slice(0, 2), it = moch.slots.find(s => s.b === b).it;
      m.forEach((y, j) => pinos.push(['e', y[0], y[1], Math.round(r.right - 21 - (m.length - 1 - j) * 23), Math.round(r.bottom - 19), it, j && l.length > 2 ? l.length - 2 : 0]));
    }
    zonas = [...alvos.keys()].map(b => ({ b, it: moch.slots.find(s => s.b === b).it }));
    const txt = JSON.stringify([pinos, cabe, tres, G.modoDe, Math.round(fimT), tr && Math.round(tr.top), innerWidth, innerHeight, modo(), !!desfazer, obra && [obra.n, obra.parar], time.map(c => c.id + c.nivel), time.map(c => { const q = planoDe(c.id); return q && q.trocas.map(x => chaveIt(x.it) + (x.sai ? chaveIt(x.sai) : '')); }), p && p.passos.length, p && p.cedo, p && p.faltam, time.map(c => faltaPoder(c.id))]);
    if (txt === camadaTxt) return; const caixa = !obra && dicaPresa === '*' && dica ? dica.scrollTop : -1; camadaTxt = txt; camada.textContent = ''; dica = null; dicaDe = null;
    for (const [t, id, n, x, y, w, a] of pinos) camada.append(t === 'e' ? h('div', { cl: 'pino' + (id === moch.id ? ' eu' : ''), 'aria-hidden': 'true', 'data-c': id, 'data-i': chaveIt(w), st: { left: x + 'px', top: y + 'px' } }, retrato(id), id === moch.id ? h('b', {}, n) : null, a ? h('i', {}, '+' + a) : null) : h('div', { cl: 'tirar', 'aria-hidden': 'true', st: { left: x + 'px', top: y + 'px', width: w + 'px', height: a + 'px' } }, h('b', {}, n)));
    let dentro;
    if (obra) dentro = [h('span', { cl: 'tit', role: 'status' }, `${obra.rotulo} ${obra.n} de ${obra.tot}`), bt(obra.parar ? 'Parando…' : 'Parar', () => { obra.parar = true; }, { disabled: obra.parar })];
    else dentro = [time.map(c => { const q = planoDe(c.id), n = contam(q).length; return h('button', { type: 'button', cl: 'quem', 'data-c': c.id, 'aria-label': `${C[c.id].n}: ${!q ? 'ainda não li os itens' : q.cedo ? 'comparando' : !n && faltaPoder(c.id) ? 'falta conferir o Poder' : n ? plural(n, 'troca', 'trocas') : 'já está com o melhor'}`, ...ouvinte(c.id) }, retrato(c.id), q && q.cedo ? h('span', { cl: 'conta fraco' }, '…') : !q || !n && faltaPoder(c.id) ? h('span', { cl: 'conta fraco' }, '?') : n ? h('span', { cl: 'conta' }, n) : h('span', { cl: 'conta ok' }, '✓')); }),
      tres ? h('div', { cl: 'seg', role: 'group', 'aria-label': 'Objetivo do time' }, M.MODOS.map(k => h('button', { type: 'button', cl: 'bt', title: OBJ[k].d, 'aria-pressed': String(modo() === k), onclick: () => { mudarModo(k); marcarMochila(); } }, OBJ[k].n)))
        : h('button', { type: 'button', cl: 'bt modo', title: 'Trocar o objetivo: farmar, dano ou Poder', onclick: () => { mudarModo(M.MODOS[(M.MODOS.indexOf(modo()) + 1) % 3]); marcarMochila(); } }, OBJ[modo()].n),
      p && p.faltam.length ? [bt('Ler e equipar', () => lerTodos(true), { cl: 'bt cheio', title: 'Vê os itens e a árvore de cada campeão e já faz as trocas. Dá para desfazer.' }), bt('Ler o time', () => lerTodos(), { title: 'Só vê os itens e a árvore. Não troca nada.' })] : p && p.passos.length ? bt(`Equipar time · ${p.passos.length}`, e => { if (dicaPresa === '*' && dica) { if (Date.now() - confEm > 400) equipar(); } else { confEm = Date.now(); confirmar(e.currentTarget); lerJa().catch(x => { lendoJa = false; console.error('[Sentinela] gemas', x); }); } }, { cl: 'bt cheio' }) : p && p.cedo ? h('span', { cl: 'fraco tit' }, 'Comparando…') : time.some(c => faltaPoder(c.id)) ? bt('Conferir Poder', () => equipar(), { cl: 'bt cheio', title: 'Lê no jogo quanto Poder cada peça dá e já equipa as que sobem. Dá para desfazer.' }) : h('span', { cl: 'verde tit' }, 'Time pronto'), desfazer ? bt('Desfazer', voltar) : null];
    const t = h('div', { cl: 'tira' + (cabe ? '' : ' baixo'), role: 'group', 'aria-label': 'Melhores itens da mochila para o time' }, dentro);
    if (cabe) { t.style.left = fimT + 16 + 'px'; t.style.top = (tr ? tr.top + tr.height / 2 - 21 : dr.top + 12) + 'px'; }
    camada.append(t); if (dicaPresa === '*') dicaPresa = false; else if (dicaPresa) { const a = t.querySelector(`[data-c="${dicaPresa}"]`); if (a) abrirDica(dicaPresa, a); else dicaPresa = false; } else if (passando && !obra) { const a = t.querySelector(`[data-c="${passando}"]`); if (a && quemSob() === passando) abrirDica(passando, a); else passando = ''; }
    // Item novo ou nível ganho redesenham tudo: a lista de trocas aberta volta, já com o plano novo.
    if (caixa >= 0) { const b = [...t.querySelectorAll('.bt')].find(b => /^Equipar time/.test(b.textContent)); dicaPresa = false; if (b) { confirmar(b); if (dica) dica.scrollTop = caixa; } }
  }
  // ---------- atributos embaixo do boneco ----------
  // O jogo só mostra os números do campeão em foco e só com a janela Atributos (V) aberta. Ela fica atrás da mochila enquanto a mochila está aberta.
  const atrCamada = h('div'); raiz.insertBefore(atrCamada, toasts);
  let atrTxt = '', abriV = false, tenteiV = false, muda = null, trocou = null, noDet = false, atrEm = 0; const mudaC = new Map(), corpos = new Map();
  const CURTO = { 'Aceleração de habilidade': 'Aceleração', 'Dano de ataque': 'Ataque', 'Poder de habilidade': 'Poder hab.', 'Velocidade de ataque': 'Vel. ataque', 'Chance de crítico': 'Crítico', 'Penetração de armadura': 'Pen. arm.', 'Penetração mágica': 'Pen. mágica', 'Resistência mágica': 'Res. mágica', 'Vampirismo universal': 'Vampirismo', 'Velocidade de movimento': 'Movimento', 'Regeneração de vida': 'Regen. de vida', 'Regeneração de mana': 'Regen. de mana', 'Mana a cada 5 s': 'Mana em 5 s', 'Vida a cada 5 s': 'Vida em 5 s' };
  const PRIMEIRO = { ap: ['Poder de habilidade', 'Aceleração de habilidade', 'Penetração mágica', 'Vida', 'Mana'], ad: ['Dano de ataque', 'Letalidade', 'Penetração de armadura', 'Velocidade de ataque', 'Chance de crítico', 'Dano crítico', 'Aceleração de habilidade', 'Vida', 'Roubo de vida'] };
  document.addEventListener('pointermove', e => { noDet = e.target instanceof Element && !!e.target.closest('.it-det'); }, { passive: true, capture: true });
  const janelaV = () => document.querySelector('.hd-all');
  function cuidarV() {
    const b = document.querySelector('button[aria-label^="Atributos (V"]'), usa = moch && moch.d.isConnected && moch.d.getClientRects().length && G.cfg.atributos;
    if (usa && !tenteiV && !obra && !aberto && b) { tenteiV = true; if (!janelaV()) { abriV = true; b.click(); } }
    else if (!usa) { if (abriV && janelaV() && b) b.click(); abriV = tenteiV = false; trocou = null; corpos.clear(); }
  }
  // O que a peça debaixo do mouse muda, lido da dica do próprio jogo.
  function anotarMuda(it, texto) {
    const id = moch.firme && moch.id; if (!id || !it || !G.veste[id] || !S.simples(texto).includes(S.simples(I[it.id].n))) return; const l = U.lerMuda(texto); if (l) mudaC.set(id + chaveIt(it), { l: l.l, sai: l.sai, c: jeito(id), n: nivelDe(id) });
  }
  const doCorpo = (id, k) => { const x = mudaC.get(id + k); return x && x.c === jeito(id) && x.n === nivelDe(id) ? x : null; };
  function desenharAtr() {
    cuidarV(); const some = () => { if (atrTxt) { atrTxt = ''; atrCamada.textContent = ''; } };
    const id = moch && moch.id, eq = moch && moch.d.querySelector('.it-eq'); if (!id || !eq || !G.cfg.atributos || !moch.d.getClientRects().length || aberto || edicao || mochilaCoberta()) return some();
    const n = nivelDe(id), emF = emFocoAgora() === id + n, li = emF && janelaV() ? U.lerAtributos(janelaV().innerText) : null, j = jeito(id);
    if (li && moch.firme) { const a = G.atr[id], mudou = !a || a.n !== n || a.c !== j; if (mudou || Date.now() - atrEm > 60000) { atrEm = Date.now(); G.atr = { ...G.atr, [id]: { n, c: j, v: li } }; salvar('atr'); } }
    const at = G.atr[id], v = li || (at && at.v) || null, usa = (G.veste[id] || { it: [] }).it;
    // troca feita: compara o corpo de antes com o de agora
    if (moch.firme && G.veste[id]) { const a = corpos.get(id); if (a && a.j !== j) { const so = (x, y) => { const r = y.map(chaveIt); return x.filter(z => { const i = r.indexOf(chaveIt(z)); if (i < 0) return true; r.splice(i, 1); return false; }); }, en = so(usa, a.it), sa = so(a.it, usa), x = en.length === 1 && sa.length < 2 && mudaC.get(id + chaveIt(en[0])); trocou = { id, l: x && x.c === a.j && (sa[0] ? S.simples(I[sa[0].id].n) === S.simples(x.sai) : !x.sai) ? x.l : M.diferenca(I, en, sa, n), d: M.avaliarTroca(I, id, C[id], caminhoDe(id), n, a.it, usa) }; } corpos.set(id, { j, it: usa }); }
    if (trocou && trocou.id !== id) trocou = null;
    const big = moch.d.querySelector('.it-det .it-slot.it-big, .it-slot.it-big'), alvo = sobre && sobre.isConnected && moch.d.contains(sobre) ? sobre : noDet ? big : null, it = alvo && !moch.veste.includes(alvo) ? lerSlot(alvo) : null, m = it && doCorpo(id, chaveIt(it));
    const sai = m && m.sai ? usa.find(x => S.simples(I[x.id].n) === S.simples(m.sai)) : null, mu = m ? { t: nomeIt(it), l: m.l, d: m.sai && !sai ? null : M.avaliarTroca(I, id, C[id], caminhoDe(id), n, usa, [...usa.filter(x => x !== sai), it]) } : trocou ? { t: 'Última troca', l: trocou.l, d: trocou.d } : null;
    const r = eq.getBoundingClientRect(), corpo = (eq.closest('.qw-window-body') || moch.d).getBoundingClientRect(), topo = Math.max(r.bottom, corpo.top) + 8, alt = Math.min(corpo.bottom, innerHeight) - topo - 4; if (alt < 58 || r.width < 200) return some();
    const baixa = alt < 125, cab = 24, rod = baixa ? 0 : 22, max = Math.max(1, Math.floor((alt - cab - rod) / 19)) * 2, dl = Object.fromEntries((mu ? mu.l : []).map(x => [x[0], x[1]])), ti = M.tipo(I, C[id], caminhoDe(id)), pr = PRIMEIRO[ti.ap ? 'ap' : 'ad'], zero = x => /^0(,0+)?[%\/s]*$/.test(x);
    let nomes = [...new Set([...pr, ...Object.keys(v || {}), ...Object.keys(dl)])].filter(k => dl[k] || (v && v[k] !== undefined && !zero(v[k])));
    if (nomes.length > max) nomes = [...nomes.filter(k => dl[k]), ...nomes.filter(k => !dl[k])].slice(0, max);
    const velho = !li && at && (at.c !== j || at.n !== n), se = (G.sessao[id] || {})[(time.find(x => x.id === id) || {}).zona], pc = mu && mu.d !== null && Number.isFinite(mu.d) ? Math.round(mu.d) : null;
    const nota = pc !== null ? ['Dano na caçada', (pc ? comSinal(pc) + '%' : 'igual') + ' (estimado)', pc > 0 ? 'verde' : pc < 0 ? 'ruim' : ''] : !v ? ['Ponha em foco para ver os números', '', ''] : !li ? [velho ? 'Números antigos: mudou item ou nível' : 'Da última vez em foco', '', ''] : se && se.dps ? ['Dano na caçada', S.n0(se.dps) + ' por segundo', ''] : ['Números do jogo, ao vivo', '', ''];
    const foc = !emF && !li && time.some(c => c.id === id), txt = JSON.stringify([id, Math.round(r.left), Math.round(topo), Math.round(r.width), nomes, nomes.map(k => v && v[k]), dl, mu && mu.t, nota, foc, baixa]); if (txt === atrTxt) return; atrTxt = txt; atrCamada.textContent = '';
    atrCamada.append(h('div', { cl: 'atr', role: 'group', 'aria-label': 'Atributos de ' + C[id].n, st: { left: r.left + 'px', top: topo + 'px', width: r.width + 'px' } },
      h('div', { cl: 'atrc' }, h('b', {}, mu ? mu.t : 'Atributos'), foc ? h('button', { type: 'button', onclick: () => focar(id) }, 'Pôr em foco') : baixa ? h('span', { cl: 'atrs ' + nota[2] }, pc !== null ? `Dano ${pc ? comSinal(pc) + '%' : 'igual'} (est.)` : velho ? 'antigos' : li ? 'ao vivo' : '') : null),
      h('div', { cl: 'atrg' + (velho ? ' velho' : '') }, nomes.map(k => h('div', { title: k }, h('span', {}, CURTO[k] || k), v && v[k] !== undefined ? h('b', {}, v[k]) : null, dl[k] ? h('i', { cl: /^[−-]/.test(dl[k]) ? 'ruim' : 'verde' }, dl[k]) : null))),
      baixa ? null : h('div', { cl: 'atrn' }, h('span', {}, nota[0]), nota[1] ? h('b', { cl: nota[2] }, nota[1]) : null)));
  }
  // O que fazer com o que sobrou depois de vestir o time.
  function sobras() {
    const p = planoTime(); if (!p || !p.quem.length) return null; const doT = doTime(), r = { guardar: [], resto: [], presos: 0, trios: U.trios(p.sobra) };
    for (const x of p.sobra) { if (x.t) r.presos++; else if (I[x.id].c === 'l' && doT.has(x.id)) r.guardar.push({ x }); else r.resto.push({ x }); }
    return r;
  }

  function blocoBau() {
    if (!G.bau) return [h('h3', {}, 'Baú'), h('p', { cl: 'fraco' }, 'Abra o Baú no menu do alto uma vez. Dá para abrir caçando, e eu vejo se tem item melhor guardado.')];
    const l = planoBau(); return [h('h3', {}, 'Baú'), h('p', { cl: 'peq fraco' }, `${G.bau.u} de ${G.bau.t}, visto ${quandoFoi(G.bau.em)}.`), l.length ? [h('p', {}, 'Vale buscar no Banco, na Fonte:'), l.map(x => h('div', { cl: 'mi' }, retrato(x.champ), h('div', { cl: 'cresce' }, linhaTroca(x))))] : h('p', { cl: 'verde' }, 'Nada no baú supera o que o time tem.')];
  }

  // ---------- o que falta em cada campeão ----------
  const custoRef = (l, r) => S.refinar(l, r, r + 1).ouro;
  function faltaEm(c) {
    const id = c.id, n = c.nivel, v = G.veste[id], pl = plano(id, n), l = [], ps = (ok, t, d, ir) => l.push({ ok, t, d, ir }), hu = huntDe(id), se = (G.sessao[id] || {})[c.zona];
    ps(c.cacando, c.cacando ? 'Está caçando' : 'Mande caçar', c.cacando ? c.zona : c.estado || 'Abra o mapa (M).');
    const ct = camTrocado(id); if (ct) ps(false, 'Confira o caminho dele', `Está fixado em ${ct.fixo}, mas ele tem ${ct.n} pontos em ${ct.tem}. Os itens seguem ${ct.fixo}.`, 'build');
    if (se && se.min >= 10 && Math.abs(se.n - n) <= 5) { const hora = se.mortes / se.min * 60; ps(hora < 1, hora < 1 ? 'Aguenta a zona' : 'Está morrendo na zona', `${plural(se.mortes, 'morte', 'mortes')} em ${S.tempo(se.min * 60000)} em ${c.zona}.${hora < 1 ? '' : ' Cada morte para a caçada: ponha vida ou volte uma zona.'}`, 'hunts'); }
    if (v) { const nb = v.it.filter(x => M.bota(I, x.id)).length, ni = v.it.length - nb, q = 7 - Math.min(6, ni) - Math.min(1, nb); if (!v.x) ps(!q, q ? `Encha ${plural(q, 'espaço vazio', 'espaços vazios')}` : 'Os 7 espaços estão cheios', q ? [ni < 6 ? `${6 - ni} de item` : '', nb ? '' : 'botas'].filter(Boolean).join(' e ') + '.' : '', 'mochila'); }
    else ps(false, 'Deixe eu ver os itens dele', 'Na mochila (I), passe por ele com as setas ou use Ler o time.', 'mochila');
    if (v && G.bolsa && !fica(id)) { const q = planoDe(id), k = q ? q.trocas.length : 0; ps(!k, k ? `Faça ${plural(k, 'troca', 'trocas')} de item` : 'Usa o melhor da mochila', k ? `${ganho(q, modoDe(id))}. Comece por ${nomeIt(q.trocas[0].it)}.` : '', 'mochila'); }
    const ba = planoBau().filter(x => x.champ === id); if (G.bau && v) ps(!ba.length, ba.length ? 'Busque item no baú' : 'Nada melhor no baú', ba.length ? somaBau(ba) + '.' : '', 'mochila');
    if (!pl.lida) ps(false, 'Deixe eu ver a árvore dele', 'Ponha em foco e aperte K uma vez.');
    else { const s = Math.max(0, foco && foco.id === id ? livres : pl.pts - pl.gasto), p = pl.prox[0], da = p ? Math.min(p.para - p.de, Math.floor(s / p.porNivel)) : 0; ps(!da, da ? `Gaste ${plural(da * p.porNivel, 'ponto', 'pontos')} na árvore` : 'Pontos em dia', da ? `${p.t.n} ${p.de}→${p.de + da}${p.t.f ? `. Se estiver travado, falta a façanha: ${p.t.f}` : '.'}` : p ? `Próximo: ${p.t.n}, no nível ${p.nivel}.` : '', 'build'); }
    const at = hu && !hu.velha && hu.l.length > 1 && hu.l.find(x => x.n === c.zona), pc = at && hu.xp ? Math.round((hu.xp.xp / at.xp - 1) * 100) : null; if (pc !== null) ps(pc < 5, pc < 5 ? 'Está na zona que mais rende XP' : `Mude para ${hu.xp.n}`, pc < 5 ? '' : `${pc}% mais XP, pela estimativa do jogo.`, 'hunts'); else if (c.cacando) ps(false, 'Compare as zonas dele', 'Ponha em foco e abra o mapa (M) uma vez.', 'hunts');
    if (v) {
      const ve = v.it.filter(x => x.f && M.fimDaFaixa(x.f) < n); if (ve.length) ps(false, `Troque ${plural(ve.length, 'item vencido', 'itens vencidos')}`, ve.map(x => `${nomeIt(x)}, da faixa ${x.f}`).join('; ') + '. Passou da faixa, o item perde força.', 'mochila');
      if (n >= 45) { const r = M.refinos(I, id, C[id], pl.i, n, v.it, modoDe(id) === 'fica' ? modo() : modoDe(id), custoRef)[0]; ps(!r, r ? `Refine ${I[r.it.id].n} até +${r.de + 1}` : 'Refino em dia', r ? `É o que mais rende por ouro: ${S.curto(r.o)} em média.` : 'Nenhum refino até +5 compensa agora.', 'forja'); }
      const cam = C[id].p[pl.i], set = [...new Set(daFaixa(cam, n))].filter(x => I[x] && I[x].c === 'l'), os = set.map(x => [x, onde(id, x)]), fal = os.filter(x => x[1].tem < 2), pr = fal.find(x => x[1].tem) || fal[0];
      if (n >= 20 && set.length) ps(!fal.length, fal.length ? `Build ${cam.n}: ${set.length - fal.length} de ${set.length} lendários` : `Build ${cam.n} completa`, pr ? `Próximo: ${I[pr[0]].n}. ${pr[1].t}.` : '', 'build');
    }
    const cb = pl.lida && U.combo(C[id], S.mapa(C[id]).m, pl.tem, S.custoAte); if (cb) ps(false, `Combo ${cb.n}: falta${cb.falta === 1 ? '' : 'm'} ${plural(cb.falta, 'ponto', 'pontos')}`, `${cb.quais.join(' e ')}. O combo é grátis: ${cb.e}`, 'build');
    return { l, salto: pl.prox.find(x => x.pico && x.nivel > n) };
  }
  function telaGuia() {
    if (!time.length) return [h('p', { cl: 'fraco' }, 'Não achei seus campeões na tela.')]; const so = sobras(), geral = [], hp = horasDePocao();
    if (pocoes !== null && (pocoes < G.cfg.pocaoMin || hp !== null && hp < 2)) geral.push(['Compre poção de vida', `Restam ${pocoes}.`]); if (G.lota && G.lota.t && G.lota.u / G.lota.t >= .92) geral.push(['Libere a mochila', `${G.lota.u} de ${G.lota.t}.`]);
    const tr = so ? so.trios.filter(x => x.certo).reduce((s, x) => s + x.vezes, 0) : 0; if (tr) geral.push([`Junte itens iguais: ${plural(tr, 'melhora certa', 'melhoras certas')}`, 'Na Forja, 3 de letra D viram C e 3 de letra C viram B. Veja quais na aba Mochila.']); if (!G.bau) geral.push(['Abra o Baú uma vez', 'Pelo menu do alto, mesmo caçando. Eu vejo se tem item melhor guardado.']);
    const linha = x => h('li', { cl: 'lin' }, h('b', { cl: 'gm', 'aria-hidden': 'true' }, x.ok ? '✓' : '•'), h('div', { cl: 'cresce' }, h('div', {}, x.t), x.d ? h('div', { cl: 'peq fraco' }, x.d) : null), !x.ok && x.ir ? bt('Ver', () => { if (x.ir === 'build') champBuild = x.c; ir(x.ir); }, { 'aria-label': 'Ver: ' + x.t }) : null);
    return [geral.length ? [h('h3', { st: { marginTop: 0 } }, 'Do time'), geral.map(x => h('div', { cl: 'aviso' }, h('div', {}, h('b', {}, x[0]), h('div', { cl: 'peq fraco' }, x[1]))))] : null, time.map(c => {
      const { l, salto } = faltaEm(c), f = l.filter(x => !x.ok), o = l.filter(x => x.ok); for (const x of l) x.c = c.id;
      return h('section', { cl: 'cartao guia' }, h('div', { cl: 'lin' }, retrato(c.id), h('div', { cl: 'cresce' }, h('div', { cl: 'tit' }, C[c.id].n), h('div', { cl: 'peq fraco' }, `Nível ${c.nivel} · ${o.length} de ${l.length} em dia`))), h('div', { cl: 'barra', 'aria-hidden': 'true' }, h('i', { st: { width: o.length / l.length * 100 + '%' } })),
        f.length ? h('ol', { cl: 'lista gl' }, f.map(linha)) : h('p', { cl: 'verde' }, 'Tudo em dia. Deixe farmar.'), o.length ? h('details', {}, h('summary', {}, `Já em dia: ${o.length}`), h('ul', { cl: 'lista' }, o.map(linha))) : null, salto ? h('p', { cl: 'peq fraco' }, `Próximo salto de dano: ${salto.t.n}, no nível ${salto.nivel}.`) : null);
    })];
  }

  // ---------- interface do jogo ----------
  const tela = SENT_TELA.criar(r => S.lerCartao(r, C), host), chat = SENT_CHAT.criar(m => { if (lider && umaVez('chat' + m.mid, 3600e3)) avisar('c:' + m.mid, `${m.quem || 'Alguém'} falou “${m.palavra}”`, m.texto, null, 'chat'); });
  const P = SENT_TELA.PAINEIS; let edicao = null, uiSalva = 0, segura = null;
  const mexe = (k, o) => { G.ui = { ...G.ui, p: { ...G.ui.p, [k]: { ...SENT_TELA.de(G.ui, k), ...o } } }; };
  const mostraPainel = () => tela.aplicar(G.ui, true), guardaUi = () => { clearTimeout(uiSalva); uiSalva = setTimeout(() => salvar('ui'), 250); };
  function tamanho(k, d) { const x = SENT_TELA.de(G.ui, k); mexe(k, { t: Math.max(P[k].min, Math.min(P[k].max, x.t + d)) }); mostraPainel(); guardaUi(); desenharEdicao(); }
  function editar(sim) {
    if (!!edicao === sim) return; if (!sim) { edicao.remove(); edicao = null; segura = null; salvar('ui'); bolha.focus({ preventScroll: true }); return; }
    abrir(false); limparCamada(); marcas.textContent = ''; edicao = h('div', { cl: 'edicao', role: 'dialog', 'aria-label': 'Arrumar a tela' }); raiz.append(edicao); desenharEdicao(); const b = edicao.querySelector('.barraEd .bt'); if (b) b.focus({ preventScroll: true });
  }
  function moverPainel(k, caixa) {
    let i = null;
    caixa.addEventListener('pointerdown', e => { if (e.button || e.target.closest('button')) return; i = { x: e.clientX, y: e.clientY, s: tela.cena(), de: tela.real(k) || [0, 0], m: false }; segura = k; caixa.setPointerCapture(e.pointerId); });
    caixa.addEventListener('pointermove', e => { if (!i) return; const dx = e.clientX - i.x, dy = e.clientY - i.y; if (!i.m && Math.hypot(dx, dy) < 4) return; i.m = true; mexe(k, { [i.s]: [Math.round(i.de[0] + dx), Math.round(i.de[1] + dy)] }); mostraPainel(); lugar(caixa, tela.caixa(k)); });
    const fim = () => { if (!i) return; const r = i.m && tela.real(k); if (r) mexe(k, { [i.s]: r }); i = null; segura = null; guardaUi(); desenharEdicao(); };
    caixa.addEventListener('pointerup', fim); caixa.addEventListener('pointercancel', fim);
    caixa.addEventListener('keydown', e => { const d = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key]; if (!d || e.target !== caixa) return; e.preventDefault(); const s = tela.cena(), r = tela.real(k) || [0, 0], n = e.shiftKey ? 40 : 10; mexe(k, { [s]: [r[0] + d[0] * n, r[1] + d[1] * n] }); mostraPainel(); lugar(caixa, tela.caixa(k)); guardaUi(); });
  }
  const lugar = (e, r) => { if (r) Object.assign(e.style, { left: r.left - 3 + 'px', top: r.top - 3 + 'px', width: r.width + 6 + 'px', height: r.height + 6 + 'px' }); };
  let edTxt = '';
  function desenharEdicao() {
    if (!edicao || segura) return; const s = tela.cena(), cx = Object.keys(P).map(k => [k, SENT_TELA.de(G.ui, k).o ? null : tela.caixa(k)]), txt = JSON.stringify([s, G.ui, innerWidth, innerHeight, cx.map(([k, r]) => r && [r.left, r.top, r.width, r.height].map(Math.round))]);
    if (txt === edTxt && edicao.childElementCount) return; edTxt = txt; const at = sombra.activeElement, foco1 = at && at.dataset && at.dataset.f; edicao.textContent = '';
    for (const [k, r] of cx) {
      if (!r) continue; const x = SENT_TELA.de(G.ui, k), c = h('div', { cl: 'caixa' + (r.height < 70 || r.width < 150 ? ' curta' : '') + (r.left > innerWidth / 2 ? ' dir' : '') + (r.top < 60 ? ' alta' : ''), tabindex: '0', 'data-k': k, 'data-f': k, 'aria-label': `${P[k].n}. Arraste ou use as setas para mover.` }, h('div', { cl: 'ed' }, h('span', { cl: 'tit' }, P[k].n), bt('−', () => tamanho(k, -10), { 'aria-label': 'Diminuir', 'data-f': k + '-' }), h('span', { cl: 'num' }, x.t + '%'), bt('+', () => tamanho(k, 10), { 'aria-label': 'Aumentar', 'data-f': k + '+' }), P[k].esconde ? bt('Esconder', () => { mexe(k, { o: true }); mostraPainel(); guardaUi(); desenharEdicao(); }) : null));
      lugar(c, r); moverPainel(k, c); edicao.append(c);
    }
    const ocultos = Object.keys(P).filter(k => SENT_TELA.de(G.ui, k).o);
    edicao.append(h('div', { cl: 'barraEd' }, h('div', {}, h('div', { cl: 'tit' }, 'Arraste os quadros para onde quiser'), h('div', { cl: 'peq fraco' }, s === 'c' ? 'Você está arrumando a tela da caçada. A da Fonte é guardada à parte.' : 'Você está arrumando a tela da Fonte. A da caçada é guardada à parte.')), h('div', { cl: 'lin quebra' }, bt('Pronto', () => editar(false), { cl: 'bt cheio', 'data-f': 'ok' }), ocultos.map(k => bt('Mostrar ' + P[k].n.toLowerCase(), () => { mexe(k, { o: false }); mostraPainel(); guardaUi(); desenharEdicao(); })), bt('Voltar ao normal', () => { G.ui = SENT_TELA.padrao(); mostraPainel(); guardaUi(); desenharEdicao(); }, { 'data-f': 'zero' }))));
    if (foco1) { const e = edicao.querySelector(`[data-f="${foco1}"]`); if (e) e.focus({ preventScroll: true }); }
  }

  // ---------- drops ----------
  const quandoFoi = t => { const m = Math.floor((Date.now() - t) / 60000); return m < 1 ? 'agora' : m < 60 ? `há ${m} min` : m < 1440 ? `há ${Math.floor(m / 60)} h` : `há ${plural(Math.floor(m / 1440), 'dia', 'dias')}`; };
  // O que fazer com o item que caiu, contando o que o time usa e o que já está na mochila.
  async function veredito(d) {
    const it = { id: d.id, l: d.l, r: 0, min: 0, f: 0 }, g = grupoDe(time.map(c => c.id)), nomes = l => l.slice(0, 3).join(', ') + (l.length > 3 ? ` e mais ${l.length - 3}` : '');
    if (g.length) for (const m of ['', ...M.MODOS]) { // primeiro o objetivo de cada um; depois, se serviria para outro
      const x = (await arruma(pedido(m ? g.map(y => ({ ...y, modo: m })) : g, [...(G.bolsa || []), it], modo()))).passos.find(x => x.it && chaveIt(x.it) === chaveIt(it));
      if (x) return { t: 'ponha', champ: x.champ, x, m: m || modoDe(x.champ), tit: `Ponha em ${C[x.champ].n}`, txt: `${x.sai ? `No lugar de ${nomeIt(x.sai)}` : 'No espaço vago'}. ${ganho(x, m || modoDe(x.champ))}.`, g: ganho(x, m || modoDe(x.champ)) };
    }
    if (d.id === 'multitool') return { t: 'guarde', tit: 'Guarde', txt: 'Na Fonte, ela vira um de cinco lendários à sua escolha. Compare antes de confirmar.' };
    const vira = M.VIRA[d.id], usa = c => C[c].p.some(p => usaItem(p, d.id) || vira && usaItem(p, vira)), meus = time.filter(c => usa(c.id)).map(c => C[c.id].n), outros = Object.keys(C).filter(c => usa(c) && !time.some(x => x.id === c)).map(c => C[c].n);
    if (meus.length) return { t: 'guarde', tit: 'Guarde', txt: `${vira ? `Vira ${I[vira].n}, da build` : 'Faz parte da build'} de ${nomes(meus)}. Agora ainda não supera o que você tem.` };
    if (outros.length) return { t: 'sobra', tit: 'Seu time não usa', txt: `${vira ? `Vira ${I[vira].n}. ` : ''}Serve para ${nomes(outros)}. Dá para anunciar no Mercado.` };
    return { t: 'sobra', tit: 'Seu time não usa', txt: 'Veja o preço no Mercado antes de vender na loja.' };
  }
  const fila = []; let festaEl = null, festaFim = 0;
  const ladoToasts = () => { toasts.classList.toggle('lado', aberto || !!moch || !!festaEl || janelaAberta()); if (festaEl && !festaEl.classList.contains('mini') && janelaAberta()) { festaEl.classList.add('mini'); const r = festaEl.querySelector('.raios'); if (r) r.remove(); } if (festaEl) festaEl.classList.toggle('naMoch', !!moch); };
  function fecharFesta() { clearTimeout(festaFim); if (festaEl) festaEl.remove(); festaEl = null; ladoToasts(); setTimeout(() => proximaFesta(), 250); }
  const janelaAberta = () => [...document.querySelectorAll('[role=dialog]')].some(d => d.getClientRects().length);
  // Raios e faíscas em pixel atrás do item: estouram na chegada e depois só respiram.
  const COR_RAIO = { l: ['#fff1bd', '#ffc24a', '#c47a22'], e: ['#f0dcff', '#b67bff', '#6f3fb5'], s: ['#ffe2d2', '#ff8456', '#c23b2c'] };
  function raios(cor) {
    const N = 112, cv = h('canvas', { cl: 'raios', width: N, height: N, 'aria-hidden': 'true' }), g = cv.getContext('2d'), quieto = matchMedia('(prefers-reduced-motion:reduce)').matches, t0 = performance.now();
    const fa = Array.from({ length: 26 }, () => { const a = -Math.PI * Math.random(), v = 26 + Math.random() * 46; return { x: Math.cos(a) * v, y: Math.sin(a) * v - 12, vida: .7 + Math.random() * .9, t: Math.random() < .3 ? 2 : 1, c: cor[Math.random() < .5 ? 0 : 1] }; });
    const pinta = () => {
      const t = quieto ? 9 : (performance.now() - t0) / 1000, R = t < .28 ? 14 + t * 140 : 32 + 21 * Math.exp(-(t - .28) * 2.2) + Math.sin(t * 2), gira = t * .22; g.clearRect(0, 0, N, N);
      for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
        const dx = x - N / 2 + .5, dy = y - N / 2 + .5, d = Math.hypot(dx, dy); if (d > R) continue;
        const w = Math.cos((Math.atan2(dy, dx) + gira) * 12), alcance = w > .35 ? 1 : w > -.1 ? .72 : 0, k = d / (R * alcance || 1); if (k > 1) continue;
        g.globalAlpha = k < .5 ? .95 : k < .72 ? .7 : k < .88 ? .42 : .2; g.fillStyle = cor[k < .5 ? 0 : k < .78 ? 1 : 2]; g.fillRect(x, y, 1, 1);
      }
      if (!quieto) for (const f of fa) { if (t > f.vida) continue; g.globalAlpha = t > f.vida * .75 ? .5 : 1; g.fillStyle = f.c; g.fillRect(Math.round(N / 2 + f.x * t), Math.round(N / 2 + f.y * t + 34 * t * t), f.t, f.t); }
      g.globalAlpha = 1;
    };
    pinta(); if (!quieto) { const i = setInterval(() => { if (!cv.isConnected && performance.now() - t0 > 500) return clearInterval(i); pinta(); }, 70); }
    return cv;
  }
  let festaVem = false; // comparando o item com o time antes de mostrar
  async function proximaFesta() {
    if (festaEl || festaVem || !fila.length || document.hidden || edicao) return;
    const varios = fila.length > 2, l = varios ? fila.splice(0) : [fila.shift()], d = l[0], x = I[d.id]; let v = null; if (!varios) { festaVem = true; try { v = await veredito(d); } catch (e) { console.error('[Sentinela] drop', e); } finally { festaVem = false; } if (!v || !vivo) return; }
    const pequena = G.cfg.festa === 'pequena' || aberto || janelaAberta() || innerHeight < 420;
    const fechar = h('button', { cl: 'x', type: 'button', 'aria-label': 'Fechar', onclick: fecharFesta }, '×'), rar = 'r-' + (/^S/.test(d.l) && !varios ? 's' : x.c);
    const vaga = y => h('div', { cl: 'vaga m-' + I[y.id].c, title: `${I[y.id].n} ${y.l}` }, h('img', { src: '/items/' + y.id + '.png', alt: '' }), h('b', { cl: 'lt lt-' + y.l[0] }, y.l));
    const ver = bt('Ver drops', () => { fecharFesta(); abrir(true, 'drops'); });
    const palco = y => [pequena ? null : raios(COR_RAIO[varios ? 'l' : rar.slice(2)] || COR_RAIO.l), h('div', { cl: 'palco' }, vaga(y))];
    if (varios) {
      const nota = y => S.LETRAS.indexOf(y.l) + (I[y.id].c === 'l' ? 100 : 0), melhor = l.reduce((m, y) => nota(y) > nota(m) ? y : m), resto = l.filter(y => y !== melhor);
      festaEl = h('div', { cl: 'festa varios r-l' + (pequena ? ' mini' : '') }, palco(melhor), fechar, h('div', { cl: 'dados' }, h('div', { cl: 'nome' }, `Caíram ${l.length} itens`), h('div', { cl: 'origem' }, l.some(y => y.fora) ? 'Enquanto você estava fora.' : 'Um atrás do outro.'), h('div', { cl: 'grade' }, resto.slice(0, 12).map(vaga)), h('div', { cl: 'acoes' }, ver)));
    } else {
      const [, pct, onde] = /^([+-][\d.,]+%) (.+)$/.exec(v.g || '') || [];
      festaEl = h('div', { cl: 'festa ' + rar + (pequena ? ' mini' : '') }, palco(d), fechar, h('div', { cl: 'dados' },
        h('div', { cl: 'nome' }, x.n), h('div', { cl: 'origem' }, `Qualidade ${d.l}` + (d.c && C[d.c] ? `, achado por ${C[d.c].n}` : '') + (d.z ? ` em ${d.z}` : '')),
        h('div', { cl: 'conselho v-' + v.t }, v.champ ? retrato(v.champ) : null, h('div', { cl: 'cresce' }, h('b', {}, v.tit), h('div', { cl: 'peq' }, pct ? v.txt.replace(` ${v.g}.`, '') : v.txt)), pct ? h('div', { cl: 'ganhou' }, h('b', {}, pct), h('span', {}, onde)) : null),
        h('div', { cl: 'acoes' }, v.t === 'ponha' && !d.teste ? bt(`Equipar em ${C[v.champ].n}`, async () => { if (obra || navegando()) return; fecharFesta(); if (v.m !== modoDe(v.champ)) { G.modoDe = { ...G.modoDe, [v.champ]: v.m }; salvar('modoDe'); } obra = { n: 0, tot: 1, rotulo: 'Abrindo', parar: false }; let ab = false; try { ab = await abrirMochila(); if (ab) { await pausa(500); lerMochila(); } } finally { obra = null; } if (ab) equipar(v.champ); else toast('Não achei a mochila', 'Abra com a tecla I e tente de novo.'); }, { cl: 'bt cheio' }) : null, ver)));
    }
    festaEl.setAttribute('role', 'status'); raiz.append(festaEl); ladoToasts(); if (G.cfg.festaSom && !varios) tocar(x.c === 'l');
    const ms = varios ? 15000 : pequena ? 8000 : 11000, armar = () => { clearTimeout(festaFim); festaFim = setTimeout(fecharFesta, ms); }; armar(); festaEl.addEventListener('pointermove', armar); // mexer o mouse em cima dá mais tempo; mouse parado não segura o aviso
  }
  document.addEventListener('visibilitychange', () => setTimeout(proximaFesta, 600));
  function tocar(lendario) {
    try { const a = new AudioContext(), v = a.createGain(); v.connect(a.destination); v.gain.value = .05; (lendario ? [523, 659, 784, 1047] : [659, 784]).forEach((f, i) => { const o = a.createOscillator(); o.type = 'square'; o.frequency.value = f; o.connect(v); o.start(a.currentTime + i * .11); o.stop(a.currentTime + i * .11 + .1); }); setTimeout(() => a.close(), 1200); } catch (e) { /* o navegador só libera som depois do primeiro clique */ }
  }
  const querFesta = d => G.cfg.festa !== 'nao' && (I[d.id].c === 'l' || G.cfg.festaEpico) && S.LETRAS.indexOf(d.l) >= S.LETRAS.indexOf(G.cfg.festaMin);
  async function caiu(d) {
    if (SENT_DROPS.repetido(G.drops, d)) return; G.drops = [d, ...G.drops].slice(0, 400); if (lider) salvar('drops'); if (!querFesta(d)) return;
    // fora da tela, o Windows avisa; a festa espera a pessoa voltar
    if (document.hidden && lider && G.cfg.avisoWindows && ok()) { const v = await veredito(d); try { await chrome.runtime.sendMessage({ t: 'notificar', id: 'd:' + d.em, titulo: `${I[d.id].n} ${d.l}${d.c && C[d.c] ? ' · ' + C[d.c].n : ''}`, texto: `${v.tit}. ${v.txt}`, item: d.id, ir: 'drops', windows: true, foto: await fotoGrande(d.id), som: G.cfg.som }); } catch (e) { /* a festa ainda aparece na volta */ } }
    fila.push(document.hidden ? { ...d, fora: 1 } : d); proximaFesta();
  }
  // O jogo cria o cartão e tira 12 s depois. O observador vê mesmo com a aba escondida.
  const vistos = new WeakSet(); let olhando = null;
  const olheiro = new MutationObserver(() => lerCartoes());
  function lerCartoes() {
    for (const e of document.querySelectorAll('.drop-notices .dn-card')) {
      if (vistos.has(e)) continue; const d = SENT_DROPS.lerCartao(e, I, PORNOME, S.simples); if (!d) continue; vistos.add(e); if (I[d.id].c !== 'l' && I[d.id].c !== 'e') continue;
      const c = time.find(x => x.id === d.c); caiu({ ...d, em: Date.now(), z: c ? c.zona : '' });
    }
  }
  function vigiarDrops() { const a = document.querySelector('.drop-notices'); if (a !== olhando) { olheiro.disconnect(); olhando = a; if (a) olheiro.observe(a, { childList: true, subtree: true }); } lerCartoes(); }

  // ---------- faxina no Lojista ----------
  // Diz o que dá para vender sem medo. Lendário, trancado, refinado, letra A ou mais e o que o time usa ficam sempre de fora.
  let faxTxt = '', fax = null;
  const faxCamada = h('div'); raiz.insertBefore(faxCamada, toasts);
  const lojista = () => [...document.querySelectorAll('[role=dialog][aria-label="Lojista"]')].find(d => d.getClientRects().length);
  // Peças que algum objetivo ainda pode pedir. null = a conta ainda não chegou, e aí não digo o que vender.
  function reservados(k) {
    const g = grupoDe(time.map(c => c.id)), n = new Map(); if (!g.length || !G.bolsa) return n;
    const l = M.MODOS.map(m => emConta('guarda ' + m, k, () => pedido(g.map(y => ({ ...y, modo: m })), G.bolsa, m, 1), r => { const c = {}; for (const x of r.passos) if (x.it) c[chaveIt(x.it)] = (c[chaveIt(x.it)] || 0) + 1; return { k: geracao + k, c }; }));
    if (l.some(x => !x || x.k !== geracao + k)) return null; for (const { c } of l) for (const i in c) n.set(i, Math.max(c[i], n.get(i) || 0)); return n;
  }
  let resFeito = null;
  function faxina(itens) {
    const k = JSON.stringify([bolsaTxt, G.veste, G.caminho, semArv(), time.map(c => [c.id, c.nivel, G.arv[c.id]])]); if (!resFeito || resFeito.k !== k) { const n = reservados(k); if (!n) return itens.map(() => 'fica'); resFeito = { k, n, b: doTime() }; }
    return M.limpeza(I, itens, resFeito.n, resFeito.b);
  }
  function marcarLoja() {
    const d = lojista(), some = () => { if (faxTxt) { faxTxt = ''; faxCamada.textContent = ''; } fax = null; }; if (!d || !G.cfg.faxina || aberto || edicao || !time.length) return some();
    const sl = [...d.querySelectorAll('.it-slot')].filter(cheio).map(b => ({ b, it: lerSlot(b) })); if (!sl.length) return some();
    const dr = d.getBoundingClientRect(), topoE = document.elementsFromPoint(dr.left + dr.width / 2, dr.top + 24).find(e => e !== host); if (topoE && !d.contains(topoE) && !topoE.contains(d)) return some(); // outra janela por cima
    const conhe = sl.filter(x => x.it), v = faxina(conhe.map(x => x.it)); conhe.forEach((x, i) => { x.v = v[i]; }); fax = { d, sl: conhe };
    const falta = time.some(c => !G.veste[c.id]) || semArv().length > 0 || !G.bolsa; if (falta) conhe.forEach(x => { x.v = ''; }); const vender = conhe.filter(x => x.v === 'vender'), ver = conhe.filter(x => x.v === 'ver'), pinos = [];
    for (const x of [...vender, ...ver]) { const r = x.b.getBoundingClientRect(), e = r.width && document.elementsFromPoint(r.left + r.width / 2, r.top + r.height - 5).find(e => e !== host); if (e && (x.b === e || x.b.contains(e))) pinos.push([x.v, Math.round(r.left), Math.round(r.top), Math.round(r.width), Math.round(r.height)]); }
    const tit = d.querySelector('.qw-title') || d, fimT = tit === d ? dr.left + 150 : (() => { const g = document.createRange(); g.selectNodeContents(tit); return g.getBoundingClientRect().right; })(), cabe = dr.width > 900;
    const t = JSON.stringify([pinos, vender.length, ver.length, falta, Math.round(fimT), Math.round(dr.top), cabe]); if (t === faxTxt) return; faxTxt = t; faxCamada.textContent = '';
    for (const [q, x, y, w, a] of pinos) faxCamada.append(h('div', { cl: 'loja ' + q, 'aria-hidden': 'true', st: { left: x + 'px', top: y + 'px', width: w + 'px', height: a + 'px' } }, h('b', {}, q === 'vender' ? '$' : '?')));
    const tr = tit.getBoundingClientRect(), f = h('div', { cl: 'tira loj' + (cabe ? '' : ' baixo'), role: 'group', 'aria-label': 'Faxina da mochila' }, falta ? h('span', { cl: 'peq recado' }, 'Abra a mochila (I) e aperte Ler o time para eu saber o que guardar') : [h('span', { cl: 'legenda' }, h('b', { cl: 'ch vender' }, '$'), `${vender.length} para vender`), ver.length ? h('span', { cl: 'legenda' }, h('b', { cl: 'ch ver' }, '?'), `${ver.length} para ver o preço`) : null]);
    if (cabe) { f.style.left = fimT + 18 + 'px'; f.style.top = (tit === d ? dr.top + 12 : tr.top + tr.height / 2 - 21) + 'px'; } faxCamada.append(f);
  }


  // ---------- avisos ----------
  function toast(titulo, texto, item, ir) {
    ladoToasts();
    const e = h('div', { cl: 'toast' }, item ? fotoItem(item) : null, h('div', { cl: 'cresce' }, h('div', { cl: 'tit' }, titulo), h('div', { cl: 'peq' }, texto)), ir ? bt('Ver', () => { e.remove(); abrir(true, ir); }) : null, h('button', { cl: 'x', type: 'button', 'aria-label': 'Fechar aviso', onclick: () => e.remove() }, '×'));
    toasts.append(e); while (toasts.children.length > 2) toasts.firstChild.remove(); const some = () => setTimeout(() => e.remove(), 12000);
    // Com o jogo escondido, o aviso espera a pessoa voltar.
    if (document.hidden) document.addEventListener('visibilitychange', some, { once: true }); else some();
  }
  // A foto sai da própria página (mesma imagem que o jogo já carregou), ampliada sem borrar.
  async function fotoGrande(item) {
    try {
      const i = new Image(); i.src = '/items/' + item + '.png'; await i.decode();
      const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d');
      x.fillStyle = '#14203a'; x.fillRect(0, 0, 128, 128); x.imageSmoothingEnabled = false; x.drawImage(i, 8, 8, 112, 112);
      return c.toDataURL('image/png');
    } catch (e) { return ''; }
  }
  // Com o jogo na tela, o aviso aparece só nele; fora dela, só no Windows. O sw.js decide.
  async function avisar(id, titulo, texto, item, ir, sistema) {
    if (!ok()) return { ok: false, erro: 'A extensão foi recarregada. Aperte F5 no jogo.' };
    let r;
    try { r = await chrome.runtime.sendMessage({ t: 'notificar', id, titulo, texto, item, ir, sistema, windows: G.cfg.avisoWindows, foto: item ? await fotoGrande(item) : '', som: G.cfg.som }); } catch (e) { r = { ok: false, erro: String(e.message || e) }; }
    if (!r || !r.ok || r.mostrar) toast(titulo, texto, item, ir); // se o Windows falhar, o aviso não se perde
    return r;
  }
  function umaVez(k, ms) { const a = Date.now(); if (jaAvisei[k] && a - jaAvisei[k] < ms) return false; jaAvisei[k] = a; return true; }
  function avisosDoTime(ant) {
    if (!lider) return;
    if (G.cfg.avisoCaca) for (const c of time) {
      const a = ant.find(x => x.id === c.id);
      if (a && a.cacando && !c.cacando) c.parou = Date.now(); else if (a && a.parou && !c.cacando) c.parou = a.parou;
      if (c.parou && Date.now() - c.parou > 45000 && umaVez('parou' + c.id, 1800e3)) avisar('a:parou:' + c.id, C[c.id].n + ' parou de caçar', c.estado || 'Dê uma olhada no time.', null, 'agora');
    }
    if (G.cfg.avisoPocao && pocoes !== null && pocoes < G.cfg.pocaoMin && time.some(c => c.cacando) && umaVez('pocao', 3600e3)) avisar('a:pocao', 'Poções de vida acabando', `Restam ${pocoes}.`, null, 'agora');
    if (G.cfg.avisoPontos && foco && livres > 0 && !arvAberta) {
      const p = plano(foco.id, foco.nivel).prox[0];
      if (!aberto && p && livres >= p.porNivel && umaVez('pt' + foco.id + (document.hasFocus() ? livres : ''), 3600e3)) avisar('a:pontos', `${livres} ${livres === 1 ? 'ponto livre' : 'pontos livres'}`, `${C[foco.id].n}: ${p.t.n} ${p.de}→${Math.min(p.para, p.de + Math.floor(livres / p.porNivel))}. Tecla K.`, null, 'agora');
    }
  }

  const doTime = () => { const s = new Set(); for (const c of time) { const p = plano(c.id, c.nivel); const cam = C[c.id].p[p.i]; [...cam.s, ...daFaixa(cam, c.nivel), ...daFaixa(cam, c.nivel + 50)].forEach(x => s.add(x)); } return s; };

  // ---------- telas ----------
  // Com ponto sobrando mas sem dar para um nível inteiro, o certo é guardar.
  function dizPasso(id, p, soltos, nivel) {
    const da = Math.min(p.para - p.de, Math.floor(soltos / p.porNivel)), onde = p.caminho < 0 ? 'na raiz' : `em ${C[id].p[p.caminho].n}`; if (da) return `Agora: ${p.t.n} ${p.de}→${p.de + da}, ${onde}`;
    const falta = p.porNivel - soltos; return `${soltos ? 'Guarde para' : 'Próximo:'} ${p.t.n} ${p.de}→${p.de + 1}, ${onde}: falta${falta === 1 ? '' : 'm'} ${falta} (nível ${S.nivelDosPontos(S.pontosNoNivel(nivel) + falta)})`;
  }
  const nivelTxt = p => foco && p.total <= S.pontosNoNivel(foco.nivel) ? 'dá para fechar já' : `fecha no nível ${p.nivel}`;
  function cartaoPasso(id, pl, soltos) {
    const p = pl.prox[0]; if (!p) return h('div', { cl: 'passo' }, h('div', { cl: 'tit' }, 'Árvore completa'), h('p', { cl: 'fraco' }, 'Não há mais passo neste plano com os 500 pontos.'));
    const da = Math.min(p.para - p.de, Math.floor(soltos / p.porNivel)), livre = pl.prox.find(x => !x.t.f);
    return h('div', { cl: 'passo' }, h('div', { cl: 'lin' }, icone(id, p.t.g), h('div', { cl: 'cresce' }, h('div', { cl: 'tit' }, `${p.t.n} ${p.de}→${p.para}`), h('div', { cl: 'peq fraco' }, `${p.t.k} · ${p.caminho < 0 ? 'Raiz' : pl.ch.p[p.caminho].n} · ${S.n0(p.porNivel)} ${p.porNivel === 1 ? 'ponto' : 'pontos'} por nível`)), h('span', { cl: 'verde peq' }, soltos ? (da ? `ponha ${da} agora` : `faltam ${S.n0(p.porNivel - soltos)}`) : nivelTxt(p))),
      h('p', { st: { marginTop: '10px' } }, p.t.e),
      p.t.f ? h('p', { cl: 'peq ouro', st: { marginTop: '8px' } }, `Façanha: ${p.t.f}` + (livre && livre !== p ? ` Se ainda não fechou, siga com ${livre.t.n}.` : '')) : null);
  }
  const porque = (pl) => ({ fixo: 'Caminho que você escolheu.', itens: 'Pelos itens que ele já usa.', investido: 'É onde você já tem mais pontos. Trocar exige Redistribuir.', melhor: 'Foi o que rendeu mais na simulação de caçada.', cedo: 'Bom para começar. O que mais rende na simulação pede itens de Vida ou Armadura que você ainda não deve ter.' })[pl.por];
  const avisosAgora = () => {
    const a = []; for (const c of time) { const x = camTrocado(c.id); if (x) a.push([`${C[c.id].n}: build fixada em ${x.fixo}`, `Ele tem ${x.n} pontos em ${x.tem}. Se não foi de propósito, abra Build e use Voltar ao automático.`]); }
    for (const c of time) {
      const ideal = S.zonaIdeal(c.nivel), z = S.ZONAS.find(x => x.n === c.zona), n = C[c.id].n;
      const hu = huntDe(c.id), abriu = hu && hu.prox && hu.prox.abre <= c.nivel, at = hu && !abriu && !hu.longe && hu.l.length > 1 && hu.l.find(x => x.n === c.zona), pc = at && hu.xp ? Math.round((hu.xp.xp / at.xp - 1) * 100) : 0;
      if (at) { if (pc >= 5) a.push([`${n}: ${hu.xp.n} rende ${pc}% mais XP`, hu.velha ? `${hu.velha} Abra o mapa (M) com ele em foco para confirmar.` : 'Pela estimativa do mapa do jogo. Veja na aba Hunts.']); }
      else if (abriu) a.push([`${n}: abriu ${hu.prox.n}`, 'Abra o mapa (M) com ele em foco para eu comparar as zonas.']);
      else if (z && ideal.de > z.de && S.parteXp(c.nivel, z) < 100) a.push([`${n}: passou do nível de ${z.n}`, `No nível ${c.nivel} ele recebe ${S.parteXp(c.nivel, z)}% do XP e do ouro de lá. Abra o mapa (M) com ele em foco para eu comparar as zonas.`]);
      if (!at && z && c.nivel < z.de - 2) a.push([`${n}: zona acima do nível`, `${z.n} começa no ${z.de}. Compare o XP por hora com ${ideal.n}.`]);
      if (!c.cacando) a.push([`${n} não está caçando`, c.estado || 'Mande para uma zona pelo mapa (M).']);
    }
    const sem = time.filter(c => !G.arv[c.id]).map(c => C[c.id].n);
    if (sem.length) a.push([`Abra a árvore de ${sem.join(', ')} uma vez`, 'Ponha o campeão em foco e aperte K. A Sentinela lê os pontos que você já gastou.']);
    const hp = horasDePocao(); if (pocoes === 0) a.push(['Sem poção de vida', 'Compre no Lojista, na Fonte. O campeão pode morrer e parar.']); else if (pocoes !== null && (pocoes < G.cfg.pocaoMin || hp !== null && hp < 2)) a.push(['Poções de vida acabando', `Restam ${pocoes}` + (hp !== null ? `, para cerca de ${S.tempo(hp * 3600e3)}.` : '.')]);
    const lo = G.lota; if (lo && lo.t && lo.u / lo.t >= .92) { const n = G.bolsa && !semArv().length && !time.some(c => !G.veste[c.id]) ? faxina(G.bolsa).filter(x => x === 'vender').length : 0; a.push([lo.u >= lo.t ? 'Mochila cheia' : 'Mochila quase cheia', `${lo.u} de ${lo.t} na última vez que você abriu.` + (n ? ` ${plural(n, 'item fraco pode', 'itens fracos podem')} ser vendido${n === 1 ? '' : 's'}: abra o Lojista, aba Vender, que eu mostro quais.` : '')]); }
    const pt = planoTime(); if (pt && pt.passos.length) a.push([`${plural(pt.passos.length, 'troca de item melhora', 'trocas de item melhoram')} o time`, 'Veja na aba Mochila, com o botão de equipar.']);
    return a;
  };
  const demoFesta = () => { const l = Object.keys(I).filter(k => I[k].c === 'l'); abrir(false); fila.push({ id: l[Math.floor(Math.random() * l.length)], l: 'A', c: foco ? foco.id : '', em: Date.now(), teste: 1 }); proximaFesta(); };
  const DIARIO = [['voto', 'Votar no TopIdle', '+25% de XP por 4 h'], ['premio', 'Prêmio diário', 'Diário (J), aba Hoje'], ['missoes', 'Missões diárias', '10 pontos cada; 100 na semana dão Moeda Hextech'], ['desafios', 'Desafios', 'viram à meia-noite']];
  const trocarModo = k => { mudarModo(k); pintar(); };
  const pctXp = v => `${v > 0 ? '+' : v < 0 ? '−' : ''}${Math.abs(v).toLocaleString('pt-BR', { maximumFractionDigits: 0 })}%`;
  function comparacao(a, b) {
    const r = U.comparar(a, b), dado = (t, v) => v === null ? null : h('span', { cl: Math.abs(v) < 5 ? 'fraco' : v > 0 ? 'verde' : 'ruim' }, `${t} ${pctXp(v)} `);
    const morte = v => v.toLocaleString('pt-BR', { maximumFractionDigits: 1 });
    return h('div', { cl: 'peq fixa' }, h('div', { cl: 'ouro num' }, `Fixada: ${S.curto(a.xp)} XP/h${a.ab ? `, ${S.n0(a.ab)} abates/h` : ''}, no nível ${a.n}`), r.espera ? h('div', { cl: 'fraco' }, r.espera) : [
      h('div', { cl: 'num' }, 'Agora: ', dado('abates/h', r.ab), dado('XP/h', r.xp), `mortes/h ${morte(r.mo[0])} → ${morte(r.mo[1])}`),
      r.sai ? h('div', {}, r.sai.length || r.entra.length ? `Mudou: ${r.sai.join(', ') || 'espaço vago'} → ${r.entra.join(', ') || 'espaço vago'}` : 'Os itens são os mesmos.') : null,
      h('div', { cl: 'fraco' }, `O XP/h pula quando aparece chefe. Confie mais nos abates.${r.curta ? ' Com 30 minutos ou mais em cada, a conta fica firme.' : ''}`)]);
  }
  const sessoes = id => { const l = Object.entries(G.sessao[id] || {}).sort((a, b) => b[1].xp - a[1].xp).slice(0, 4); return l.length ? h('div', { cl: 'sess' }, h('div', { cl: 'peq fraco' }, 'Medido nas suas caçadas:'), l.map(([z, s]) => {
    const k = id + '/' + z, f = G.fixa[k]; return [h('div', { cl: 'peq num' }, h('b', {}, z), `: ${S.curto(s.xp)} XP/h, `, s.ab ? `${S.n0(s.ab)} abates/h, ` : null, s.saldo === null ? null : `saldo de ${S.curto(Math.abs(s.saldo))}${s.saldo < 0 ? ' negativo' : ''}/h, `, h('span', { cl: s.mortes ? 'ruim' : 'verde' }, plural(s.mortes, 'morte', 'mortes')), ` em ${S.tempo(s.min * 60000)}, no nível ${s.n}`),
      f ? comparacao(f, s) : null, bt(f ? 'Soltar' : 'Fixar para comparar', () => { const { [k]: _, ...o } = G.fixa; G.fixa = f ? o : { ...o, [k]: { ...s } }; salvar('fixa'); pintar(true); }, { title: f ? 'Parar de comparar' : 'Guarda esta caçada. Depois troque um item e veja se melhorou.' })];
  })) : null; };
  function sobraPontos(ch, i, tem) {
    const r = S.restantes(ch, i, tem); if (!r.saldo || !r.ops.length) return null;
    return h('details', {}, h('summary', {}, `Sobram ${plural(r.saldo, 'ponto', 'pontos')} no fim: onde usar`), h('p', { cl: 'peq fraco' }, 'Escolha: cada opção conta com a sobra inteira.'),
      h('ul', { cl: 'lista' }, r.ops.sort((a, b) => !!a.t.f - !!b.t.f || b.custo - a.custo).map(o => h('li', { cl: 'lin' }, h('div', { cl: 'cresce' }, h('div', {}, h('b', {}, o.t.n), ` ${o.de}→${o.ate}`), h('div', { cl: 'peq fraco' }, o.t.e), o.t.f ? h('div', { cl: 'peq ouro' }, 'Façanha: ' + o.t.f) : null), h('div', { cl: 'pt' }, plural(o.custo, 'ponto', 'pontos'))))));
  }
  let verCam = null; // caminho que a pessoa está só olhando na aba Build: não muda indicação nenhuma
  // Caminho fixado que não bate com os pontos gastos: causa comum de item errado.
  function camTrocado(id) { if (G.caminho[id] === undefined || !G.arv[id]) return null; const f = G.caminho[id], g = [0, 1, 2].map(p => S.gasto(C[id], G.arv[id], p)), m = g.indexOf(Math.max(...g)); return m !== f && g[m] >= 6 && g[m] > g[f] * 1.5 ? { tem: C[id].p[m].n, n: g[m], fixo: C[id].p[f].n, nf: g[f] } : null; }
  const autoCam = id => { const { [id]: _, ...r } = G.caminho; G.caminho = r; verCam = null; salvar('caminho'); camadaTxt = ''; pintar(); };
  // ---------- busca ----------
  function telaBusca() {
    const q = S.simples(busca), tem = t => S.simples(t).includes(q), cabe = (a, n) => a.sort((x, y) => S.simples(y[0]).startsWith(q) - S.simples(x[0]).startsWith(q)).slice(0, n);
    const linha = (foto, t, sub2, f, cor) => h('button', { type: 'button', cl: 'achado', onclick: f }, foto, h('span', { cl: 'cresce' }, h('b', { cl: cor || '' }, t), h('span', { cl: 'peq fraco corta' }, sub2)));
    const abas = cabe(Object.keys(TELAS).map(k => [TELAS[k][0], k]).filter(x => tem(x[0])), 5), ch = cabe(Object.keys(C).filter(k => tem(C[k].n) || C[k].p.some(p => tem(p.n))).map(k => [C[k].n, k]), 6);
    const it = cabe(Object.keys(I).filter(k => tem(I[k].n)).map(k => [I[k].n, k]), 10), dz = q.length > 2 ? T.dicas.flatMap(([t, l]) => l.filter(tem).map(x => [t, x])).slice(0, 5) : [];
    const n = abas.length + ch.length + it.length + dz.length; if (!n) return [h('h3', {}, 'Nada com esse nome'), h('p', { cl: 'fraco' }, 'Procure por campeão, caminho, item, aba ou um assunto, como “poção”.')];
    return [abas.length ? [h('h3', {}, 'Abas'), abas.map(([t, k]) => linha(figura(k), t, 'Abrir esta aba', () => ir(k)))] : null,
      ch.length ? [h('h3', {}, 'Campeões'), ch.map(([t, k]) => linha(retrato(k), t, C[k].p.map(p => p.n).join(' · '), () => { champBuild = k; ir('build'); }))] : null,
      it.length ? [h('h3', {}, 'Itens'), it.map(([t, k]) => linha(fotoItem(k), t, I[k].a.join(' · '), () => { buscaItem = t; filtroItem = 't'; ir('itens'); }, 'q-' + I[k].c))] : null,
      dz.length ? [h('h3', {}, 'Dicas'), h('ul', { cl: 'pontos' }, dz.map(([t, x]) => h('li', {}, h('b', {}, t + ': '), x)))] : null];
  }

  // ---------- histórico de nível e o que houve enquanto a pessoa estava fora ----------
  const HORA = 3600e3;
  function anotarNivel() {
    if (!lider || !time.length) return; const a = Date.now(); let m = false;
    for (const c of time) { const l = G.hist[c.id] || [], u = l[l.length - 1]; if (u && u[1] === c.nivel) continue; G.hist = { ...G.hist, [c.id]: [...l, [a, c.nivel]].slice(-150) }; m = true; } if (m) salvar('hist');
  }
  function subiu(id, ms) { const l = G.hist[id]; if (!l || !l.length) return null; const t = Date.now() - ms, antes = l.filter(x => x[0] <= t).pop(), b = antes || l[0], fim = l[l.length - 1]; return { n: fim[1] - b[1], todo: !!antes, desde: b[0] }; }
  let marcoEm = 0;
  function mexeu(e) {
    if (!vivo || !e.isTrusted || !time.length) return; const a = Date.now(), m = G.marco; if (a - marcoEm < 60000) return; marcoEm = a;
    const nv = Object.fromEntries(time.map(c => [c.id, c.nivel]));
    if (m && a - m.em > HORA) { G.volta = { de: m.em, ate: a, l: time.filter(c => m.nv[c.id] !== undefined).map(c => [c.id, m.nv[c.id], c.nivel]), drops: G.drops.filter(x => x.em > m.em && I[x.id].c === 'l').length }; salvar('volta'); if (!aberto) toast('Enquanto você estava fora', resumoVolta(G.volta), null, 'agora'); }
    G.marco = { em: a, nv }; salvar('marco');
  }
  for (const ev of ['pointerdown', 'keydown']) window.addEventListener(ev, mexeu, true);
  const resumoVolta = v => { const n = v.l.reduce((s, x) => s + Math.max(0, x[2] - x[1]), 0); return `${S.tempo(v.ate - v.de)}: ${n ? `o time subiu ${plural(n, 'nível', 'níveis')}` : 'ninguém subiu de nível'}${v.drops ? ` e ${v.drops === 1 ? 'caiu 1 lendário' : `caíram ${v.drops} lendários`}` : ''}.`; };
  const blocoVolta = () => { const v = G.volta; if (!v || Date.now() - v.ate > 12 * HORA) return null; return h('div', { cl: 'passo volta' }, h('div', { cl: 'lin entre' }, h('div', { cl: 'tit' }, 'Enquanto você estava fora'), bt('Ok', () => { G.volta = null; salvar('volta'); pintar(); })), h('p', { cl: 'fraco' }, resumoVolta(v)), h('div', { cl: 'subiram' }, v.l.map(([id, a, b]) => h('span', { cl: 'lin' }, retrato(id), h('span', { cl: 'num' }, `${a} → `, h('b', { cl: b > a ? 'verde' : '' }, b))))), v.drops ? bt('Ver drops', () => ir('drops')) : null); };
  function blocoRitmo() {
    const l = time.map(c => [c, subiu(c.id, 24 * HORA), subiu(c.id, 168 * HORA)]).filter(x => x[1]); if (!l.length) return null; const cel = x => !x.n && !x.todo ? '—' : '+' + x.n + (x.todo ? '' : '*');
    return [h('h3', {}, 'Níveis ganhos'), h('table', {}, h('thead', {}, h('tr', {}, ['Campeão', 'Agora', '24 horas', '7 dias'].map(x => h('th', {}, x)))), h('tbody', {}, l.map(([c, d, s]) => h('tr', {}, h('td', {}, C[c.id].n), h('td', { cl: 'num' }, c.nivel), h('td', { cl: 'num' }, cel(d)), h('td', { cl: 'num' }, cel(s)))))), l.some(x => !x[1].todo || !x[2].todo) ? h('p', { cl: 'peq fraco', st: { marginTop: '6px' } }, '* Desde que comecei a anotar. A conta fica completa com o tempo.') : null];
  }

  // ---------- vou dormir ----------
  function depois(c, horas) { const v = G.xph[c.id]; if (!v || c.nivel >= 500) return null; const fim = D.xp[c.nivel - 1] + v * horas; let n = c.nivel; while (n < 500 && D.xp[n] <= fim) n++; return n; }
  function telaDormir() {
    const hs = [6, 8, 10, 12].includes(G.sono.h) ? G.sono.h : 8, l = [], hp = horasDePocao(), lo = G.lota, por = (bom, t, d) => l.push({ bom, t, d });
    for (const c of time) { const u = G.hunt[c.id], z = u && u.z[c.zona], n = C[c.id].n; if (!c.cacando) por(false, `${n} está parado`, c.estado || 'Mande para uma zona pelo mapa (M).'); else if (z && z.morre) por(false, `${n} costuma morrer em ${c.zona}`, 'Pela conta do mapa do jogo. Para a noite, escolha uma zona mais fácil.'); }
    if (time.length && time.every(c => c.cacando)) por(true, time.length === 1 ? 'Caçando' : `Os ${time.length} estão caçando`, 'Com o jogo fechado, a caçada paga até 12 horas.');
    if (pocoes === null) por(null, 'Não vi suas poções', 'Elas aparecem na barra de baixo do jogo.'); else if (!pocoes) por(false, 'Sem poção de vida', 'Compre no Lojista, na Fonte.'); else if (hp === null) por(null, `${S.n0(pocoes)} poções de vida`, 'Preciso de uns 10 minutos de caçada para medir o gasto.'); else { const falta = Math.ceil(pocoes / hp * hs - pocoes); por(falta <= 0, falta <= 0 ? 'Poções dão para a noite' : `Faltam umas ${S.n0(falta)} poções`, `Você tem ${S.n0(pocoes)}, que duram cerca de ${S.tempo(hp * HORA)}.`); }
    if (lo && lo.t) { const v = lo.t - lo.u; por(v >= 25, v >= 25 ? `${v} espaços livres na mochila` : v <= 0 ? 'Mochila cheia' : `Só ${plural(v, 'espaço livre', 'espaços livres')} na mochila`, v >= 25 ? `${lo.u} de ${lo.t} na última vez que você abriu.` : 'Venda ou guarde o que sobra antes. A aba Mochila mostra o que sai.'); } else por(null, 'Não vi sua mochila', 'Abra uma vez (I) para eu contar os espaços.');
    if (foco && livres > 0) { const p = plano(foco.id, foco.nivel).prox[0]; if (p && livres >= p.porNivel) por(false, `${C[foco.id].n} tem ${plural(livres, 'ponto livre', 'pontos livres')}`, dizPasso(foco.id, p, livres, foco.nivel) + '.'); }
    const pt = planoTime(); if (pt && pt.passos.length) por(false, `${plural(pt.passos.length, 'troca de item pendente', 'trocas de item pendentes')}`, 'A aba Mochila equipa para você.');
    if (time.some(c => c.id === 'sion') && (caminhoDe('sion') === 0 || juntaDe())) por(null, juntaDe() ? `Sion juntou ${naTela(juntaDe())} de vida, e ela some na Fonte` : 'Sion: a vida ganha nos abates some na Fonte', 'Se a mochila estiver em “Guardar no baú”, ele volta quando ela enche e recomeça do zero.');
    const ruins = l.filter(x => x.bom === false).length, ordem = x => x.bom === false ? 0 : x.bom === null ? 1 : 2, niveis = time.map(c => [c, depois(c, hs)]).filter(x => x[1]);
    return [h('h2', { cl: ruins ? '' : 'verde' }, !time.length ? 'Não achei seu time na tela' : ruins ? `Arrume ${plural(ruins, 'coisa', 'coisas')} antes de sair` : 'Pode dormir'),
      h('div', { cl: 'lin quebra', st: { margin: '10px 0 14px' } }, 'Vou ficar fora por', h('span', { cl: 'seg' }, [6, 8, 10, 12].map(x => bt(x + ' h', () => { G.sono = { ...G.sono, h: x }; salvar('sono'); pintar(); }, { 'aria-pressed': String(x === hs) })))),
      h('ul', { cl: 'lista checa' }, l.sort((a, b) => ordem(a) - ordem(b)).map(x => h('li', { cl: 'lin ' + (x.bom === false ? 'nao' : x.bom ? 'sim' : 'talvez') }, h('i', { cl: 'sinal', role: 'img', 'aria-label': x.bom === false ? 'Arrumar' : x.bom ? 'Certo' : 'Atenção' }), h('div', { cl: 'cresce' }, h('b', {}, x.t), h('div', { cl: 'peq fraco' }, x.d))))),
      niveis.length ? [h('h3', {}, `Daqui a ${hs} horas`), h('table', {}, h('tbody', {}, niveis.map(([c, n]) => h('tr', {}, h('td', {}, C[c.id].n), h('td', { cl: 'num' }, `nível ${c.nivel} → `, h('b', { cl: 'verde' }, n)), h('td', { cl: 'num fraco' }, S.curto(G.xph[c.id]) + ' XP/h'))))), h('p', { cl: 'peq fraco', st: { marginTop: '6px' } }, 'No ritmo da última medida, sem morrer nem ficar sem poção.')] : null];
  }

  // ---------- redistribuir ----------
  let redCamp = null, redCam = null;
  // ---------- motor de simulação ----------
  // O motor roda no segundo plano da extensão. Erro medido contra caçadas de verdade, em abates por hora; sem número = ninguém conferiu ainda.
  const MEDIDO = { twitch: 2, 'aurelion-sol': 8, sion: 1, locke: 3, irelia: 4, lulu: 7, lux: 12 };
  const motor = async (op, q) => { const r = await chrome.runtime.sendMessage({ t: 'motor', op, q }); if (!r || !r.ok) throw new Error(r && r.erro || 'sem resposta'); return r.r; };
  const confere = id => MEDIDO[id] ? h('span', { cl: 'selo verde', title: 'Comparado com caçadas reais antes dos ajustes de itens de 28/12. As contas dos itens que mudaram seguem a wiki.' }, `Conferido no jogo, erro de ${MEDIDO[id]}%`) : h('span', { cl: 'selo ouro' }, 'Estimativa, sem caçada real para conferir');
  const praMotor = l => l.map(x => [x.id, x.l, x.r || 0, x.f || 0, x.g || []]), porc = v => `${v >= 0 ? '+' : '−'}${Math.abs(Math.round(v * 100))}%`;
  const campeoesTopo = (id, muda) => h('div', { cl: 'campeoes', st: { margin: '10px 0 14px' } }, Object.keys(C).sort((a, b) => C[a].n.localeCompare(C[b].n)).map(k => h('button', { type: 'button', 'aria-pressed': String(k === id), 'aria-label': C[k].n, title: C[k].n, disabled: !!ocupado, onclick: () => muda(k) }, retrato(k))));
  let ocupado = null, topoCamp = null, topoErro = '', simCamp = null, simR = null, simErro = '';

  async function lerTopo(id) {
    if (ocupado || obra) return; ocupado = { t: 'Abrindo o Salão da fama', parar: false, nav: true }; const eu = ocupado; topoErro = ''; pintar();
    try {
      const l = await SENT_TOPO.ler(C[id].n, { n: 5, parar: () => eu.parar || !vivo, anda: (i, n, nome) => { eu.t = `Lendo ${nome}, ${i + 1} de ${n}`; pintar(); } });
      if (!l.length) throw new Error(eu.parar ? 'Parado.' : 'Não consegui ler nenhum perfil. Tente de novo em alguns segundos.');
      if (l.length < l.pedidos && !eu.parar) topoErro = `Consegui ler ${l.length} de ${l.pedidos}. Clique em Ler de novo para tentar os que faltaram.`; else if (eu.parar) topoErro = `Parado. Li ${l.length} de ${l.pedidos}.`;
      const parou = () => { if (eu.parar && G.topo[id]) throw new Error('Parado. A leitura anterior continua aqui.'); }; parou();
      for (const [i, x] of l.entries()) {
        if (eu.parar) break; eu.t = `Deduzindo a árvore de ${x.nome}, ${i + 1} de ${l.length}`; pintar();
        const d = await motor('decifra', { champ: id, nivel: x.nivel, itens: praMotor(x.itens), at: x.at, zona: S.zonaIdeal(x.nivel).n }).catch(() => null); if (d) x.d = d;
      }
      parou(); const c = time.find(x => x.id === id), v = G.veste[id]; // os itens deles, no meu campeão e com a minha árvore
      if (!eu.parar && c && v && v.it.length && G.arv[id]) {
        eu.t = 'Comparando com o seu'; pintar(); const arv = G.arv[id], zona = c.zona && S.ZONAS.some(z => z.n === c.zona) ? c.zona : S.zonaIdeal(c.nivel).n, meu = { champ: id, nivel: c.nivel, zona, arv, itens: praMotor(v.it) };
        const r = await motor('caca', { lista: [meu, ...l.map(x => ({ ...meu, itens: praMotor(x.itens) }))], horas: 1, sementes: 3 }).catch(() => null); if (r && r[0].abates > 0) l.forEach((x, i) => { x.meu = r[i + 1].abates / r[0].abates - 1; });
      }
      parou(); G.topo = { ...G.topo, [id]: { em: Date.now(), l } }; salvar('topo');
    } catch (e) { topoErro = String(e && e.message || e); }
    ocupado = null; pintar();
  }
  // Ordem de compra da árvore deduzida: a sequência do plano da Sentinela quando o talento está nele, o resto por linha.
  function ordemDe(id, arv) {
    const T = S.mapa(C[id]).m, g = [0, 1, 2].map(p => S.gasto(C[id], arv, p)), i = g.indexOf(Math.max(...g)), pos = k => { const x = C[id].b[i].findIndex(b => b[0] === k); return x >= 0 ? x : 200 + (T[k] ? T[k].r : 0); };
    const resta = Object.keys(arv).filter(k => T[k] && arv[k] > 0).sort((a, b) => pos(a) - pos(b)), b = {}, ord = [];
    while (resta.length) { const j = resta.findIndex(k => S.pode(C[id], b, k)); if (j < 0) break; const k = resta.splice(j, 1)[0], l = Math.min(arv[k], T[k].t.l); b[k] = l; ord.push([k, l]); } // só entra talento que já abriu
    return { i, ord };
  }
  function seguirArvore(id, x) { G.copiada = { ...G.copiada, [id]: { nome: x.nome, nivel: x.nivel, em: Date.now(), ...ordemDe(id, x.d.arv) } }; salvar('copiada'); camadaTxt = ''; pintar(); }
  function largarArvore(id) { const { [id]: _, ...o } = G.copiada; G.copiada = o; salvar('copiada'); camadaTxt = ''; pintar(); }
  function textoArvore(id, x) {
    const T = S.mapa(C[id]).m, { ord } = ordemDe(id, x.d.arv);
    return [`${C[id].n} de ${x.nome}, nível ${x.nivel}. Árvore deduzida pela Sentinela, tem palpite.`, ...C[id].p.map((p, i) => [i, p.n]).concat([[-1, 'Raiz']]).map(([i, n]) => { const l = ord.filter(([k]) => T[k].p === i || i < 0 && T[k].p < 0); return l.length ? `${n}: ${l.map(([k, v]) => `${T[k].t.n} ${v}/${T[k].t.l}`).join(', ')}` : ''; }).filter(Boolean)].join('\n');
  }
  function botoesArvore(id, x) {
    const cp = G.copiada[id], dele = cp && cp.nome === x.nome, sigo = dele && JSON.stringify(cp.ord) === JSON.stringify(ordemDe(id, x.d.arv).ord);
    return h('div', { cl: 'lin quebra', st: { marginTop: '8px' } }, sigo ? bt('Parar de seguir', () => largarArvore(id)) : bt(dele ? 'Atualizar a árvore que sigo' : 'Seguir esta árvore', () => seguirArvore(id, x), { cl: 'bt cheio', title: `Marca na sua árvore (K) os talentos desta, na ordem. Você é quem gasta os pontos.` }),
      bt('Copiar em texto', async e => { const b = e.currentTarget; try { await navigator.clipboard.writeText(textoArvore(id, x)); b.textContent = 'Copiado'; } catch (z) { b.textContent = 'Não consegui copiar'; } setTimeout(() => { b.textContent = 'Copiar em texto'; }, 2000); }),
      sigo ? h('span', { cl: 'peq verde' }, `Seguindo. Os próximos pontos de ${C[id].n} vão nessa ordem, marcados na árvore (K) e na aba Build.`) : null);
  }
  // Prévia de PvP: duelos do meu motor. x = [id, % de vitórias, menor posição, maior posição, caminho, itens, vence, perde]
  function telaPvp() {
    const P = SENT_DADOS.pvp, nv = foco ? foco.nivel : 100, perto = P.faixas.reduce((m, x, i) => Math.abs(x.nv - nv) < Math.abs(P.faixas[m].nv - nv) ? i : m, 0), f = faixaPvp === null ? perto : faixaPvp, l = P.faixas[f].l, meus = new Set(time.map(c => c.id)), a = l.find(x => x[0] === champPvp);
    const letra = x => x[1] >= 75 ? 'S' : x[1] >= 60 ? 'A' : x[1] >= 42 ? 'B' : x[1] >= 25 ? 'C' : 'D', LETRA = { S: 'Vence quase todo mundo', A: 'Vence a maioria', B: 'Equilibrado', C: 'Perde para a maioria', D: 'Perde quase tudo' }, quem = v => v.map(k => h('span', { cl: 'lin', st: { display: 'inline-flex', gap: '4px', marginRight: '10px' } }, retrato(k), C[k].n));
    return [h('div', { cl: 'aviso' }, h('div', {}, h('b', { cl: 'ouro' }, 'O PvP ainda não saiu'), h('div', { cl: 'peq fraco' }, 'É uma prévia calculada com os números de hoje. O jogo pode mudar regras, dano e itens no lançamento, e os campeões novos não entram na conta.'))),
      h('div', { cl: 'cam' }, P.faixas.map((x, i) => h('button', { type: 'button', 'aria-pressed': String(i === f), onclick: () => { faixaPvp = i; pintar(); } }, h('span', { cl: 'tit' }, 'Nível ' + x.nv), h('span', { cl: 'peq fraco' }, x.d)))),
      a ? h('div', { cl: 'tld' }, h('div', { cl: 'lin' }, retrato(a[0]), h('div', { cl: 'cresce' }, h('div', { cl: 'tit' }, `${C[a[0]].n}, tier ${letra(a)}`), h('div', { cl: 'peq fraco' }, `Vence ${a[1]}% dos duelos simulados. ` + (a[2] === a[3] ? `Ficou em ${a[2]}º em todas as contas.` : `Ficou entre ${a[2]}º e ${a[3]}º, conforme a conta.`)))),
        h('p', {}, 'Melhor caminho no duelo: ', h('b', {}, C[a[0]].p[a[4]].n), '.'), h('div', { cl: 'set' }, a[5].filter(k => I[k]).map(k => h('div', { cl: 'lin' }, fotoItem(k), h('div', { cl: 'cresce q-' + I[k].c }, I[k].n)))),
        a[6].length ? h('p', {}, h('span', { cl: 'verde' }, 'Vai bem contra: '), quem(a[6])) : null, a[7].length ? h('p', {}, h('span', { cl: 'ouro' }, 'Sofre contra: '), quem(a[7])) : null) : h('p', { cl: 'peq fraco' }, 'Clique num campeão para ver os itens de duelo, quem ele vence e quem vence ele. Borda verde: está no seu time.'),
      h('div', { cl: 'tl' }, Object.keys(LETRA).map(k => { const q = l.filter(x => letra(x) === k); return q.length ? h('div', { cl: 'tlr' }, h('b', { cl: 'tlk k' + k, title: LETRA[k] }, k), h('div', { cl: 'tlc' }, q.map(x => h('button', { type: 'button', cl: meus.has(x[0]) ? 'meu' : '', 'aria-pressed': String(!!a && a[0] === x[0]), title: `${C[x[0]].n}: vence ${x[1]}%`, onclick: () => { champPvp = champPvp === x[0] ? null : x[0]; pintar(); } }, retrato(x[0]), h('span', {}, C[x[0]].n))))) : null; })),
      h('h3', {}, 'Como foi feita'), h('ul', { cl: 'pontos' }, P.notas.map(x => h('li', {}, x)), P.faixas[f].aj && h('li', {}, `Na caçada o jogo ajusta o dano de cada campeão, e aqui eu tirei esse ajuste. Se ele valer também no PvP, no nível ${P.faixas[f].nv} sobem ${P.faixas[f].aj[0].map(k => C[k].n).join(', ')} e caem ${P.faixas[f].aj[1].map(k => C[k].n).join(', ')}.`))];
  }
  // Um jogador do ranking: itens, comparação com o meu e a árvore deduzida.
  function cartaoTopo(id, x, extra, acao) {
        const cam = C[id].p, T = S.mapa(C[id]).m, d = x.d, tal = d ? Object.entries(d.arv).filter(([i]) => T[i]).sort((a, b) => 'xyz'.indexOf(a[0][0]) - 'xyz'.indexOf(b[0][0]) || +a[0].slice(1) - +b[0].slice(1)) : [], certo = i => d.visivel[i] && d.conf[i] >= .8;
        return h('section', { cl: 'cartao' }, h('div', { cl: 'lin entre quebra' }, h('div', { cl: 'tit' }, `${x.pos}. ${x.nome}`), h('span', { cl: 'num fraco' }, `Nível ${x.nivel} · Poder `, h('b', { cl: 'ouro' }, x.poder.toLocaleString('pt-BR')), x.conta ? [' · Conta ', h('b', { cl: 'ouro' }, x.conta.toLocaleString('pt-BR'))] : null)), extra,
          h('div', { cl: 'seven' }, x.itens.map(i => h('span', { cl: 'peca', title: `${(I[i.id] || { n: i.id }).n} ${i.l}${i.r ? ' +' + i.r : ''}${i.f ? ', faixa ' + i.f : ''}` }, fotoItem(i.id), h('b', {}, i.l), i.r ? h('i', {}, '+' + i.r) : null))),
          x.meu !== undefined ? h('p', { cl: 'peq ' + (x.meu > .02 ? 'verde' : 'fraco') }, `Estes itens no seu ${C[id].n}, com a sua árvore: ${porc(x.meu)} de abates por hora.`) : null,
          d ? [h('p', { cl: 'peq' }, 'Pontos deduzidos: ', cam.map((p, i) => [i ? ' · ' : null, p.n + ' ', h('b', { cl: 'num' }, Math.round(d.por[i]))])), botoesArvore(id, x),
            h('details', {}, h('summary', {}, `Árvore deduzida: ${tal.filter(([i]) => certo(i)).length} de ${tal.length} talentos com boa certeza`), h('ul', { cl: 'lista' }, tal.map(([i, r]) => h('li', { cl: 'lin' }, icone(id, T[i].t.g), h('div', { cl: 'cresce' }, h('b', {}, T[i].t.n), ` ${r}/${T[i].t.l}`, h('div', { cl: 'peq fraco' }, T[i].t.e)), h('span', { cl: 'peq ' + (certo(i) ? 'verde' : 'fraco') }, certo(i) ? 'aparece na ficha' : 'palpite')))))] : acao || h('p', { cl: 'peq fraco' }, 'Não deu para deduzir a árvore deste.'));
  }
  // Os 5 mais fortes do servidor. A árvore só é deduzida quando pedem, um por vez.
  let topoVista = 'campeao';
  const idDe = n => Object.keys(C).find(k => C[k].n === n);
  async function lerServidor() {
    if (ocupado || obra) return; ocupado = { t: 'Abrindo o Salão da fama', parar: false, nav: true }; const eu = ocupado; topoErro = ''; pintar();
    try {
      const l = await SENT_TOPO.ler('', { n: 5, parar: () => eu.parar || !vivo, anda: (i, n, nome) => { eu.t = `Lendo ${nome}, ${i + 1} de ${n}`; pintar(); } }), bons = l.map(x => ({ ...x, id: idDe(x.champ), todos: x.todos.map(c => ({ id: idDe(c.n), nivel: c.nivel })).filter(c => c.id) })).filter(x => x.id);
      if (eu.parar && G.topo.servidor) throw new Error('Parado. A leitura anterior continua aqui.');
      if (!bons.length) throw new Error(eu.parar ? 'Parado.' : 'Não consegui ler nenhum perfil. Tente de novo em alguns segundos.');
      if (l.length < l.pedidos && !eu.parar) topoErro = `Consegui ler ${l.length} de ${l.pedidos}. Clique em Ler de novo para tentar os que faltaram.`; else if (eu.parar) topoErro = `Parado. Li ${l.length} de ${l.pedidos}.`;
      G.topo = { ...G.topo, servidor: { em: Date.now(), l: bons } }; salvar('topo');
    } catch (e) { topoErro = String(e && e.message || e); }
    ocupado = null; pintar();
  }
  const fichaDe = x => JSON.stringify([x.nome, x.id, x.nivel, x.poder, praMotor(x.itens), Object.entries(x.at || {}).sort()]);
  async function puxarArvore(x) {
    if (ocupado) return; ocupado = { t: `Deduzindo a árvore de ${x.nome}` }; topoErro = ''; pintar();
    try {
      const novo = { d: await motor('decifra', { champ: x.id, nivel: x.nivel, itens: praMotor(x.itens), at: x.at, zona: S.zonaIdeal(x.nivel).n }) };
      const c = time.find(y => y.id === x.id), v = G.veste[x.id];
      if (c && v && v.it.length && G.arv[x.id]) { const meu = { champ: x.id, nivel: c.nivel, zona: c.zona && S.ZONAS.some(z => z.n === c.zona) ? c.zona : S.zonaIdeal(c.nivel).n, arv: G.arv[x.id], itens: praMotor(v.it) }, r = await motor('caca', { lista: [meu, { ...meu, itens: praMotor(x.itens) }], horas: 1, sementes: 3 }); if (r[0].abates > 0) novo.meu = r[1].abates / r[0].abates - 1; }
      const s = G.topo.servidor; G.topo = { ...G.topo, servidor: { ...s, l: s.l.map(y => fichaDe(y) === fichaDe(x) ? { ...y, ...novo } : y) } }; salvar('topo'); // o registro de agora, não a cópia que a tela desenhou
    } catch (e) { topoErro = `Não consegui deduzir a árvore de ${x.nome}. Tente de novo.`; console.error('[Sentinela] árvore', e); }
    ocupado = null; pintar();
  }
  const lidoEm = t => h('p', { cl: 'peq fraco' }, `Lido em ${new Date(t.em).toLocaleString('pt-BR', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' })}.`);
  function telaServidor() {
    const t = G.topo.servidor, l = t ? t.l : [];
    return [h('p', { cl: 'fraco' }, 'Os 5 mais fortes do servidor, pelo Poder da conta, cada um com o campeão mais upado dele.'),
      h('div', { cl: 'lin quebra' }, h('h2', { cl: 'cresce', st: { margin: 0 } }, 'Top 5 do servidor'), ocupado ? (ocupado.parar === undefined ? null : bt('Parar', () => { ocupado.parar = true; pintar(); })) : bt(t ? 'Ler de novo' : 'Ler o top 5 do servidor', lerServidor, { cl: 'bt cheio', disabled: !!obra })),
      ocupado ? h('p', { cl: 'ouro', role: 'status' }, ocupado.parar ? 'Parando' : ocupado.t) : null, topoErro ? h('p', { cl: 'ruim', role: 'alert' }, topoErro) : null,
      l.length ? lidoEm(t) : ocupado ? null : h('p', { cl: 'peq fraco' }, 'Eu abro o ranking de Conta, entro nos 5 primeiros e volto. Leva de 30 segundos a 1 minuto. Não mando mensagem nem pedido para ninguém.'),
      l.map(x => cartaoTopo(x.id, x, [h('div', { cl: 'lin quebra' }, retrato(x.id), h('div', { cl: 'cresce' }, h('b', {}, C[x.id].n), h('div', { cl: 'peq fraco' }, 'O mais upado')), h('div', { cl: 'lin quebra peq fraco', title: 'Os outros campeões, pelo nível' }, x.todos.filter(c => c.id !== x.id).slice(0, 4).map(c => h('span', { cl: 'lin', title: C[c.id].n }, retrato(c.id), String(c.nivel)))))],
        x.d ? null : bt('Puxar a árvore', () => puxarArvore(x), { disabled: !!ocupado, title: `Deduz a árvore de ${C[x.id].n} de ${x.nome} pelos itens e atributos` }))),
      l.length ? notaTopo() : null];
  }
  const notaTopo = () => h('p', { cl: 'peq fraco', st: { marginTop: '14px' } }, 'Itens, letras, refino, nível e Poder são exatos. Da árvore, só os talentos que mudam atributo aparecem na ficha; os outros são palpite. Testado em 4 árvores conhecidas, acertou perto de 7 em cada 10 talentos.');
  function telaTopo() {
    const vista = h('div', { cl: 'seg', role: 'group', 'aria-label': 'O que mostrar', st: { marginBottom: '12px' } }, [['campeao', 'Por campeão'], ['servidor', 'Servidor']].map(([k, n]) => bt(n, () => { topoVista = k; topoErro = ''; pintar(); }, { 'aria-pressed': String(topoVista === k), disabled: !!ocupado })));
    if (topoVista === 'servidor') return [vista, telaServidor()];
    const id = topoCamp || (foco && foco.id) || 'irelia', t = G.topo[id], cam = C[id].p, l = t ? t.l : [];
    const topo = [vista, h('p', { cl: 'fraco' }, 'Leio os perfis públicos do Salão da fama (R): itens, letras, refino e atributos. A árvore o jogo não mostra, então eu deduzo pelos atributos e pelo que mais rende na simulação.'),
      campeoesTopo(id, k => { topoCamp = k; topoErro = ''; pintar(); }),
      h('div', { cl: 'lin quebra' }, h('h2', { cl: 'cresce', st: { margin: 0 } }, C[id].n), ocupado ? bt('Parar', () => { ocupado.parar = true; pintar(); }) : bt(t ? 'Ler de novo' : `Ler o top 5 de ${C[id].n}`, () => lerTopo(id), { cl: 'bt cheio', disabled: !!obra })),
      ocupado ? h('p', { cl: 'ouro', role: 'status' }, ocupado.parar ? 'Parando' : ocupado.t) : null, topoErro ? h('p', { cl: 'ruim', role: 'alert' }, topoErro) : null];
    if (!l.length) return [topo, ocupado ? null : h('p', { cl: 'peq fraco' }, 'Eu abro o ranking de Poder, entro nos 5 primeiros e volto. Leva de 30 segundos a 1 minuto. Não mando mensagem nem pedido para ninguém.')];
    const conta = {}, pes = [0, 0, 0]; let comD = 0; for (const x of l) { for (const i of x.itens) conta[i.id] = (conta[i.id] || 0) + 1; if (x.d) { comD++; x.d.por.forEach((p, i) => pes[i] += p); } }
    const comuns = Object.entries(conta).filter(x => x[1] > 1).sort((a, b) => b[1] - a[1]).slice(0, 10), forte = comD ? pes.indexOf(Math.max(...pes)) : -1;
    return [topo, lidoEm(t),
      comuns.length ? [h('h3', {}, 'O que eles repetem'), h('div', { cl: 'set' }, comuns.map(([i, n]) => h('div', { cl: 'lin' }, fotoItem(i), h('div', { cl: 'cresce' }, h('div', { cl: 'q-' + (I[i] || {}).c }, (I[i] || { n: i }).n), h('div', { cl: 'peq fraco' }, `${n} de ${l.length} usam`)), I[i] ? estrela(i) : null)))] : null,
      forte >= 0 ? h('p', { st: { marginTop: '10px' } }, 'Caminho mais usado: ', h('b', { cl: 'ouro' }, cam[forte].n), `, com ${Math.round(pes[forte] / comD)} pontos em média.`) : null,
      l.map(x => cartaoTopo(id, x)),
      notaTopo()];
  }

  // Os 7 itens que mais rendem em cada faixa de nível, só entre os que já caem nas zonas abertas.
  let verFaixa = null;
  function blocoFaixas(id, cam, nivel) {
    if (!cam.fx) return null; const hoje = Math.max(0, cam.fx.findIndex(f => nivel >= f[0] && nivel < f[1])), k = id + cam.n, i = verFaixa && verFaixa.k === k ? verFaixa.i : hoje, f = cam.fx[i], ant = i ? cam.fx[i - 1][2] : [], rot = x => `${x[0]}${x[1] > 500 ? '+' : ' a ' + (x[1] - 1)}`;
    return [h('h3', {}, 'Itens por nível'), h('div', { cl: 'faixas', role: 'group', 'aria-label': 'Faixa de nível' }, cam.fx.map((x, j) => h('button', { type: 'button', cl: 'bt', 'aria-pressed': String(j === i), onclick: () => { verFaixa = { k, i: j }; pintar(); } }, rot(x), j === hoje ? h('small', {}, ' agora') : null))),
      h('div', { cl: 'set', st: { marginTop: '10px' } }, f[2].filter(x => I[x]).map(x => h('div', { cl: 'lin' }, fotoItem(x), h('div', { cl: 'cresce' }, h('div', { cl: 'q-' + I[x].c }, I[x].n, i && !ant.includes(x) ? h('small', { cl: 'verde' }, ' novo') : null), (o => h('div', { cl: 'peq ' + (o.tem === 2 ? 'verde' : o.tem ? 'ouro' : 'fraco') }, o.t))(onde(id, x))), estrela(x)))),
      h('p', { cl: 'peq fraco', st: { marginTop: '10px' } }, 'Os que mais matam por hora caçando, pela conta do motor da Sentinela. É estimativa, e só entra item que já cai nas zonas abertas nessa faixa. Motor deste campeão: ', confere(id))];
  }

  const chaveSim = c => JSON.stringify([c.id, c.nivel, c.zona, G.veste[c.id] && praMotor(G.veste[c.id].it), G.arv[c.id]]);
  async function simular(id) {
    if (ocupado) return; const c = time.find(x => x.id === id), v = G.veste[id]; simErro = ''; simR = null; if (!c || !v || !v.it.length || !G.arv[id]) return;
    const k = chaveSim(c); ocupado = { t: 'Simulando as zonas' }; pintar();
    try {
      const zona = c.zona && S.ZONAS.some(z => z.n === c.zona) ? c.zona : S.zonaIdeal(c.nivel).n, q = { champ: id, nivel: c.nivel, zona, arv: G.arv[id], itens: praMotor(v.it) };
      const zonas = await motor('zonas', q); ocupado.t = 'Testando cada item no lugar dos seus'; pintar(); const tr = await motor('trocas', q); simR = { id, k, n: c.nivel, zona, zonas, ...tr };
    } catch (e) { simErro = 'A simulação falhou: ' + String(e && e.message || e); }
    ocupado = null; pintar();
  }
  function telaSimular() {
    const meus = time.map(c => c.id); if (!meus.length) return [h('p', { cl: 'fraco' }, 'Não achei seus campeões na tela.')];
    const id = meus.includes(simCamp) ? simCamp : meus.includes(foco && foco.id) ? foco.id : meus[0], pronto = G.veste[id] && G.veste[id].it.length && G.arv[id], r = simR && simR.id === id && simR.k === chaveSim(time.find(x => x.id === id)) ? simR : null, maxS = r ? Math.max(...r.sem.map(x => x[1]), .01) : 1, abre = z => (S.ZONAS.find(x => x.n === z) || {}).abre || 0, zs = r ? r.zonas.filter(z => abre(z.z) <= r.n) : [], aq = zs.find(z => z.z === r.zona), maxZ = zs.length ? zs[0].xp : 1;
    return [h('p', { cl: 'fraco' }, 'Uma cópia da caçada, golpe a golpe, com os itens e a árvore que você usa. Nada muda no jogo.'),
      h('div', { cl: 'campeoes', st: { margin: '10px 0 14px' } }, meus.map(k => h('button', { type: 'button', 'aria-pressed': String(k === id), 'aria-label': C[k].n, title: C[k].n, disabled: !!ocupado, onclick: () => { simCamp = k; pintar(); } }, retrato(k)))),
      h('div', { cl: 'lin quebra' }, h('div', { cl: 'cresce' }, h('h2', { st: { margin: 0 } }, C[id].n), confere(id)), pronto ? bt(ocupado ? 'Simulando' : r ? 'Simular de novo' : 'Simular', () => simular(id), { cl: 'bt cheio', disabled: !!ocupado }) : bt('Ler o time', () => lerTodos(), { cl: 'bt cheio' })),
      !pronto ? h('p', { cl: 'ouro' }, 'Ainda não li os itens e a árvore dele.') : null, ocupado ? h('p', { cl: 'ouro', role: 'status' }, ocupado.t) : null, simErro ? h('p', { cl: 'ruim', role: 'alert' }, simErro) : null,
      r ? [h('p', { st: { marginTop: '10px' } }, 'Em ', h('b', {}, r.zona), ': ', h('b', { cl: 'verde num' }, Math.round(r.base.abates).toLocaleString('pt-BR')), ' abates por hora', r.base.mortes > .2 ? h('span', { cl: 'ruim' }, `, morrendo ${r.base.mortes.toFixed(1).replace('.', ',')} vezes por hora`) : ', sem morrer', '.'),
        h('h3', {}, 'Quanto cada item seu vale'), h('p', { cl: 'peq fraco' }, 'O que você perde de abates se tirar só ele.'), h('div', { cl: 'zonas' }, r.sem.slice().sort((a, b) => b[1] - a[1]).map(([i, v]) => h('div', { cl: 'zl' }, h('span', { cl: 'corta' }, I[i].n), h('i', { cl: 'trilho', 'aria-hidden': 'true' }, h('i', { st: { width: Math.max(0, v / maxS * 100) + '%' } })), h('span', { cl: 'num' }, `${Math.max(0, Math.round(v * 100))}%`)))),
        h('h3', {}, 'Trocas que mais rendem'), r.trocas.length ? h('ul', { cl: 'lista' }, r.trocas.map(x => h('li', { cl: 'lin' }, h('span', { cl: 'par' }, h('span', { cl: 'sai' }, fotoItem(x.sai)), h('span', { cl: 'seta', 'aria-hidden': 'true' }, '→'), fotoItem(x.entra)), h('div', { cl: 'cresce' }, h('div', { cl: 'q-' + I[x.entra].c }, I[x.entra].n), h('div', { cl: 'peq fraco' }, `No lugar de ${I[x.sai].n}. ${onde(id, x.entra).t}`)), h('span', { cl: 'verde num' }, porc(x.v))))) : h('p', { cl: 'verde' }, 'Nenhuma troca rende mais de 1%. Suba a letra e o refino.'), h('p', { cl: 'peq fraco' }, 'Uma troca por vez, com a letra, o refino e a faixa de quem sai, sem contar gemas. Diferença menor que 3% é empate.'),
        h('h3', {}, 'XP em cada zona'), h('div', { cl: 'zonas' }, zs.map(z => h('div', { cl: 'zl' + (z === zs[0] ? ' top' : '') }, h('span', { cl: 'corta' }, z.z, z === aq ? h('small', {}, ' aqui') : null, z.mortes > .5 ? h('small', { cl: 'ruim' }, ' morre') : null), h('i', { cl: 'trilho', 'aria-hidden': 'true' }, h('i', { st: { width: z.xp / maxZ * 100 + '%' } })), h('span', { cl: 'num' }, `${Math.round(z.abates)}/h`)))), h('p', { cl: 'peq fraco' }, 'A barra é o XP por hora; o número são os abates.'),
        /x|y|z/.test(Object.keys(G.arv[id]).filter(i => +i.slice(1) > 14).join()) ? h('p', { cl: 'peq ouro' }, 'Ele tem ápice. O jogo não mostra o dano-base dos ápices, então essa parte é estimada.') : null] : null];
  }

  function telaRedistribuir() {
    const id = redCamp || (foco && foco.id) || 'locke', ch = C[id], c = time.find(x => x.id === id), n = c ? c.nivel : nivelDe(id), pts = S.pontosNoNivel(n), hoje = escolha(id, n).i, i = redCam && redCam.id === id ? redCam.i : hoje, p = ch.p[i], ini = daFaixa(p, n), itens = ini.filter(x => I[x]).slice(0, 7), on = itens.map(x => [x, onde(id, x)]), tenho = on.filter(x => x[1].tem).length;
    const passos = []; for (const q of S.proximos(ch, i, {})) { if (q.total <= pts) { passos.push(q); continue; } const sobra = pts - (q.total - q.custo), da = Math.floor(sobra / q.porNivel); if (da > 0) passos.push({ ...q, para: q.de + da, custo: da * q.porNivel }); break; }
    const usos = Math.max(0, Math.min(12, (G.sono.redC || {})[id] || 0)), custo = 5e5 * usos, tem = G.arv[id] ? S.gasto(ch, G.arv[id], i) : null, pct = S.teto(ch, n)[i], igual = i === hoje;
    const veredito = igual ? 'É o caminho dele hoje. Escolha outro para comparar.' : tenho >= 4 ? `Dá para trocar já: você tem ${tenho} dos ${itens.length} itens.` : `Junte mais itens antes: você tem ${tenho} dos ${itens.length}. Com 4 ele já rende.`;
    return [h('p', { cl: 'fraco' }, 'Veja como ficaria outro caminho antes de gastar ouro. Aqui nada muda no jogo.'), h('div', { cl: 'campeoes', st: { margin: '10px 0 14px' } }, Object.keys(C).sort((a, b) => C[a].n.localeCompare(C[b].n)).map(k => h('button', { type: 'button', 'aria-pressed': String(k === id), 'aria-label': C[k].n, title: C[k].n, onclick: () => { redCamp = k; redCam = null; pintar(); } }, retrato(k)))),
      h('h2', {}, `${ch.n}, nível ${n}`), h('div', { cl: 'cam' }, ch.p.map((x, k) => h('button', { type: 'button', 'aria-pressed': String(k === i), onclick: () => { redCam = { id, i: k }; pintar(); } }, h('span', { cl: 'tit' }, x.n), k === hoje ? h('span', { cl: 'peq verde' }, 'Hoje') : null, h('span', { cl: 'peq fraco' }, S.selo(ch, n, k).t)))),
      h('p', { cl: igual ? 'fraco' : tenho >= 4 ? 'verde' : 'ouro' }, veredito), S.pedeSet(p) ? h('p', { cl: 'peq fraco' }, `Este caminho depende de itens de ${/Vida/.test(p.dep) ? 'Vida' : 'Armadura'}.`) : null, id === 'sion' ? blocoSion(i) : null,
      h('h3', {}, `Itens para o nível ${n}`), h('div', { cl: 'set' }, on.map(([x, o]) => h('div', { cl: 'lin' }, fotoItem(x), h('div', { cl: 'cresce' }, h('div', { cl: 'q-' + I[x].c }, I[x].n), h('div', { cl: 'peq ' + (o.tem === 2 ? 'verde' : o.tem ? 'ouro' : 'fraco') }, o.t))))),
      h('h3', {}, `Onde pôr os ${pts} pontos, em ordem`), h('ol', { cl: 'lista' }, passos.map(q => h('li', { cl: 'lin' }, icone(id, q.t.g), h('div', { cl: 'cresce' }, h('b', {}, q.t.n), ` ${q.de}→${q.para}`, h('div', { cl: 'peq fraco' }, `${q.caminho < 0 ? 'Raiz' : ch.p[q.caminho].n} · ${plural(q.custo, 'ponto', 'pontos')}`), q.t.f ? h('div', { cl: 'peq ouro' }, 'Façanha: ' + q.t.f) : null)))),
      h('h3', {}, 'Quanto custa'), h('div', { cl: 'lin quebra' }, 'Já redistribuí', h('input', { type: 'number', min: '0', max: '12', value: String(usos), 'aria-label': `Quantas vezes você já redistribuiu ${ch.n}`, st: { width: '64px' }, onchange: e => { G.sono = { ...G.sono, redC: { ...G.sono.redC, [id]: Math.max(0, Math.min(12, Math.round(+e.target.value) || 0)) } }; salvar('sono'); pintar(); } }), usos === 1 ? 'vez com este campeão' : 'vezes com este campeão'), h('p', { st: { marginTop: '8px' } }, !usos ? h('b', { cl: 'verde' }, 'A primeira deste campeão é grátis.') : ['A próxima custa ', usos > 2 ? 'cerca de ' : '', h('b', { cl: ouro !== null && ouro < custo ? 'ruim' : 'ouro' }, S.curto(custo) + ' de ouro'), ouro !== null ? `. Você tem ${S.curto(ouro)}.` : '.']), h('p', { cl: 'peq fraco' }, 'Os pontos voltam todos e as façanhas ficam. O preço conta por campeão: grátis, 500 mil, 1 milhão, e segue subindo. Confira no jogo antes de confirmar. Só dá para fazer na Fonte.')];
  }

  // ---------- golpes para matar ----------
  function blocoGolpes() {
    if (!foco) return null; const id = foco.id, n = foco.nivel, v = G.golpe[id] || 0, zs = S.ZONAS.filter(z => z.abre <= n).slice(-5), vida = (m, z) => { const nv = Math.max(z.de, Math.min(z.ate, n)); return m[1] + (m[2] - m[1]) * (nv - z.de) / Math.max(1, z.ate - z.de); };
    const conta = (m, z) => Math.max(1, Math.ceil(vida(m, z) * (100 + m[3]) / 120 / v)), campo = h('input', { type: 'text', value: v ? S.curto(v) : '', placeholder: 'ex.: 7 mil', 'aria-label': 'Dano do golpe', st: { width: '110px' }, onchange: e => { const x = S.numero(e.target.value); G.golpe = { ...G.golpe, [id]: x > 0 ? x : 0 }; salvar('golpe'); pintar(); } });
    const tab = v ? zs.map(z => { const l = D.mob[z.n], com = /^Rota/.test(z.n) ? l[0] : l.filter(m => !/elite/.test(m[0]) && m[3] < 42 || /pequeno/.test(m[0])).sort((a, b) => b[1] - a[1])[0] || l[0], gr = l.slice().sort((a, b) => b[1] - a[1])[0]; return { z, com, gr, a: conta(com, z), b: conta(gr, z) }; }) : [], um = tab.filter(x => x.b === 1).pop(), dois = tab.filter(x => x.a === 1).pop();
    return [h('h3', {}, `Golpes para matar com ${C[id].n}`), h('label', { cl: 'lin quebra' }, 'Número que aparece no golpe dele', campo), v ? [h('table', { st: { marginTop: '8px' } }, h('thead', {}, h('tr', {}, ['Zona', 'Monstro comum', 'O maior'].map(x => h('th', {}, x)))), h('tbody', {}, tab.map(x => h('tr', { cl: x.z.n === foco.zona ? 'aqui' : '' }, h('td', {}, x.z.n), h('td', {}, h('b', { cl: 'num ' + (x.a === 1 ? 'verde' : '') }, plural(x.a, 'golpe', 'golpes')), h('div', { cl: 'peq fraco' }, x.com[0])), h('td', {}, h('b', { cl: 'num ' + (x.b === 1 ? 'verde' : '') }, plural(x.b, 'golpe', 'golpes')), h('div', { cl: 'peq fraco' }, x.gr[0])))))),
      h('p', { cl: 'peq fraco', st: { marginTop: '6px' } }, (um ? `Em ${um.z.n} ele já mata tudo num golpe: mais dano não acelera lá. ` : dois ? `Em ${dois.z.n} os comuns já caem num golpe: ali, área e velocidade ajudam mais que dano. ` : '') + 'Usa a vida dos monstros no nível dele e o número que você viu num monstro comum. Sem contar monstro de nível acima.')] : h('p', { cl: 'peq fraco' }, 'Escreva o número e eu digo em que zona ele mata num golpe só.')];
  }
  const blocoOff = () => [h('h3', {}, 'Fora do comum'), h('ul', { cl: 'lista' }, D.off.map(([id, p, t, d, x, s]) => h('li', { cl: 'lin', st: { alignItems: 'flex-start' } }, retrato(id), h('div', { cl: 'cresce' }, h('div', { cl: 'lin entre quebra' }, h('b', {}, t), h('span', { cl: 'peq ' + (s === 'Visto no jogo' ? 'verde' : s === 'Aposta' ? 'ouro' : 'fraco') }, s)), h('div', { cl: 'peq' }, d), h('div', { cl: 'peq fraco' }, x)), bt('Ver', () => { redCamp = id; redCam = { id, i: p }; ir('redistribuir'); }))))];

  const QR_PIX = 'M4 4h1v1h-1zM5 4h1v1h-1zM6 4h1v1h-1zM7 4h1v1h-1zM8 4h1v1h-1zM9 4h1v1h-1zM10 4h1v1h-1zM13 4h1v1h-1zM14 4h1v1h-1zM15 4h1v1h-1zM17 4h1v1h-1zM18 4h1v1h-1zM22 4h1v1h-1zM23 4h1v1h-1zM24 4h1v1h-1zM25 4h1v1h-1zM26 4h1v1h-1zM27 4h1v1h-1zM28 4h1v1h-1zM4 5h1v1h-1zM10 5h1v1h-1zM15 5h1v1h-1zM16 5h1v1h-1zM17 5h1v1h-1zM18 5h1v1h-1zM20 5h1v1h-1zM22 5h1v1h-1zM28 5h1v1h-1zM4 6h1v1h-1zM6 6h1v1h-1zM7 6h1v1h-1zM8 6h1v1h-1zM10 6h1v1h-1zM13 6h1v1h-1zM14 6h1v1h-1zM15 6h1v1h-1zM18 6h1v1h-1zM20 6h1v1h-1zM22 6h1v1h-1zM24 6h1v1h-1zM25 6h1v1h-1zM26 6h1v1h-1zM28 6h1v1h-1zM4 7h1v1h-1zM6 7h1v1h-1zM7 7h1v1h-1zM8 7h1v1h-1zM10 7h1v1h-1zM12 7h1v1h-1zM14 7h1v1h-1zM15 7h1v1h-1zM16 7h1v1h-1zM17 7h1v1h-1zM18 7h1v1h-1zM20 7h1v1h-1zM22 7h1v1h-1zM24 7h1v1h-1zM25 7h1v1h-1zM26 7h1v1h-1zM28 7h1v1h-1zM4 8h1v1h-1zM6 8h1v1h-1zM7 8h1v1h-1zM8 8h1v1h-1zM10 8h1v1h-1zM12 8h1v1h-1zM14 8h1v1h-1zM16 8h1v1h-1zM17 8h1v1h-1zM20 8h1v1h-1zM22 8h1v1h-1zM24 8h1v1h-1zM25 8h1v1h-1zM26 8h1v1h-1zM28 8h1v1h-1zM4 9h1v1h-1zM10 9h1v1h-1zM13 9h1v1h-1zM14 9h1v1h-1zM17 9h1v1h-1zM18 9h1v1h-1zM22 9h1v1h-1zM28 9h1v1h-1zM4 10h1v1h-1zM5 10h1v1h-1zM6 10h1v1h-1zM7 10h1v1h-1zM8 10h1v1h-1zM9 10h1v1h-1zM10 10h1v1h-1zM12 10h1v1h-1zM14 10h1v1h-1zM16 10h1v1h-1zM18 10h1v1h-1zM20 10h1v1h-1zM22 10h1v1h-1zM23 10h1v1h-1zM24 10h1v1h-1zM25 10h1v1h-1zM26 10h1v1h-1zM27 10h1v1h-1zM28 10h1v1h-1zM13 11h1v1h-1zM16 11h1v1h-1zM18 11h1v1h-1zM19 11h1v1h-1zM20 11h1v1h-1zM4 12h1v1h-1zM5 12h1v1h-1zM9 12h1v1h-1zM10 12h1v1h-1zM11 12h1v1h-1zM13 12h1v1h-1zM14 12h1v1h-1zM15 12h1v1h-1zM17 12h1v1h-1zM18 12h1v1h-1zM24 12h1v1h-1zM25 12h1v1h-1zM4 13h1v1h-1zM9 13h1v1h-1zM11 13h1v1h-1zM14 13h1v1h-1zM15 13h1v1h-1zM19 13h1v1h-1zM20 13h1v1h-1zM23 13h1v1h-1zM24 13h1v1h-1zM25 13h1v1h-1zM26 13h1v1h-1zM27 13h1v1h-1zM4 14h1v1h-1zM5 14h1v1h-1zM6 14h1v1h-1zM7 14h1v1h-1zM8 14h1v1h-1zM10 14h1v1h-1zM12 14h1v1h-1zM13 14h1v1h-1zM17 14h1v1h-1zM18 14h1v1h-1zM19 14h1v1h-1zM25 14h1v1h-1zM27 14h1v1h-1zM28 14h1v1h-1zM4 15h1v1h-1zM6 15h1v1h-1zM9 15h1v1h-1zM14 15h1v1h-1zM16 15h1v1h-1zM21 15h1v1h-1zM22 15h1v1h-1zM23 15h1v1h-1zM24 15h1v1h-1zM25 15h1v1h-1zM28 15h1v1h-1zM5 16h1v1h-1zM6 16h1v1h-1zM7 16h1v1h-1zM8 16h1v1h-1zM10 16h1v1h-1zM12 16h1v1h-1zM13 16h1v1h-1zM14 16h1v1h-1zM15 16h1v1h-1zM16 16h1v1h-1zM22 16h1v1h-1zM23 16h1v1h-1zM28 16h1v1h-1zM4 17h1v1h-1zM6 17h1v1h-1zM7 17h1v1h-1zM9 17h1v1h-1zM11 17h1v1h-1zM13 17h1v1h-1zM14 17h1v1h-1zM15 17h1v1h-1zM17 17h1v1h-1zM19 17h1v1h-1zM20 17h1v1h-1zM21 17h1v1h-1zM23 17h1v1h-1zM27 17h1v1h-1zM4 18h1v1h-1zM6 18h1v1h-1zM8 18h1v1h-1zM9 18h1v1h-1zM10 18h1v1h-1zM11 18h1v1h-1zM14 18h1v1h-1zM17 18h1v1h-1zM18 18h1v1h-1zM19 18h1v1h-1zM20 18h1v1h-1zM21 18h1v1h-1zM22 18h1v1h-1zM23 18h1v1h-1zM24 18h1v1h-1zM25 18h1v1h-1zM27 18h1v1h-1zM28 18h1v1h-1zM4 19h1v1h-1zM8 19h1v1h-1zM12 19h1v1h-1zM14 19h1v1h-1zM15 19h1v1h-1zM16 19h1v1h-1zM20 19h1v1h-1zM23 19h1v1h-1zM25 19h1v1h-1zM26 19h1v1h-1zM28 19h1v1h-1zM4 20h1v1h-1zM5 20h1v1h-1zM8 20h1v1h-1zM9 20h1v1h-1zM10 20h1v1h-1zM11 20h1v1h-1zM13 20h1v1h-1zM17 20h1v1h-1zM18 20h1v1h-1zM20 20h1v1h-1zM21 20h1v1h-1zM22 20h1v1h-1zM23 20h1v1h-1zM24 20h1v1h-1zM26 20h1v1h-1zM12 21h1v1h-1zM13 21h1v1h-1zM15 21h1v1h-1zM18 21h1v1h-1zM20 21h1v1h-1zM24 21h1v1h-1zM4 22h1v1h-1zM5 22h1v1h-1zM6 22h1v1h-1zM7 22h1v1h-1zM8 22h1v1h-1zM9 22h1v1h-1zM10 22h1v1h-1zM12 22h1v1h-1zM15 22h1v1h-1zM16 22h1v1h-1zM18 22h1v1h-1zM20 22h1v1h-1zM22 22h1v1h-1zM24 22h1v1h-1zM28 22h1v1h-1zM4 23h1v1h-1zM10 23h1v1h-1zM12 23h1v1h-1zM14 23h1v1h-1zM16 23h1v1h-1zM19 23h1v1h-1zM20 23h1v1h-1zM24 23h1v1h-1zM28 23h1v1h-1zM4 24h1v1h-1zM6 24h1v1h-1zM7 24h1v1h-1zM8 24h1v1h-1zM10 24h1v1h-1zM15 24h1v1h-1zM17 24h1v1h-1zM18 24h1v1h-1zM19 24h1v1h-1zM20 24h1v1h-1zM21 24h1v1h-1zM22 24h1v1h-1zM23 24h1v1h-1zM24 24h1v1h-1zM26 24h1v1h-1zM27 24h1v1h-1zM4 25h1v1h-1zM6 25h1v1h-1zM7 25h1v1h-1zM8 25h1v1h-1zM10 25h1v1h-1zM13 25h1v1h-1zM14 25h1v1h-1zM15 25h1v1h-1zM20 25h1v1h-1zM21 25h1v1h-1zM22 25h1v1h-1zM27 25h1v1h-1zM28 25h1v1h-1zM4 26h1v1h-1zM6 26h1v1h-1zM7 26h1v1h-1zM8 26h1v1h-1zM10 26h1v1h-1zM14 26h1v1h-1zM18 26h1v1h-1zM19 26h1v1h-1zM25 26h1v1h-1zM26 26h1v1h-1zM28 26h1v1h-1zM4 27h1v1h-1zM10 27h1v1h-1zM12 27h1v1h-1zM13 27h1v1h-1zM19 27h1v1h-1zM20 27h1v1h-1zM21 27h1v1h-1zM22 27h1v1h-1zM23 27h1v1h-1zM24 27h1v1h-1zM28 27h1v1h-1zM4 28h1v1h-1zM5 28h1v1h-1zM6 28h1v1h-1zM7 28h1v1h-1zM8 28h1v1h-1zM9 28h1v1h-1zM10 28h1v1h-1zM12 28h1v1h-1zM15 28h1v1h-1zM16 28h1v1h-1zM20 28h1v1h-1zM22 28h1v1h-1zM25 28h1v1h-1zM28 28h1v1h-1z'; // https://livepix.gg/vortexsay
  const TELAS = {
    agora: ['Agora', () => {
      if (!foco) return [h('h3', {}, 'Procurando seu campeão'), h('p', {}, 'Entre no jogo e deixe o time aparecer na tela. Se continuar assim, aperte F5.')];
      const pl = plano(foco.id, foco.nivel), z = S.zonaIdeal(foco.nivel), pz = S.proximaZona(foco.nivel), dia = S.diaJogo(Date.now()), av = avisosAgora(), agora = Date.now();
      if (G.lista.dia !== dia) G.lista = { dia };
      const pt = planoTime(), novo = G.nov !== VERSAO ? h('div', { cl: 'passo novo' }, h('div', { cl: 'lin entre' }, h('div', { cl: 'tit' }, 'Novo na ' + VERSAO), bt('Entendi', () => { G.nov = VERSAO; salvar('nov'); pintar(); })), h('ul', { cl: 'pontos' }, T.novo.map(x => h('li', {}, x))), h('div', { cl: 'lin', st: { marginTop: '10px' } }, bt('Ver a festa do lendário', () => demoFesta(), { cl: 'bt cheio' }))) : null;
      const cartas = time.length > 1 ? h('div', { cl: 'time' }, time.map(c => { const q = planoDe(c.id), n = q ? q.trocas.length : 0; return h('button', { type: 'button', cl: c.cacando ? '' : 'parado', 'aria-label': `Ver a build de ${C[c.id].n}`, onclick: () => { champBuild = c.id; ir('build'); } }, retrato(c.id), h('span', { cl: 'cresce' }, h('span', { cl: 'lin entre' }, h('b', { cl: 'corta' }, C[c.id].n), h('span', { cl: 'ouro num' }, 'Nv ' + c.nivel)), h('span', { cl: 'peq corta ' + (c.cacando ? 'fraco' : 'ruim') }, c.cacando ? c.zona || 'Caçando' : c.estado || 'Parado'), h('span', { cl: 'peq corta' }, G.xph[c.id] ? h('span', { cl: 'verde num' }, `${S.curto(G.xph[c.id])} XP/h`) : null, (o => o ? [G.xph[c.id] ? ' · ' : null, h('span', { cl: 'ouro num' }, `${o.real ? '' : '~'}${S.curto(Math.round(o.v))} ouro/h`)] : null)(ouroDe(c)), (G.xph[c.id] || ouroDe(c)) && n ? ' · ' : null, n ? h('span', { cl: 'ouro' }, plural(n, 'troca', 'trocas')) : null))); })) : null;
      return [blocoVolta(), novo, cartas, h('div', { cl: 'lin' }, retrato(foco.id), h('div', { cl: 'cresce' }, h('h2', {}, `${pl.ch.n}, nível ${foco.nivel}`), h('div', { cl: 'fraco' }, `${livres} ${livres === 1 ? 'ponto livre' : 'pontos livres'} · ${foco.zona || foco.estado || 'na Fonte'}`)), bt('Ver build', () => { champBuild = foco.id; ir('build'); })),
        cartaoPasso(foco.id, pl, livres),
        h('p', { cl: 'peq fraco' }, `Caminho ${pl.ch.p[pl.i].n}. ${porque(pl)}${pl.lida ? '' : ' Pontos supostos: abra a árvore (K) uma vez para eu ler os seus.'}`),
        h('h3', {}, 'Para olhar'), av.length ? av.map(x => h('div', { cl: 'aviso' }, h('div', {}, h('b', {}, x[0]), h('div', { cl: 'peq fraco' }, x[1])))) : h('p', { cl: 'fraco' }, 'Tudo certo com o time.'),
        h('h3', {}, 'Hoje'), DIARIO.map(([k, n, d]) => h('label', { cl: 'cfg' }, h('span', {}, n, h('small', {}, d)), h('input', { type: 'checkbox', checked: !!G.lista[k], onchange: e => { G.lista[k] = e.target.checked; salvar('lista'); } }))),
        h('h3', {}, 'Relógio'), h('table', {}, h('tbody', {}, [['Virada do dia (6h)', S.ateHora(agora, 9)], ['Missões semanais (segunda, 6h)', S.ateHora(agora, 9, 1)], ['Próxima zona', null, pz ? `${pz.n} no nível ${pz.de}` : 'você está na última'], ['Lançamento oficial, sem reset', Date.UTC(2027, 0, 5, 3) - agora]].filter(r => r[1] === null || r[1] > 0).map(r => h('tr', {}, h('td', {}, r[0]), h('td', { cl: 'num' }, r[2] || S.tempo(r[1])))))),
        h('p', { cl: 'peq fraco', st: { marginTop: '8px' } }, `O lançamento é em 05/01/2027 e o progresso do beta continua. Zona certa para ${pl.ch.n} hoje: ${z.n}.`)];
    }],
    guia: ['O que falta', () => telaGuia()],
    dormir: ['Vou dormir', () => telaDormir()],
    redistribuir: ['Redistribuir', () => telaRedistribuir()],
    topo: ['Top 5', () => telaTopo()],
    simular: ['Simulador', () => telaSimular()],
    hunts: ['Hunts', () => {
      const META = { xp: { n: 'XP', d: 'Subir de nível mais rápido', v: z => S.curto(z.xp) + ' XP/h', k: 'xp' }, ouro: { n: 'Ouro', d: 'Juntar mais ouro', v: z => S.curto(z.ouro) + ' de ouro/h', k: 'ouro' }, itens: { n: 'Itens da build', d: 'Achar os lendários que faltam', v: z => z.cada ? `1 a cada ${dura(z.cada)}` : 'não cai', k: 'nota' } }, m = G.cfg.huntMeta, M1 = META[m];
      const topo = h('div', { cl: 'cam' }, Object.keys(META).map(k => h('button', { type: 'button', 'aria-pressed': String(m === k), onclick: () => { G.cfg.huntMeta = k; salvar('cfg'); pintar(); } }, h('span', { cl: 'tit' }, META[k].n), h('span', { cl: 'peq fraco' }, META[k].d))));
      const falta = time.filter(c => { const u = huntDe(c.id); return !u || !u.l.length || u.velha || (m === 'itens' && !u.completo); });
      const guia = falta.length ? h('p', { cl: 'guia' }, m === 'itens' ? 'Com o campeão em foco, abra o mapa (M) e clique em cada zona aberta. ' : 'Ponha o campeão em foco e abra o mapa (M) uma vez. ', 'Falta: ', h('b', {}, falta.map(c => C[c.id].n).join(', ')), '.') : null;
      const manda = time.length && m !== 'itens' ? h('div', { cl: 'lin quebra', st: { margin: '10px 0' } }, bt(m === 'ouro' ? 'Mandar o time para o melhor ouro' : 'Mandar o time para o melhor XP', () => irZona(time.map(c => c.id), m), { cl: 'bt cheio', disabled: !!obra, title: 'Relê o mapa com cada campeão e só muda quem ganha 5% ou mais' }), h('span', { cl: 'peq fraco cresce', st: { flexBasis: '180px' } }, 'Só muda quem ganha 5% ou mais. Zona em que ele costuma morrer não entra.')) : null;
      return [topo, manda, guia, time.length ? null : h('p', { cl: 'fraco' }, 'Não achei seus campeões na tela.'), time.map(c => {
        const u = huntDe(c.id), cab = (...x) => h('div', { cl: 'lin' }, retrato(c.id), h('div', { cl: 'cresce' }, h('div', { cl: 'tit' }, C[c.id].n), h('div', { cl: 'peq fraco' }, `Nível ${c.nivel} · ${c.zona ? 'em ' + c.zona : c.estado || 'na Fonte'}`)), ...x);
        if (!u || !u.l.length) return h('section', { cl: 'cartao' }, cab(), h('p', { cl: 'fraco', st: { marginTop: '8px' } }, 'Ainda não vi o mapa com ele em foco.'), sessoes(c.id));
        const b = u[m], at = u.l.find(z => z.n === c.zona), max = Math.max(...u.l.map(z => z[M1.k]), 1e-9), zona = b && S.ZONAS.find(z => z.n === b.n), pc = b && at && at[M1.k] > 0 ? Math.round((b[M1.k] / at[M1.k] - 1) * 100) : null, re = G.real[c.id];
        const diz = !b ? (m !== 'itens' ? 'Ele costuma morrer em todas as zonas abertas.' : !u.falta.length ? 'Ele já tem todos os lendários da build.' : !u.l.some(z => z.lido) ? 'Clique nas zonas dele no mapa para eu ver o que cai em cada uma.' : 'Nenhum lendário que falta cai nas zonas abertas.') : b === at ? u.l.length < 2 && c.nivel >= S.ZONAS[1].abre ? 'Só vi esta zona até agora. Abra o mapa (M) com ele em foco para eu comparar.' : 'Ele já está na melhor.' : pc === null ? '' : pc < 1 ? `Quase igual a ${at.n}, onde ele está.` : m === 'itens' ? `Vem mais rápido que em ${at.n}, onde ele está.` : `${pc}% a mais que em ${at.n}, onde ele está.`;
        const outras = Object.keys(META).filter(k => k !== m && u[k]).map(k => h('span', {}, META[k].n + ': ', h('b', {}, u[k].n), ', ' + META[k].v(u[k])));
        return h('section', { cl: 'cartao hunt' }, cab(),
          b ? h('div', { cl: 'melhor' }, h('b', { cl: 'nomeZ' }, b.n), h('span', { cl: 'num' }, M1.v(b))) : null, h('p', { cl: b === at && !/^Só vi/.test(diz) ? 'verde' : '' }, diz),
          b && b !== at && m !== 'itens' && (pc === null || pc >= 5) ? h('div', { cl: 'lin', st: { margin: '8px 0 4px' } }, bt(`Mandar para ${b.n}`, () => irZona([c.id], m), { disabled: !!obra })) : null,
          b && b !== at && zona && c.nivel < zona.de ? h('p', { cl: 'peq ouro' }, `A zona começa no nível ${zona.de}. Pela conta do jogo ele aguenta, mas olhe a vida nos primeiros minutos.`) : null,
          h('div', { cl: 'zonas' }, u.l.slice().sort((x, y) => y[M1.k] - x[M1.k]).map(z => h('div', { cl: 'zl' + (z === b ? ' top' : '') + (z.morre ? ' morre' : '') }, h('span', { cl: 'corta' }, z.n, z === at ? h('small', {}, ' aqui') : null, z.morre ? h('small', { cl: 'ruim' }, ' morre') : null), h('i', { cl: 'trilho', 'aria-hidden': 'true' }, h('i', { st: { width: Math.max(0, z[M1.k] / max * 100) + '%' } })), h('span', { cl: 'num' }, m === 'itens' && !z.lido ? 'não lida' : M1.v(z))))),
          sessoes(c.id), !(G.sessao[c.id] || {})[c.zona] && m === 'xp' && re && at && re.z === at.n ? h('p', { cl: 'peq fraco' }, `Medido na sua caçada em ${re.z}: ${S.curto(re.v)} XP/h.`) : null,
          m === 'itens' && b ? h('div', { cl: 'faltam' }, b.itens.map(([i, t]) => h('div', { cl: 'fi', title: I[i].n }, fotoItem(i), h('div', {}, h('div', { cl: 'corta q-l' }, I[i].n), h('div', { cl: 'peq fraco num' }, `1 a cada ${dura(t)}${u.soD(i, b.n) ? ', letra D' : ''}`))))) : null,
          m === 'itens' && u.build.length ? h('p', { cl: 'peq fraco' }, `Build ${C[c.id].p[caminhoDe(c.id)].n}: ele tem ${u.build.length - u.falta.length} de ${u.build.length} lendários.` + (b && u.falta.length > b.itens.length ? ` Não caem em ${b.n}: ${u.falta.filter(i => !b.itens.some(x => x[0] === i)).map(i => I[i].n).join(', ')}.` : '')) : null,
          h('p', { cl: 'peq fraco outras' }, outras.flatMap((x, i) => i ? [' · ', x] : [x])), u.prox ? h('p', { cl: 'peq fraco' }, `Próxima: ${u.prox.n}, abre no nível ${u.prox.abre}.`) : null, u.velha ? h('p', { cl: 'peq ouro' }, u.velha + ' Abra o mapa de novo.') : null);
      }), blocoGolpes(), h('p', { cl: 'peq fraco', st: { marginTop: '12px' } }, 'XP, ouro e tempo de cada item são a estimativa do próprio jogo, no mapa (M), com os itens e a árvore que o campeão tem agora. Zona em que ele costuma morrer não é indicada. Eu só mando alguém para outra zona quando você aperta o botão.')];
    }],
    tiers: ['Tierlists', () => {
      const vista = SENT_DADOS.pvp ? h('div', { cl: 'cam dois', role: 'group', 'aria-label': 'Tipo de tierlist' }, [['farm', 'Caçada', 'Quem farma mais XP e ouro'], ['pvp', 'PvP, prévia', 'Duelo 1 contra 1, estimado']].map(([k, n, d]) => h('button', { type: 'button', 'aria-pressed': String(tierVista === k), onclick: () => { tierVista = k; pintar(true); } }, h('span', { cl: 'tit' }, n), h('span', { cl: 'peq fraco' }, d)))) : null;
      if (vista && tierVista === 'pvp') return [vista, ...telaPvp()];
      const TL = SENT_DADOS.tiers, f = faixaTier === null ? (foco && foco.nivel >= 45 ? 1 : 0) : faixaTier, l = TL[f], meus = new Set(time.map(c => c.id)), abertoT = l.l.find(x => x[0] === champTier) || null;
      const LETRA = { S: 'Os mais fortes', A: 'Muito bons', B: 'Bons', C: 'Rendem menos', D: 'Os que menos rendem' }, letra = x => x[1] >= 1.2 ? 'S' : x[1] >= 1.05 ? 'A' : x[1] >= .95 ? 'B' : x[1] >= .8 ? 'C' : 'D', dif = x => { const p = Math.round((x[1] - 1) * 100); return p ? `${Math.abs(p)}% ${p > 0 ? 'acima' : 'abaixo'} do campeão do meio` : 'na média'; };
      return [vista, h('div', { cl: 'cam dois' }, TL.map((x, i) => h('button', { type: 'button', 'aria-pressed': String(i === f), onclick: () => { faixaTier = i; pintar(); } }, h('span', { cl: 'tit' }, x.n), h('span', { cl: 'peq fraco' }, x.d)))),
        abertoT ? h('div', { cl: 'tld' }, h('div', { cl: 'lin' }, retrato(abertoT[0]), h('div', { cl: 'cresce' }, h('div', { cl: 'tit' }, `${C[abertoT[0]].n}, tier ${letra(abertoT)}`), h('div', { cl: 'peq fraco' }, `Estimativa: ${dif(abertoT)}.`)), bt('Ver build', () => { champBuild = abertoT[0]; ir('build'); })),
          h('p', {}, 'Melhor caminho nesta faixa: ', h('b', {}, C[abertoT[0]].p[abertoT[4]].n), '. ' + (abertoT[2] === abertoT[3] ? `Ficou em ${abertoT[2]}º em todas as contas.` : `Ficou entre ${abertoT[2]}º e ${abertoT[3]}º, conforme a conta.`)), abertoT[5] ? h('p', { cl: 'fraco' }, abertoT[5]) : null) : h('p', { cl: 'peq fraco' }, 'Clique num campeão para ver o porquê. Borda verde: está no seu time.'),
        h('div', { cl: 'tl' }, Object.keys(LETRA).map(k => { const q = l.l.filter(x => letra(x) === k); return q.length ? h('div', { cl: 'tlr' }, h('b', { cl: 'tlk k' + k, title: LETRA[k] }, k), h('div', { cl: 'tlc' }, q.map(x => h('button', { type: 'button', cl: meus.has(x[0]) ? 'meu' : '', 'aria-pressed': String(!!abertoT && abertoT[0] === x[0]), title: C[x[0]].n + (meus.has(x[0]) ? ' (no seu time)' : ''), onclick: () => { champTier = champTier === x[0] ? null : x[0]; pintar(); } }, retrato(x[0]), h('span', {}, C[x[0]].n))))) : null; })),
        blocoOff(), h('h3', {}, 'Como foi feita'), h('ul', { cl: 'pontos' }, h('li', {}, 'É para farmar XP e ouro em caçada. Para duelo, veja PvP, prévia.'), h('li', {}, 'Simula a caçada golpe a golpe em 23 níveis, com a melhor árvore e os melhores itens de cada campeão, e aplica o ritmo de XP e ouro dele em cada uma das 18 zonas. Mortes contam.'), h('li', {}, 'É um cálculo meu com os números da wiki de ' + SENT_DADOS.tiersEm + '. Conferi com caçadas de verdade de 7 campeões: Twitch, Aurelion Sol, Sion, Locke, Irelia, Lux e Lulu. Nos outros a certeza é menor, e por isso a faixa de posição deles é mais larga.'), h('li', {}, 'O jogo ajusta o XP para todos subirem em ritmo parecido. Um campeão um tier abaixo com itens melhores passa na frente.'))];
    }],
    build: ['Build', () => {
      const id = champBuild || (foco && foco.id) || 'locke', c = time.find(x => x.id === id), nivel = c ? c.nivel : 1, usado = escolha(id, nivel), olho = verCam && verCam.id === id && verCam.i !== usado.i ? verCam.i : undefined, pl = plano(id, nivel, olho), ch = pl.ch, cam = ch.p[pl.i], lista = verTudo ? ch.b[pl.i] : null;
      const fac = [], usa = new Set(ch.b[pl.i].map(x => x[0])); cam.t.forEach(t => { if (t.f && usa.has(t.i) && !(pl.tem[t.i] > 0)) fac.push(t); });
      const linha = (p, i) => h('li', { cl: 'lin' }, icone(id, p.t.g), h('div', { cl: 'cresce' }, h('div', {}, h('b', {}, p.t.n), ` ${p.de}→${p.para}`, p.pico ? h('span', { cl: 'verde peq' }, '  salto de dano') : null), h('div', { cl: 'peq fraco' }, p.t.e), p.t.f ? h('div', { cl: 'peq ouro' }, 'Façanha: ' + p.t.f) : null), h('div', { cl: 'pt', title: 'Nível do campeão em que este passo fecha' }, 'Nv ' + p.nivel));
      const passos = lista ? S.proximos(ch, pl.i, {}) : pl.prox;
      return [h('div', { cl: 'campeoes' }, Object.keys(C).sort((a, b) => C[a].n.localeCompare(C[b].n)).map(k => h('button', { type: 'button', 'aria-pressed': String(k === id), 'aria-label': C[k].n, title: C[k].n, onclick: () => { champBuild = k; pintar(true); } }, retrato(k)))),
        h('div', { cl: 'lin', st: { marginTop: '14px' } }, h('div', { cl: 'cresce' }, h('h2', {}, ch.n), h('div', { cl: 'peq fraco' }, c ? `Nível ${c.nivel} · ${pl.gasto} de ${pl.pts} pontos ${pl.lida ? 'gastos' : 'supostos'}` : 'Fora do seu time'))),
        h('div', { cl: 'cam' }, ch.p.map((p, i) => h('button', { type: 'button', 'aria-pressed': String(i === pl.i), onclick: () => { verCam = { id, i }; pintar(); } }, h('span', { cl: 'tit' }, p.n), i === usado.i ? h('span', { cl: 'peq verde' }, 'Em uso') : null, h('span', { cl: 'peq fraco' }, p.d), h('div', { cl: 'peq ' + (S.selo(ch, nivel, i).bom ? 'verde' : 'fraco'), st: { marginTop: '6px' } }, S.selo(ch, nivel, i).t), S.pedeSet(p) ? h('div', { cl: 'peq ouro' }, `Precisa de itens de ${/Vida/.test(p.dep) ? 'Vida' : 'Armadura'}`) : null))),
        h('div', { cl: 'lin entre quebra' }, h('p', { cl: 'peq cresce ' + (olho === undefined ? 'fraco' : 'ouro') }, olho === undefined ? porque(pl) : `Você está só olhando. As indicações seguem ${ch.p[usado.i].n}.`), olho === undefined ? null : bt('Usar este caminho', () => { G.caminho = { ...G.caminho, [id]: olho }; verCam = null; salvar('caminho'); camadaTxt = ''; pintar(); }, { cl: 'bt cheio' }), usado.por === 'fixo' ? bt('Voltar ao automático', () => autoCam(id)) : null),
        G.copiada[id] && olho === undefined ? h('div', { cl: 'aviso' }, h('div', { cl: 'cresce' }, h('b', { cl: 'verde' }, `Seguindo a árvore de ${G.copiada[id].nome}`), h('div', { cl: 'peq fraco' }, 'Primeiro os talentos que faltam da árvore copiada, depois a ordem da Sentinela.')), bt('Parar de seguir', () => largarArvore(id))) : null,
        id === 'sion' ? blocoSion(pl.i) : null, id === 'twitch' ? h('p', { cl: 'peq fraco' }, 'Para farmar bando, o crítico limpa mais rápido: o AP espera o veneno juntar cargas. Em chefe, o AP bate cerca de 30% mais. É estimativa.') : null,
        (x => x ? h('div', { cl: 'aviso' }, h('div', {}, h('b', { cl: 'ouro' }, 'O caminho em uso não bate com a árvore'), h('div', { cl: 'peq fraco' }, `${x.fixo} está fixado (${plural(x.nf, 'ponto', 'pontos')}), mas ele tem ${x.n} em ${x.tem}. Os itens indicados seguem ${x.fixo}. Se não foi de propósito, use Voltar ao automático.`))) : null)(camTrocado(id)),
        blocoFaixas(id, cam, nivel),
        (cam.fx ? [] : cam.ini && nivel < 100 ? [['Itens até o nível 100, em ordem', cam.ini], ['Itens do nível 100 em diante', cam.s]] : [['Itens deste caminho', cam.s]]).map(([tit, set]) => [h('h3', {}, tit), h('div', { cl: 'set' }, set.filter(x => I[x]).map(x => { return h('div', { cl: 'lin' }, fotoItem(x), h('div', { cl: 'cresce' }, h('div', { cl: 'q-' + I[x].c }, I[x].n), (o => h('div', { cl: 'peq ' + (o.tem === 2 ? 'verde' : o.tem ? 'ouro' : 'fraco') }, o.t))(onde(id, x))), estrela(x)); }))]),
        (l => l && l.length ? [h('h3', {}, 'Se cair, vale trocar'), h('ul', { cl: 'lista' }, l.map(([a, b, g]) => h('li', { cl: 'lin' }, h('span', { cl: 'par' }, h('span', { cl: 'sai' }, fotoItem(a)), h('span', { cl: 'seta', 'aria-hidden': 'true' }, '→'), fotoItem(b)), h('div', { cl: 'cresce' }, h('div', { cl: 'q-l' }, I[b].n), h('div', { cl: 'peq fraco' }, `No lugar de ${I[a].n}. ${onde(id, b).t}`)), h('span', { cl: 'verde num' }, `+${g}%`)))), h('p', { cl: 'peq fraco' }, 'Só trocas em que dois cálculos diferentes concordam. O número é estimado, com a mesma letra nos dois.')] : null)(cam.fx ? null : (cam.up || [])[nivel < 100 ? 0 : 1]),
        h('div', { cl: 'lin entre', st: { marginTop: '18px' } }, h('h3', { st: { margin: 0 } }, verTudo ? 'Ordem completa, do zero' : 'Seus próximos passos'), bt(verTudo ? 'Ver só o que falta' : 'Ver do zero ao 500', () => { verTudo = !verTudo; pintar(); })),
        h('ol', { cl: 'lista', st: { marginTop: '6px' } }, passos.map(linha)),
        sobraPontos(ch, pl.i, lista ? {} : pl.tem),
        fac.length ? [h('h3', {}, 'Façanhas para ir fazendo'), h('ul', { cl: 'pontos' }, fac.map(t => h('li', {}, h('b', {}, t.n), ': ' + t.f)))] : null,
        h('h3', {}, 'Combos grátis'), h('ul', { cl: 'pontos' }, ch.c.map(([n, ids, e]) => h('li', {}, h('b', {}, n), ` (${ids.map(i => S.mapa(ch).m[i] ? S.mapa(ch).m[i].t.n : i).join(' + ')}): ${e}`))),
        h('p', { cl: 'peq fraco', st: { marginTop: '14px' } }, 'A ordem vem de um simulador de caçada em ondas feito com os números da wiki. É estimativa: confirme o XP por hora no Hunt Analyzer (H).')];
    }],
    mercado: ['Mercado', () => [h('div', { cl: 'passo' }, h('div', { cl: 'tit' }, 'A Sentinela não acompanha o mercado'), h('p', { st: { marginTop: '8px' } }, 'Os Termos de Uso do jogo (item 4.5) proíbem extensão que vigie anúncios. Por isso ela não lê o mercado nem avisa sobre itens à venda.')),
      h('h3', {}, 'O próprio jogo já avisa'), h('ul', { cl: 'pontos' }, h('li', {}, 'No Mercado (P) dá para marcar até 10 itens que você procura, com preço máximo e letra mínima. O jogo avisa quando alguém anuncia um deles.'), h('li', {}, 'A estrela do Mercado guarda seus favoritos.'))]],
    mochila: ['Mochila', () => {
      if (!G.bolsa) return [h('h3', {}, 'Ainda não li sua mochila'), h('p', {}, 'Aperte I no jogo para abrir a Mochila. Eu leio tudo sozinha.')];
      const p = planoTime(), meus = time.map(c => c.id), outros = Object.keys(C).filter(k => !meus.includes(k)).sort((a, b) => C[a].n.localeCompare(C[b].n)), so = sobras(), linha = (y, t, cor) => h('li', { cl: 'lin' }, fotoItem(y.x.id), h('div', { cl: 'cresce q-' + I[y.x.id].c }, nomeIt(y.x)), h('span', { cl: 'peq num ' + (cor || 'fraco') }, t));
      const objetivo = id => h('select', { 'aria-label': 'Objetivo de ' + C[id].n, onchange: e => { const { [id]: _, ...r } = G.modoDe; G.modoDe = e.target.value ? { ...r, [id]: e.target.value } : r; salvar('modoDe'); camadaTxt = ''; pintar(true); } }, [['', `Igual ao time (${OBJ[modo()].n})`], ...M.MODOS.map(k => [k, OBJ[k].n]), ['fica', 'Não mexer nele']].map(([v, t]) => { const o = h('option', { value: v }, t); if ((G.modoDe[id] || '') === v) o.selected = true; return o; }));
      return [h('div', { cl: 'cam' }, M.MODOS.map(k => h('button', { type: 'button', 'aria-pressed': String(modo() === k), onclick: () => { if (modo() !== k) trocarModo(k); } }, h('span', { cl: 'tit' }, OBJ[k].n), h('span', { cl: 'peq fraco' }, OBJ[k].d)))),
        h('div', { cl: 'lin quebra' }, p && p.faltam.length ? bt('Ler o time', () => lerTodos(), { cl: 'bt cheio' }) : p && p.passos.length ? bt(`Equipar o time · ${plural(p.passos.length, 'troca', 'trocas')}`, () => equipar(), { cl: 'bt cheio' }) : null, desfazer ? bt('Desfazer', voltar) : null, h('span', { cl: 'peq fraco cresce' }, p && p.faltam.length ? 'Vejo os itens e a árvore de cada campeão. Não troco nada.' : p && p.passos.length ? 'Abre a mochila e faz as trocas abaixo, uma de cada vez.' : 'O time já está com o melhor da mochila.')),
        h('h3', {}, 'Seu time'), meus.map(id => h('section', { cl: 'cartao' }, h('div', { cl: 'lin' }, retrato(id), h('div', { cl: 'cresce' }, h('div', { cl: 'tit' }, C[id].n), h('div', { cl: 'peq fraco' }, `Nível ${nivelDe(id)} · caminho ${C[id].p[caminhoDe(id)].n}`)), objetivo(id)), trocasDe(id, true))),
        blocoBau(), so ? [h('h3', {}, 'O que sobra na mochila'), h('p', { cl: 'peq fraco' }, 'Itens que ninguém do time vai usar agora.' + (so.presos ? ` ${plural(so.presos, 'item trancado ficou', 'itens trancados ficaram')} de fora.` : '')),
          so.guardar.length ? [h('p', { cl: 'verde', st: { marginTop: '10px' } }, h('b', {}, 'Guarde: faz parte da build do time')), h('ul', { cl: 'lista' }, so.guardar.map(y => linha(y, '')))] : null,
          so.trios.length ? [h('p', { cl: 'verde', st: { marginTop: '10px' } }, h('b', {}, 'Junte na Forja: 3 iguais viram 1 melhor')), h('ul', { cl: 'lista' }, so.trios.map(y => linha(y, `${y.n} → ${y.vezes} ${y.vira}${y.certo ? ', não falha' : ', 25% de chance'}`, y.certo ? 'verde' : 'fraco')))] : null,
          so.resto.length ? h('details', {}, h('summary', {}, `Pode vender ou derreter: ${so.resto.length}`), h('ul', { cl: 'lista' }, so.resto.map(y => linha(y, '')))) : null, h('p', { cl: 'peq fraco' }, 'Antes de vender um lendário na loja, veja quanto ele vale no Mercado do jogo.')] : null,
        h('h3', {}, 'Outros campeões'), h('p', { cl: 'peq fraco' }, 'Para quando você trocar o time. Toque em um para ver.'), h('div', { cl: 'campeoes', st: { margin: '8px 0' } }, outros.map(k => h('button', { type: 'button', 'aria-pressed': String(k === outroMoch), 'aria-label': C[k].n, title: C[k].n, onclick: () => { outroMoch = k; pintar(); } }, retrato(k)))), outroMoch && outros.includes(outroMoch) ? h('section', { cl: 'cartao' }, h('div', { cl: 'lin' }, retrato(outroMoch), h('div', { cl: 'tit' }, C[outroMoch].n)), explica(outroMoch)) : null,
        h('p', { cl: 'peq fraco', st: { marginTop: '12px' } }, 'É estimativa minha, feita com os números da wiki. Confirme o farm no Hunt Analyzer (H).')];
    }],
    drops: ['Drops', () => {
      const r = SENT_DROPS.resumo(G.drops, I, Date.now(), S.diaJogo), l = G.drops.filter(x => filtroDrop === 't' || I[x.id].c === filtroDrop), max = r.porChamp.length ? r.porChamp[0][1] : 1, limpa = bt('Apagar histórico', () => { if (limpa.dataset.s) { G.drops = []; salvar('drops'); pintar(true); } else { limpa.dataset.s = 1; limpa.textContent = 'Apagar mesmo?'; } });
      return [h('div', { cl: 'placar' }, [[r.hoje, 'hoje'], [r.semana, 'em 7 dias'], [r.total, 'no total']].map(([n, t]) => h('div', {}, h('b', {}, n), h('span', { cl: 'peq fraco' }, t)))), h('p', { cl: 'fraco' }, r.total ? `Lendários que o jogo avisou com a Sentinela ligada. O último foi ${quandoFoi(r.ultimo)}.` : 'Quando cair um lendário, ele aparece aqui.'),
        r.porChamp.length ? [h('h3', {}, 'Quem mais acha'), h('ul', { cl: 'lista' }, r.porChamp.slice(0, 5).map(([c, n]) => h('li', { cl: 'lin' }, C[c] ? retrato(c) : null, h('div', { cl: 'cresce' }, h('div', {}, C[c] ? C[c].n : c), h('div', { cl: 'barra' }, h('i', { st: { width: n / max * 100 + '%' } }))), h('b', { cl: 'pt' }, n))))] : null,
        h('div', { cl: 'lin quebra', st: { margin: '18px 0 6px' } }, [['l', 'Lendários'], ['e', 'Épicos'], ['t', 'Todos']].map(([k, n]) => bt(n, () => { filtroDrop = k; pintar(true); }, { 'aria-pressed': String(filtroDrop === k) }))),
        l.length ? h('ul', { cl: 'lista' }, l.slice(0, 60).map(x => h('li', { cl: 'lin' }, fotoItem(x.id), h('div', { cl: 'cresce' }, h('div', { cl: 'q-' + I[x.id].c }, `${I[x.id].n} ${x.l}`), h('div', { cl: 'peq fraco' }, [x.c && C[x.c] ? C[x.c].n : '', x.z].filter(Boolean).join(' · '))), h('span', { cl: 'peq fraco num' }, quandoFoi(x.em))))) : h('p', { cl: 'fraco' }, 'Nada nesta lista ainda.'),
        h('div', { cl: 'lin quebra', st: { marginTop: '16px' } }, bt('Ver como é a festa', () => demoFesta()), G.drops.length ? limpa : null),
        h('p', { cl: 'peq fraco', st: { marginTop: '10px' } }, 'Eu leio o cartão que o jogo mostra no canto. Desde 29/12 ele só aparece para letra A ou melhor: os D, C e B vão direto para a mochila e não entram nesta conta. Nas Configurações do jogo, “Avisar item raro” precisa estar em Épico ou melhor, ou em Lendário.')];
    }],
    itens: ['Itens', () => {
      const res = h('div'), listar = () => {
        const q = S.simples(buscaItem), l = Object.keys(I).filter(k => (filtroItem === 'fav' ? G.fav[k] : filtroItem === 't' || I[k].c === filtroItem) && (!q || S.simples(I[k].n + ' ' + I[k].f + ' ' + I[k].a.join(' ')).includes(q))).sort((a, b) => I[a].n.localeCompare(I[b].n));
        res.textContent = ''; res.append(h('p', { cl: 'peq fraco' }, `${l.length} ${l.length === 1 ? 'item' : 'itens'}${l.length > 40 ? ', mostrando 40' : ''}`), h('ul', { cl: 'lista' }, l.slice(0, 40).map(k => {
          const x = I[k], vira = M.VIRA[k], vem = M.VEM[k], quem = Object.values(C).filter(c => c.p.some(p => p.s.includes(k) || vira && p.s.includes(vira) || (p.ini || []).includes(k))).map(c => c.n), dz = x.z && x.z[0];
          return h('li', { cl: 'lin', st: { alignItems: 'flex-start' } }, fotoItem(k), h('div', { cl: 'cresce' }, h('div', { cl: 'q-' + x.c }, x.n, x.f ? h('span', { cl: 'fraco peq' }, '  ' + x.f) : null), h('div', { cl: 'peq' }, x.a.join(' · ')), x.p ? h('div', { cl: 'peq fraco' }, S.textoItem(x.p)) : null, h('div', { cl: 'peq', st: { marginTop: '4px' } }, [vem ? `Vem de ${I[vem].n}: 360 de mana e evoluir na Fonte` : '', vira ? `Vira ${I[vira].n} com 360 de mana, na Fonte` : '', dz ? `Cai a partir de ${dz}` : '', quem.length ? `Usado por ${quem.join(', ')}` : ''].filter(Boolean).join('. '))), estrela(k));
        })));
      };
      listar();
      return [h('input', { type: 'text', value: buscaItem, placeholder: 'Nome, família ou atributo', 'aria-label': 'Buscar item', st: { width: '100%' }, oninput: e => { buscaItem = e.target.value; listar(); } }), h('div', { cl: 'lin quebra', st: { margin: '10px 0' } }, [['l', 'Lendários'], ['e', 'Épicos'], ['b', 'Básicos e botas'], ['fav', 'Favoritos'], ['t', 'Todos']].map(([k, n]) => bt(n, () => { filtroItem = k; pintar(true); }, { 'aria-pressed': String(filtroItem === k) }))), res, h('p', { cl: 'peq fraco' }, 'Atributos da letra A, na faixa em que o item aparece primeiro. Dos Lobos · Azul em diante, cada campo só solta os lendários e épicos da lista dele, em qualquer letra.')];
    }],
    // Todo item pede o nível em que a faixa dele começa.
    jornada: ['Jornada', () => {
      const n = foco ? foco.nivel : 1, id = foco && foco.id, xph = id && G.xph[id], alvo = FAIXAS_IT.filter(x => x > n), daqui = FAIXAS_IT.filter(x => x <= n).pop();
      const falta = a => D.xp[a - 1] - D.xp[Math.min(n, 500) - 1], tb = h('tbody'), encher = v => { tb.textContent = ''; alvo.forEach(a => tb.append(h('tr', {}, h('td', {}, 'Itens da faixa ' + a), h('td', { cl: 'num' }, plural(a - n, 'nível', 'níveis')), h('td', { cl: 'num' }, S.curto(falta(a)) + ' de XP'), h('td', { cl: 'num' }, v ? S.tempo(falta(a) / v * 3600e3) : '—')))); }; encher(xph);
      return [h('h3', {}, 'Quanto falta para cada faixa de item'), foco ? h('p', { cl: 'peq fraco' }, `${C[id].n} está no nível ${n} e já usa itens até a faixa ${daqui}. A dica do item mostra a faixa: “150–200” pede nível 150.`) : null, h('div', { cl: 'lin quebra' }, h('label', { cl: 'lin' }, 'XP por hora', h('input', { type: 'text', value: xph ? S.curto(xph) : '', placeholder: 'ex.: 189 mil', st: { width: '130px' }, onchange: e => { const v = S.numero(e.target.value); if (id && v > 0) { G.xph[id] = v; salvar('xph'); encher(v); } } })), h('span', { cl: 'peq fraco cresce' }, 'Passe o mouse no cartão do campeão que eu leio sozinha.')),
        alvo.length ? h('table', { st: { marginTop: '8px' } }, tb) : h('p', {}, 'Você já usa itens de todas as faixas.'), h('p', { cl: 'peq fraco', st: { marginTop: '6px' } }, 'Conta no ritmo de agora, sem mudança de zona. O tempo real muda quando você sobe de zona.'),
        blocoRitmo(), h('h3', {}, 'O que fazer em cada fase'), T.jornada.map(([a, b, t, l]) => h('div', { cl: n >= b ? 'feito' : '', st: { margin: '0 0 14px' } }, h('div', { cl: 'lin' }, h('b', { cl: n >= a && n < b ? 'verde' : '' }, t), h('span', { cl: 'peq fraco' }, `nível ${a} a ${b - 1}${n >= a && n < b ? ' · você está aqui' : ''}`)), h('ul', { cl: 'pontos' }, l.map(x => h('li', {}, x))))),
        h('h3', {}, 'Zonas'), h('table', {}, h('thead', {}, h('tr', {}, ['Zona', 'Níveis', 'Abre', 'Chefe', 'Seu XP'].map(x => h('th', {}, x)))), h('tbody', {}, S.ZONAS.map(z => h('tr', { cl: S.zonaIdeal(n) === z ? 'aqui' : '' }, h('td', {}, z.n), h('td', { cl: 'num' }, `${z.de}–${z.ate}`), h('td', { cl: 'num' }, z.abre), h('td', {}, z.chefe || '—'), h('td', { cl: 'num' }, n < z.abre ? '—' : S.parteXp(n, z) + '%')))))];
    }],
    forja: ['Forja', () => {
      const sel = (k, ops) => h('select', { onchange: e => { forja[k] = isNaN(+e.target.value) ? e.target.value : +e.target.value; if (forja.para <= forja.de) forja.para = Math.min(10, forja.de + 1); pintar(); } }, ops.map(o => { const e = h('option', { value: o }, typeof o === 'number' ? '+' + o : o); if (forja[k] === o) e.selected = true; return e; }));
      const de = Array.from({ length: 10 }, (_, i) => i), r = S.refinar(forja.l, forja.de, forja.para), a = S.forca(forja.l, forja.r1), b = S.forca(forja.l2, forja.r2), dif = Math.round((a / b - 1) * 100), ess = { D: 'C', SSS: 'SS' }[forja.l] || forja.l;
      return [h('h3', {}, 'Quanto custa refinar'), h('div', { cl: 'lin quebra' }, 'Letra', sel('l', S.LETRAS), 'de', sel('de', de), 'até', sel('para', de.map(x => x + 1).filter(x => x > forja.de))),
        h('div', { cl: 'passo' }, h('div', { cl: 'tit' }, `${S.curto(r.ouro)} de ouro, em média`), h('p', { cl: 'fraco' }, `e umas ${S.n0(r.ess)} essências ${ess}. Atributos sobem de +${S.REFINO[forja.de]}% para +${S.REFINO[forja.para]}%.`)),
        h('table', {}, h('thead', {}, h('tr', {}, ['Nível', 'Chance', 'Ouro médio', 'Essências'].map(x => h('th', {}, x)))), h('tbody', {}, r.passos.map(p => h('tr', {}, h('td', {}, '+' + p.n), h('td', {}, p.chance + '%'), h('td', { cl: 'num' }, S.curto(p.ouro)), h('td', { cl: 'num' }, p.ess.toFixed(1).replace('.', ',')))))),
        h('p', { cl: 'peq fraco', st: { marginTop: '8px' } }, 'Do +7 em diante a falha volta 1 nível; a média já conta o que se refaz.'),
        h('h3', {}, 'Qual item é mais forte?'), h('p', { cl: 'peq fraco' }, 'Mesmo item, na mesma faixa.'), h('div', { cl: 'lin quebra', st: { marginTop: '8px' } }, sel('l', S.LETRAS), sel('r1', [...de, 10]), 'contra', sel('l2', S.LETRAS), sel('r2', [...de, 10])), h('p', { st: { marginTop: '10px' } }, h('b', {}, dif === 0 ? 'Praticamente iguais.' : `${dif > 0 ? forja.l + ' +' + forja.r1 : forja.l2 + ' +' + forja.r2} é ${dif > 0 ? dif : Math.round((b / a - 1) * 100)}% mais forte.`)),
        h('h3', {}, 'Juntar três iguais'), h('table', {}, h('tbody', {}, [['D em C', '100%'], ['C em B', '100%'], ['B em A', '25%'], ['A em S', '8%'], ['S em SS', '3%'], ['SS em SSS', 'até 0,5%']].map(x => h('tr', {}, h('td', {}, x[0]), h('td', {}, x[1]))))), h('p', { cl: 'peq fraco', st: { marginTop: '8px' } }, 'Se falhar, você perde 1 dos 3. Item comprado na Forja, refinado ou com encaixe usado não entra.')];
    }],
    dicas: ['Dicas', () => [T.dicas.map(([t, l]) => [h('h3', {}, t), h('ul', { cl: 'pontos' }, l.map(x => h('li', {}, x)))]), h('h3', {}, 'Teclas'), h('div', { cl: 'lin quebra' }, T.teclas.map(([k, n]) => h('span', {}, h('kbd', {}, k), ' ' + n))),
      h('h3', {}, 'Achou um bug?'), h('p', { cl: 'fraco' }, 'Preencha e copie o texto pronto para o Discord do jogo. Não use o bug: reporte.'), h('div', { st: { display: 'grid', gap: '8px', marginTop: '10px' } }, [['t', 'O que aconteceu'], ['p', 'Como repetir, passo a passo'], ['e', 'O que deveria acontecer']].map(([k, n]) => h('label', {}, n, h('textarea', { value: bug[k], oninput: e => { bug[k] = e.target.value; } }))), bt('Copiar relatório', async e => {
        const b = e.target, t = `**Bug: ${bug.t.split('\n')[0] || '(sem título)'}**\nO que aconteceu: ${bug.t}\nComo repetir: ${bug.p}\nEsperado: ${bug.e}\nCampeão: ${foco ? `${C[foco.id].n} nível ${foco.nivel}, ${foco.zona || foco.estado || 'na Fonte'}` : '-'}\nQuando: ${new Date().toLocaleString('pt-BR')}\nNavegador: ${(navigator.userAgent.match(/Chrome\/\d+/) || ['?'])[0]}`;
        try { await navigator.clipboard.writeText(t); b.textContent = 'Copiado'; } catch (x) { b.textContent = 'Não consegui copiar'; } setTimeout(() => { b.textContent = 'Copiar relatório'; }, 2000);
      })), h('h3', {}, 'Suas anotações'), h('textarea', { value: G.notas, 'aria-label': 'Anotações', oninput: e => { G.notas = e.target.value.slice(0, 5000); salvar('notas'); } })]],
    interface: ['Interface', () => {
      const st = h('p', { cl: 'peq ruim', role: 'status' }), mostra = () => { mostraPainel(); st.textContent = tela.erro(); guardaUi(); }; setTimeout(() => { st.textContent = tela.erro(); });
      return [h('div', { cl: 'passo' }, h('div', { cl: 'tit' }, 'Arrumar com o mouse'), h('p', { cl: 'fraco' }, 'Arraste o mapa, o chat, os campeões e o resto para onde quiser. A Fonte e a caçada guardam lugares diferentes.'), h('div', { cl: 'lin', st: { marginTop: '10px' } }, bt('Começar', () => editar(true), { cl: 'bt cheio' }), bt('Voltar tudo ao normal', () => { G.ui = SENT_TELA.padrao(); mostra(); pintar(); }))), st,
        h('h3', {}, 'Campeões do time'), h('div', { cl: 'cam' }, [['jogo', 'Do jogo', 'Como o jogo mostra'], ['coluna', 'Em pé', 'Um em cima do outro'], ['linha', 'Deitado', 'Um ao lado do outro']].map(([k, n, d]) => h('button', { type: 'button', 'aria-pressed': String(G.ui.time === k), onclick: () => { G.ui = { ...G.ui, time: k }; mexe('time', { f: [0, 0], c: [0, 0] }); mostra(); pintar(); } }, h('span', { cl: 'tit' }, n), h('span', { cl: 'peq fraco' }, d)))),
        h('p', { cl: 'peq fraco' }, 'Em pé ou deitado, a lista procura sozinha um lugar sem cobrir o menu nem o mapa. Se quiser outro, use os controles abaixo.'),
        [['dy', 'Mais para cima ou para baixo', SENT_TELA.ALTO, 'acima', 'abaixo'], ['dx', 'Mais para os lados', SENT_TELA.LADO, 'à esquerda', 'à direita']].map(([k, n, m, a, b]) => { const max = Math.floor(Math.min(m, k === 'dy' ? innerHeight : innerWidth) / 10) * 10, diz = v => v ? `${Math.abs(v)} ${v < 0 ? a : b}` : 'normal', v = h('b', { cl: 'num ouro largo' }, diz(G.ui[k])), i = h('input', { type: 'range', min: -max, max, step: 5, value: G.ui[k], 'aria-label': n, oninput: e => poe(+e.target.value) }), poe = x => { x = Math.max(-max, Math.min(max, x)); i.value = x; v.textContent = diz(x); G.ui = { ...G.ui, [k]: x }; mostra(); }; return h('div', { cl: 'cfg' }, h('span', {}, n), h('span', { cl: 'lin quebra fimDir' }, bt(k === 'dy' ? '↑' : '←', () => poe(G.ui[k] - 10), { 'aria-label': k === 'dy' ? 'Subir' : 'Para a esquerda' }), i, bt(k === 'dy' ? '↓' : '→', () => poe(G.ui[k] + 10), { 'aria-label': k === 'dy' ? 'Descer' : 'Para a direita' }), v)); }),
        h('h3', {}, 'Tamanho'),
        Object.keys(P).map(k => { const x = SENT_TELA.de(G.ui, k), v = h('b', { cl: 'num ouro' }, x.t + '%'); return h('div', { cl: 'cfg' }, h('span', {}, P[k].n, h('small', {}, P[k].d)), h('span', { cl: 'lin quebra fimDir' }, h('input', { type: 'range', min: P[k].min, max: P[k].max, step: 5, value: x.t, disabled: x.o, 'aria-label': 'Tamanho: ' + P[k].n, oninput: e => { v.textContent = e.target.value + '%'; mexe(k, { t: +e.target.value }); mostra(); } }), v, P[k].esconde ? bt(x.o ? 'Mostrar' : 'Esconder', () => { mexe(k, { o: !x.o }); mostra(); pintar(); }) : null)); }),
        (() => { const x = SENT_TELA.de(G.ui, 'mapa'), v = h('b', { cl: 'num ouro' }, x.a + '%'); return h('label', { cl: 'cfg' }, h('span', {}, 'Força do minimapa', h('small', {}, 'Menor deixa ver o jogo por trás dele')), h('span', { cl: 'lin' }, h('input', { type: 'range', min: 20, max: 100, step: 5, value: x.a, oninput: e => { v.textContent = e.target.value + '%'; mexe('mapa', { a: +e.target.value }); mostra(); } }), v)); })(),
        h('p', { cl: 'peq fraco', st: { marginTop: '12px' } }, 'A mudança aparece na hora e fica salva neste navegador.')];
    }],
    chat: ['Chat', () => {
      const c = G.chat, muda = (k, v) => { G.chat = SENT_CHAT.limpar({ ...G.chat, [k]: v }); chat.passar(G.chat); clearTimeout(chatSalva); chatSalva = setTimeout(() => salvar('chat'), 250); };
      const barra = (k, n, d, min, max) => { const v = h('b', { cl: 'num ouro' }, c[k] + '%'); return h('label', { cl: 'cfg' }, h('span', {}, n, h('small', {}, d)), h('span', { cl: 'lin' }, h('input', { type: 'range', min, max, step: 5, value: c[k], oninput: e => { v.textContent = e.target.value + '%'; muda(k, +e.target.value); } }), v)); }, liga = (k, n, d) => h('label', { cl: 'cfg' }, h('span', {}, n, h('small', {}, d)), h('input', { type: 'checkbox', checked: c[k], onchange: e => muda(k, e.target.checked) }));
      const area = (k, n, d, ph) => h('label', { cl: 'campo' }, h('span', {}, n, h('small', {}, d)), h('textarea', { value: c[k], placeholder: ph, oninput: e => muda(k, e.target.value) }));
      return [h('h3', {}, 'Leitura'), barra('letra', 'Tamanho da letra', 'Só das mensagens', 80, 160), barra('apagado', 'Força quando o mouse está fora', 'Menor deixa ver o jogo por trás. Passe o mouse e ele volta inteiro', 20, 100), liga('semDrop', 'Esconder avisos de drop', 'As linhas “Fulano conseguiu…” dos outros jogadores'),
        h('h3', {}, 'Palavras'), area('destacar', 'Destacar', 'Separe com vírgula. Vale nome de item, de amigo ou do que você quer comprar', 'ex.: vendo mejai, força do vendaval'), liga('avisar', 'Avisar quando alguém falar', 'Só no canal que estiver aberto no chat, porque é o único que o jogo mostra'), area('esconder', 'Esconder mensagens com', 'Some só na sua tela', 'ex.: spoiler, política'),
        h('p', { cl: 'peq fraco', st: { marginTop: '12px' } }, 'Para mover ou aumentar a caixa inteira, use Interface. Não leio nem envio suas conversas para lugar nenhum.')];
    }],
    apoie: ['Apoie o dev', () => {
      const NS = 'http://www.w3.org/2000/svg', svg = document.createElementNS(NS, 'svg'), p = document.createElementNS(NS, 'path'); svg.setAttribute('viewBox', '0 0 33 33'); svg.setAttribute('shape-rendering', 'crispEdges'); svg.setAttribute('role', 'img'); svg.setAttribute('aria-label', 'QR code de livepix.gg/vortexsay'); p.setAttribute('d', QR_PIX); p.setAttribute('fill', '#0b1222'); svg.append(p);
      return [h('div', { cl: 'apoie' }, h('div', { cl: 'qr' }, svg), h('div', { cl: 'cresce' }, h('h2', {}, 'Apoie o dev'),
        h('p', {}, 'A Sentinela é grátis e continua grátis. Se ela te ajudou, você pode mandar um Pix pelo LivePix.'),
        h('p', { cl: 'fraco' }, 'Aponte a câmera do celular para o QR code ou abra a página.'),
        h('div', { cl: 'lin quebra' }, h('a', { cl: 'bt cheio', href: 'https://livepix.gg/vortexsay', target: '_blank', rel: 'noopener noreferrer' }, 'Abrir o LivePix'), bt('Copiar o endereço', async e => { try { await navigator.clipboard.writeText('https://livepix.gg/vortexsay'); e.target.textContent = 'Copiado'; } catch (x) { e.target.textContent = 'livepix.gg/vortexsay'; } })),
        h('p', { cl: 'peq fraco' }, 'livepix.gg/vortexsay. É opcional e não libera nada a mais. Este convite só aparece aqui, nunca por cima do jogo.')))];
    }],
    ajustes: ['Ajustes', () => {
      const liga = (k, n, d) => h('label', { cl: 'cfg' }, h('span', {}, n, d ? h('small', {}, d) : null), h('input', { type: 'checkbox', checked: G.cfg[k], onchange: e => { G.cfg[k] = e.target.checked; salvar('cfg'); } }));
      const num = (k, n, d, min, max) => h('label', { cl: 'cfg' }, h('span', {}, n, d ? h('small', {}, d) : null), h('input', { type: 'number', value: G.cfg[k], min, max, st: { width: '120px' }, onchange: e => { const v = Math.max(min, Math.min(max, Math.round(+e.target.value) || min)); G.cfg[k] = v; e.target.value = v; salvar('cfg'); } }));
      const escolha = (k, n, d, l) => h('label', { cl: 'cfg' }, h('span', {}, n, d ? h('small', {}, d) : null), h('select', { onchange: e => { G.cfg[k] = e.target.value; salvar('cfg'); raiz.dataset.cor = G.cfg.cor; } }, l.map(([v, t]) => { const o = h('option', { value: v }, t); if (G.cfg[k] === v) o.selected = true; return o; })));
      const st = h('p', { cl: 'peq', role: 'status' });
      return [h('h3', {}, 'Avisos'), liga('avisoWindows', 'Notificações no Windows', 'Aparecem quando o jogo não está na tela. Desligado: só dentro do jogo'), liga('som', 'Som nos avisos do Windows'),
        h('div', { cl: 'lin quebra', st: { margin: '10px 0' } }, [['Testar no jogo', false], ['Testar no Windows', true]].map(([nome, sistema]) => bt(nome, async () => { st.textContent = 'Enviando…'; const r = await avisar('a:teste:' + Date.now(), 'Aviso de teste', 'É assim que a Sentinela avisa.', null, 'agora', sistema); st.textContent = r && r.noJogo ? 'Apareceu aqui no jogo.' : r && r.ok ? 'Enviada ao Windows. Se não apareceu, libere o navegador nas notificações do Windows e desligue o Não incomodar.' : 'Falhou: ' + (r && r.erro || 'sem resposta'); }))), st,
        h('p', { cl: 'peq fraco' }, 'A Sentinela não avisa sobre o mercado: os Termos de Uso do jogo proíbem.'),
        h('h3', {}, 'Quando cair um lendário'), escolha('festa', 'Festa na tela', 'Mostra o item, quem achou e o que fazer com ele', [['grande', 'Grande'], ['pequena', 'Pequena'], ['nao', 'Desligada']]), escolha('festaMin', 'A partir da letra', 'Desde 29/12 o jogo só avisa épicos e lendários de letra A ou melhor', S.LETRAS.map(l => [l, l])), liga('festaEpico', 'Festejar épicos também'), liga('festaSom', 'Musiquinha da Sentinela', 'O jogo já tem o som dele em Configurações'), h('div', { cl: 'lin', st: { margin: '10px 0' } }, bt('Ver como fica', () => demoFesta())),
        h('h3', {}, 'Visual'), escolha('cor', 'Cor da Sentinela', '', [['ouro', 'Dourado'], ['azul', 'Azul'], ['lilas', 'Lilás'], ['coral', 'Coral']]),
        h('h3', {}, 'Caçada'), liga('faxina', 'Mostrar o que vender no Lojista', '$ = pode vender. ? = veja o preço antes'), liga('marcarArvore', 'Marcar o próximo talento na árvore', 'Números 1, 2 e 3 por cima da árvore do jogo'), liga('marcarMochila', 'Mostrar as trocas na mochila', 'Número verde no que entra, vermelho no que sai'), liga('atributos', 'Mostrar os atributos na mochila', 'Embaixo do boneco, com o que muda em cada troca'), liga('xpTela', 'Mostrar o XP por hora na tela', 'Do campeão em foco, sem abrir o Hunt Analyzer. Arraste para mover'), liga('ouroTela', 'Mostrar o ouro por hora na tela', 'Soma de todos os campeões que estão caçando. Arraste para mover'), liga('attrTela', 'Mostrar os atributos na tela', 'Ataque, poder, defesas e mais, ao vivo. Arraste para mover, clique para ver todos'), liga('contar', 'Contar esta Sentinela no número online', 'Manda um número sorteado, trocado todo dia. Nada da sua conta nem do jogo'), liga('avisoPontos', 'Lembrar de pontos livres'), liga('avisoCaca', 'Avisar quando um campeão parar'), liga('avisoPocao', 'Avisar poção acabando'), num('pocaoMin', 'Avisar com menos de', 'poções de vida', 1, 9999), liga('avisoDia', 'Avisar a virada do dia (6h)'),
        h('h3', {}, 'Cópia de segurança'), h('div', { cl: 'lin quebra' }, bt('Copiar meus ajustes', async e => { const { cfg, fav, caminho, modoDe, notas, ui, chat } = G; try { await navigator.clipboard.writeText(JSON.stringify({ sentinela: 1, cfg, fav, caminho, modoDe, notas, ui, chat })); e.target.textContent = 'Copiado'; } catch (x) { e.target.textContent = 'Não consegui copiar'; } }), h('input', { type: 'text', placeholder: 'Cole aqui para restaurar', 'aria-label': 'Restaurar ajustes', cl: 'cresce', onchange: e => { try { const j = JSON.parse(e.target.value); if (j.sentinela !== 1) throw 0; aplicar(j); salvar('cfg', 'fav', 'caminho', 'modoDe', 'notas', 'ui', 'chat'); pintar(true); } catch (x) { e.target.value = ''; e.target.placeholder = 'Texto inválido'; } } })),
        h('p', { cl: 'peq fraco', st: { marginTop: '16px' } }, 'A Sentinela lê a tela e muda o visual dela. Só mexe nos itens quando você aperta Equipar, Ler o time ou Desfazer. Com a mochila aberta, ela abre a janela Atributos (V) atrás. Não compra, não vende, não gasta pontos. Para fora, só vai um número sorteado que conta quantas Sentinelas estão abertas, e dá para desligar aqui em cima.')];
    }]
  };
  function aplicar(j) {
    if (j.cfg) { G.cfg = S.limpaCfg(PADRAO, j.cfg); }
    if (j.fav && typeof j.fav === 'object') G.fav = Object.fromEntries(Object.keys(j.fav).filter(k => I[k] && j.fav[k]).map(k => [k, 1]));
    if (j.caminho && typeof j.caminho === 'object') G.caminho = Object.fromEntries(Object.entries(j.caminho).filter(([k, v]) => C[k] && [0, 1, 2].includes(v)));
    if (j.modoDe && typeof j.modoDe === 'object') G.modoDe = Object.fromEntries(Object.entries(j.modoDe).filter(([k, v]) => C[k] && (v === 'fica' || M.MODOS.includes(v))));
    if (j.ui) G.ui = SENT_TELA.limpar(j.ui); if (j.chat) G.chat = SENT_CHAT.limpar(j.chat); for (const [k, l] of [['modoMoch', M.MODOS], ['huntMeta', ['xp', 'ouro', 'itens']], ['festa', ['grande', 'pequena', 'nao']], ['festaMin', S.LETRAS], ['cor', ['ouro', 'azul', 'lilas', 'coral']]]) if (!l.includes(G.cfg[k])) G.cfg[k] = PADRAO[k]; raiz.dataset.cor = G.cfg.cor;
    if (typeof j.notas === 'string') G.notas = j.notas;
  }
  const FAIXAS_IT = [1, 20, 50, 100, 150, 200, 250, 300, 350, 400, 450, 500];
  const FIGURA = { agora: 'compass', guia: 'quest_marker', hunts: 'sword', tiers: 'trophy', build: 'bolt', mercado: 'scales', mochila: '/ui/icons/bag.png', drops: 'star', itens: 'album', jornada: 'world_map', forja: 'anvil', dicas: 'question', interface: 'scroll_icon', dormir: 'moon', redistribuir: 'campfire', topo: 'pass', simular: 'search', chat: 'chat', ajustes: 'gear', apoie: 'heart' };
  const figura = k => h('img', { cl: 'fig', src: FIGURA[k][0] === '/' ? FIGURA[k] : `/ui/qw/Icons/${FIGURA[k]}.png`, alt: '' });
  const ir = k => { limparBusca(); aba = k; pintar(true); mover(corpo, [{ opacity: .3 }, { opacity: 1 }], 160); };
  const GRUPOS = [['Caçada', ['agora', 'guia', 'hunts', 'dormir']], ['Campeões', ['build', 'simular', 'topo', 'redistribuir', 'tiers']], ['Itens', ['mochila', 'itens', 'drops', 'forja']], ['Guia', ['jornada', 'dicas', 'mercado']], ['Sentinela', ['interface', 'chat', 'ajustes', 'apoie']]], botoes = {};
  menu.append(...GRUPOS.map(([n, l]) => h('div', { cl: 'grupo', role: 'group', 'aria-label': n }, h('span', { cl: 'gt', 'aria-hidden': 'true' }, n), l.map(k => botoes[k] = h('button', { type: 'button', title: TELAS[k][0], onclick: () => ir(k) }, figura(k), h('span', {}, TELAS[k][0]))))));
  function pintar(topoDaTela) {
    if (!aberto) return;
    const y = corpo.scrollTop, abertos = topoDaTela ? null : new Set([...corpo.querySelectorAll('details[open]>summary')].map(x => x.textContent.replace(/\d+/g, '')));
    for (const k in botoes) { const b = botoes[k], eu = k === aba && !busca; if (eu !== (b.getAttribute('aria-current') === 'page')) { if (eu) { b.setAttribute('aria-current', 'page'); b.scrollIntoView({ block: 'nearest' }); } else b.removeAttribute('aria-current'); } }
    sub.textContent = ''; if (foco) sub.append(retrato(foco.id), h('span', {}, `${C[foco.id].n} Nv ${foco.nivel}`)); raiz.dataset.cor = G.cfg.cor;
    let f; try { f = busca.trim() ? telaBusca() : TELAS[aba][1](); } catch (e) { console.error('[Sentinela]', e); f = [h('p', { cl: 'ruim' }, 'Esta tela falhou ao abrir. As outras continuam funcionando.'), h('p', { cl: 'peq fraco' }, String(e && e.message))]; }
    const at = sombra.activeElement, nomeDe = x => x.tagName + '|' + (x.getAttribute('aria-label') || x.textContent).replace(/\d+/g, ''), FOCA = 'button,a[href],input,select,summary', antes = at && corpo.contains(at) ? { n: nomeDe(at), i: [...corpo.querySelectorAll(FOCA)].filter(x => nomeDe(x) === nomeDe(at)).indexOf(at) } : null;
    corpo.textContent = ''; corpo.append(...[f].flat(9).filter(Boolean)); if (abertos && abertos.size) for (const x of corpo.querySelectorAll('details>summary')) if (abertos.has(x.textContent.replace(/\d+/g, ''))) x.parentNode.open = true;
    if (antes) { const x = [...corpo.querySelectorAll(FOCA)].filter(e => nomeDe(e) === antes.n)[antes.i]; if (x && !x.disabled) x.focus({ preventScroll: true }); }
    corpo.scrollTop = topoDaTela ? 0 : y; assinatura = assinar();
  }
  let assinatura = '';
  const assinar = () => [aba, planoN, aba === 'topo' ? Object.values(G.topo).map(x => x && x.em + ':' + x.l.filter(y => y.d).length).join() + JSON.stringify(G.copiada) : aba === 'simular' ? time.map(chaveSim).join() : '', foco && foco.id, foco && foco.nivel, livres, foco && JSON.stringify(G.arv[foco.id]), time.map(c => c.id + c.nivel + c.zona + c.cacando).join(), ['mochila', 'guia', 'build'].includes(aba) ? bolsaTxt + poderV + pocoes + JSON.stringify([G.bau && G.bau.em, G.sessao, G.hunt, G.arv]) + JSON.stringify([G.veste, G.modoDe]) + modo() + !!desfazer : '', aba === 'hunts' || aba === 'agora' ? JSON.stringify([Object.values(G.hunt).map(x => x.em), G.real, G.sessao, G.fixa, bolsaTxt.length]) : '', aba === 'drops' || aba === 'agora' ? G.drops.length + '/' + (G.lota ? G.lota.u : '') + G.nov + !!G.volta : '', aba === 'dormir' ? [pocoes, bolsaTxt.length, G.lota && G.lota.u].join() : '', aba === 'redistribuir' ? bolsaTxt.length : ''].join('|');

  // ---------- relógio ----------
  let ultimoDia = S.diaJogo(Date.now());
  // A extensão foi recarregada e esta página ficou com a versão antiga, que não lê mais nada. Some com os números parados e avisa até a pessoa recarregar.
  function parou() {
    aberto = false; for (const e of [painel, xpEl, ouEl, stEl]) e.hidden = true; toasts.textContent = '';
    toasts.append(h('div', { cl: 'toast', role: 'status' }, h('div', { cl: 'cresce' }, h('div', { cl: 'tit' }, 'Sentinela atualizada'), h('div', { cl: 'peq' }, 'Falta recarregar o jogo para ela voltar.')), bt('Recarregar', () => location.reload()), h('button', { cl: 'x', type: 'button', 'aria-label': 'Fechar aviso', onclick: () => { toasts.textContent = ''; } }, '×')));
  }
  function tique() {
    if (!vivo) return;
    if (!ok()) { vivo = false; clearInterval(t1); clearInterval(t2); marcas.textContent = ''; camada.textContent = ''; faxCamada.textContent = ''; atrCamada.textContent = ''; olheiro.disconnect(); if (edicao) edicao.remove(); parou(); return; }
    if (!host.isConnected) document.documentElement.append(host);
    try { lerTela(); } catch (e) { xpEl.hidden = ouEl.hidden = true; console.error('[Sentinela] leitura', e); }
    const at = sombra.activeElement, digitando = at && /^(INPUT|TEXTAREA|SELECT)$/.test(at.tagName);
    if (aberto && !digitando && assinar() !== assinatura) pintar();
    const dia = S.diaJogo(Date.now()); if (dia !== ultimoDia) { ultimoDia = dia; if (lider && G.cfg.avisoDia) avisar('a:dia', 'O dia virou', 'Missões, prêmio diário e voto liberados.', null, 'agora'); }
    vigiarDrops(); proximaFesta(); anotarNivel();
  }
  let t1, t2;
  chrome.runtime.onMessage.addListener(m => { if (m && m.t === 'abrir') abrir(true, TELAS[m.aba] ? m.aba : 'agora'); else if (m && m.t === 'alternar') abrir(!aberto); else if (m && m.t === 'toast') toast(String(m.titulo), String(m.texto), I[m.item] ? m.item : null, TELAS[m.ir] ? m.ir : null); });
  chrome.storage.onChanged.addListener((mud, area) => { if (area !== 'local') return; for (const k in mud) if (k in G && mud[k].newValue !== undefined && (mud[k].newValue !== null || k === 'volta')) { const e = ecos[k], pos = e ? e.indexOf(JSON.stringify(mud[k].newValue)) : -1; if (pos >= 0) { e.splice(0, pos + 1); continue; } if (k === 'ui' && edicao) continue; const n = mud[k].newValue; G[k] = k === 'ui' ? SENT_TELA.limpar(n) : k === 'chat' ? SENT_CHAT.limpar(n) : n; } });
  chrome.storage.local.get(Object.keys(G)).then(g => {
    for (const k of ['arv', 'topo', 'copiada', 'hunt', 'real', 'xph', 'oph', 'lista', 'pos', 'bolsa', 'veste', 'faixas', 'gemas', 'gole', 'lota', 'poder', 'bau', 'sessao', 'nov', 'atr', 'hist', 'marco', 'volta', 'golpe', 'fixa', 'sono', 'junta', 'xpm', 'our', 'conta']) if (g[k]) G[k] = g[k]; if (g.base !== 241) { G.bolsa = null; G.faixas = {}; G.base = 241; if (g.bolsa || g.faixas) salvar('bolsa', 'faixas'); salvar('base'); } /* leituras antigas podiam ter o nível errado */
    if (g.patch !== PATCH) { for (const k of ['poder', 'hunt', 'real', 'xph', 'oph', 'sessao', 'fixa', 'topo', 'atr']) { G[k] = {}; delete g[k]; } G.xpm = G.our = G.volta = null; G.patch = PATCH; salvar('patch', 'poder', 'hunt', 'real', 'xph', 'oph', 'sessao', 'fixa', 'topo', 'atr', 'xpm', 'our', 'volta'); }
    for (const id in G.sessao) for (const z in G.sessao[id]) if (G.sessao[id][z].xp < 100) { delete G.sessao[id][z]; salvar('sessao'); } // até a 2.6, "1,3 mi" era lido como 1
    for (const id in G.hunt) for (const z in (G.hunt[id] || {}).z || {}) { const l = G.hunt[id].z[z].l; if (l) for (const k in l) if (I[k] && !(I[k].z || []).includes(z)) delete l[k]; } // 30/12: cada campo passou a ter a própria lista de itens
    G.drops = SENT_DROPS.limpar(g.drops, I); if (!Object.keys(g).length) { G.nov = VERSAO; salvar('nov'); } aplicar(g); soltarFixados();
    for (const id in G.xpm || {}) { const x = G.xpm[id]; if (x && Array.isArray(x.l) && x.l.length && Array.isArray(x.g) && Date.now() - x.em < 600e3) xpH[id] = x; } if (G.our && Array.isArray(G.our.l) && G.our.l.length) ouM = G.our; // F5 não recomeça a medida
    document.documentElement.append(host); arrumar();
    // Com duas abas do jogo abertas, só uma lê o mercado e avisa.
    navigator.locks.request('sentinela', () => { lider = true; return new Promise(() => {}); }).catch(() => { lider = true; });
    tique(); t1 = setInterval(tique, 1000); t2 = setInterval(() => { try { mostrarStats(); } catch (e) { stEl.hidden = true; console.error('[Sentinela] números', e); } try { if (!obra && (tituloMoch() !== titVisto || bonecoMudou())) lerMochila(); } catch (e) { console.error('[Sentinela] mochila', e); } try { marcar(); } catch (e) { marcas.textContent = ''; } try { if (!segura) tela.aplicar(G.ui); if (edicao) desenharEdicao(); } catch (e) { console.error('[Sentinela] interface', e); } try { chat.passar(G.chat); } catch (e) { console.error('[Sentinela] chat', e); } try { marcarLoja(); } catch (e) { faxCamada.textContent = ''; faxTxt = ''; console.error('[Sentinela] lojista', e); } try { desenharAtr(); } catch (e) { atrCamada.textContent = ''; atrTxt = ''; console.error('[Sentinela] atributos', e); } try { marcarMochila(); olharDica(); } catch (e) { camada.textContent = ''; console.error('[Sentinela] mochila', e); } }, 250);
  });
})();

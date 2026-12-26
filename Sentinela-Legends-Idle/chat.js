// Deixa o chat do jogo mais fácil de ler. Só enfeita e esconde nesta tela: não escreve nem manda nada.
var SENT_CHAT = (() => {
  'use strict';
  const PADRAO = { letra: 100, apagado: 100, semDrop: false, destacar: '', esconder: '', avisar: true };
  const simples = s => String(s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
  const palavras = t => [...new Set(simples(t).split(/[,;\n]/).map(x => x.trim()).filter(x => x.length > 1))].slice(0, 40);
  // Palavra inteira: "ana" não acende em "banana". Aceita frases.
  const bate = (texto, lista) => { const t = simples(texto); return lista.find(p => { for (let i = t.indexOf(p); i >= 0; i = t.indexOf(p, i + 1)) if (!/[a-z0-9]/.test(t[i - 1] || ' ') && !/[a-z0-9]/.test(t[i + p.length] || ' ')) return true; return false; }) || null; };
  function limpar(c) { const o = { ...PADRAO }; if (c && typeof c === 'object') for (const k in PADRAO) if (typeof c[k] === typeof PADRAO[k]) o[k] = c[k]; o.letra = Math.max(80, Math.min(160, o.letra || 100)); o.apagado = Math.max(20, Math.min(100, o.apagado || 100)); o.destacar = o.destacar.slice(0, 600); o.esconder = o.esconder.slice(0, 600); return o; }
  const css = c => `
.ch-line[data-snt~="alvo"]{background:#e2b2542e!important;box-shadow:inset 3px 0 0 #e2b254!important}
.ch-line[data-snt~="some"]{display:none!important}
.ch-line[data-snt~="mudo"] .ch-text{display:none!important}
${c.semDrop ? '.ch-log .ch-line.is-notice:has(.is-drop){display:none!important}' : ''}
${c.letra !== 100 ? `.ch-log .ch-line{zoom:${c.letra / 100}}` : ''}
${c.apagado < 100 ? `.ch-box{transition:opacity .15s}.ch-box:not(:hover):not(:focus-within){opacity:${c.apagado / 100}!important}` : ''}`;
  function criar(aoAchar) {
    const folha = document.createElement('style'), feitos = new WeakMap(); let txt = null, conf = '', dest = [], esc = [], canal = null, maior = 0;
    function dono(li) { for (let e = li; e; e = e.previousElementSibling) { const n = e.querySelector('.ch-name'); if (n) return n.textContent.trim(); if (!e.classList.contains('is-grouped')) break; } return ''; }
    function passar(c) {
      const t = css(c); if (t !== txt || !folha.isConnected) { txt = t; folha.textContent = t; (document.head || document.documentElement).append(folha); }
      const k = c.destacar + '|' + c.esconder, mudou = k !== conf; if (mudou) { conf = k; dest = palavras(c.destacar); esc = palavras(c.esconder); }
      const log = document.querySelector('.ch-box .ch-log'); if (!log) { canal = null; return; }
      const aba = (document.querySelector('.ch-tab.is-active') || {}).textContent || '', chegou = canal === aba, antes = maior; canal = aba; if (!chegou) maior = 0;
      for (const li of log.children) {
        const mid = +li.dataset.mid || 0; if (mid > maior) maior = mid;
        const n = li.querySelector('.ch-text'), s = mid + '|' + (n ? n.textContent : '') + '|' + (li.nextElementSibling ? li.nextElementSibling.className : ''); if (!mudou && feitos.get(li) === s) continue;
        const primeira = !feitos.has(li); feitos.set(li, s); if (!n || !li.classList.contains('is-app')) { li.removeAttribute('data-snt'); continue; }
        const meu = li.classList.contains('is-mine'), a = !meu && dest.length ? bate(n.textContent, dest) : null, e = !meu && !a && esc.length && bate(n.textContent, esc);
        // a primeira de um bloco carrega o nome de quem falou: some só o texto, para o resto não parecer de outra pessoa
        const cabeca = e && !li.classList.contains('is-grouped') && li.nextElementSibling && li.nextElementSibling.classList.contains('is-grouped');
        const v = a ? 'alvo' : e ? (cabeca ? 'mudo' : 'some') : ''; if (v) li.setAttribute('data-snt', v); else li.removeAttribute('data-snt');
        if (a && primeira && chegou && antes && mid > antes && c.avisar) aoAchar({ mid, palavra: a, quem: dono(li), texto: n.textContent.trim().slice(0, 160) });
      }
    }
    return { passar };
  }
  return { PADRAO, limpar, palavras, bate, css, criar };
})();
if (typeof module !== 'undefined') module.exports = SENT_CHAT;

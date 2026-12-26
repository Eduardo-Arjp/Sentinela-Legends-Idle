// Lê o cartão que o jogo mostra no canto quando cai um item seu. Só leitura: guarda o que caiu e faz as contas.
var SENT_DROPS = (() => {
  'use strict';
  const LETRA = /^(SSS|SS|S|A|B|C|D)$/, JUNTOS = 12000;
  // Cartão do jogo: rosto do campeão, foto, nome e letra do item.
  function lerCartao(e, I, porNome, simples) {
    const foto = e.querySelector('img[src*="/items/"]'), m = foto && /\/items\/([a-z0-9-]+)\.png/.exec(foto.getAttribute('src') || '');
    const nome = [...e.querySelectorAll('b')].map(b => porNome[simples(b.textContent)]).find(Boolean), id = m && I[m[1]] ? m[1] : nome; if (!id) return null;
    const l = [...e.querySelectorAll('b,span')].map(b => b.textContent.trim()).find(t => LETRA.test(t)); if (!l) return null;
    const r = e.querySelector('img[src*="/portraits/"]'), c = r && /\/portraits\/([a-z-]+)\.png/.exec(r.getAttribute('src') || '');
    return { id, l, c: c ? c[1] : '' };
  }
  // O jogo pode redesenhar o mesmo cartão: o mesmo item, do mesmo campeão, em seguida, conta uma vez.
  const repetido = (lista, d) => lista.some(x => x.id === d.id && x.l === d.l && x.c === d.c && Math.abs(d.em - x.em) < JUNTOS);
  const limpar = (l, I) => (Array.isArray(l) ? l : []).filter(x => x && I[x.id] && LETRA.test(x.l) && x.em > 0).slice(0, 400);
  function resumo(lista, I, agora, dia) {
    const l = lista.filter(x => I[x.id].c === 'l'), hoje = dia(agora), porChamp = {}, porLetra = {};
    for (const x of l) { if (x.c) porChamp[x.c] = (porChamp[x.c] || 0) + 1; porLetra[x.l] = (porLetra[x.l] || 0) + 1; }
    return { total: l.length, hoje: l.filter(x => dia(x.em) === hoje).length, semana: l.filter(x => agora - x.em < 7 * 864e5).length, ultimo: l.length ? Math.max(...l.map(x => x.em)) : 0, porChamp: Object.entries(porChamp).sort((a, b) => b[1] - a[1]), porLetra };
  }
  return { lerCartao, repetido, limpar, resumo };
})();
if (typeof module !== 'undefined') module.exports = SENT_DROPS;

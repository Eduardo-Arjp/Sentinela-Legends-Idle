// Contas pesadas do motor, fora da página do jogo para não travar nada. Recebe pedidos do painel e devolve números.
const SENT_OFICINA = (() => {
  const M = SENT_MOTOR, X = SENT_DECIFRA, D = SENT_DADOS, I = D.itens, C = D.champs;
  const FAIXAS = [1, 20, 50, 100, 150, 200, 250, 300, 350, 400, 450, 500], faixa = n => FAIXAS.filter(f => f <= n).pop() || 1, LETRAS = ['D', 'C', 'B', 'A', 'S', 'SS', 'SSS'];
  const limpaItens = (l, n) => (Array.isArray(l) ? l : []).filter(x => x && I[x[0]] && LETRAS.includes(x[1])).slice(0, 7).map(x => [x[0], x[1], Math.max(0, Math.min(10, +x[2] || 0)), FAIXAS.includes(+x[3]) ? +x[3] : faixa(n), Array.isArray(x[4]) ? x[4] : []]);
  const limpaArv = (c, a) => { const T = {}; C[c].p.forEach(p => p.t.forEach(t => T[t.i] = t.l)); T.root = 10; return Object.fromEntries(Object.entries(a || {}).filter(([i, r]) => T[i] && r > 0).map(([i, r]) => [i, Math.min(T[i], Math.round(r))])); };
  const arruma = q => { if (!q || !C[q.champ]) throw new Error('campeão'); const nivel = Math.max(1, Math.min(500, Math.round(+q.nivel) || 1)), zona = M.MUNDO[q.zona] ? q.zona : Object.keys(M.MUNDO).filter(z => M.MUNDO[z].de <= nivel && M.MUNDO[z].tipo === 'selva').sort((a, b) => M.MUNDO[b].de - M.MUNDO[a].de)[0] || 'Rota Inferior'; return { champ: q.champ, nivel, zona, itens: limpaItens(q.itens, nivel), arv: limpaArv(q.champ, q.arv) }; };
  function caca(q, horas, sementes) {
    const z = M.zona(q.zona, q.champ, q.nivel), r = M.simula({ ...M.monta(q.champ, { nivel: q.nivel, itens: q.itens, arv: q.arv }), ...z, horas, sementes, junta: q.champ === 'sion' ? 72000 : 0 });
    const v = 1 - Math.min(.5, r.mortes * .03); return { abates: r.abates * v, xp: r.xp * z.zona.medio * v, ouro: r.abates * z.zona.ouro * v, mortes: r.mortes, luta: r.luta, dano: r.dano.map(x => x / (r.dps || 1)) };
  }
  const OPS = {
    caca: q => q.lista.slice(0, 40).map(x => caca(arruma(x), q.horas || 1, q.sementes || 4)),
    zonas: q => { const a = arruma(q), l = Object.keys(M.MUNDO).filter(z => M.MUNDO[z].de <= a.nivel && M.MUNDO[z].ate >= a.nivel - 60); return l.map(z => ({ z, ...caca({ ...a, zona: z }, .5, 3) })).sort((x, y) => y.xp - x.xp); },
    // quanto cada item vale hoje, e quais trocas mais rendem (mesma letra, refino e faixa de quem sai)
    trocas: q => {
      const a = arruma(q), base = caca(a, 1, 4), sem = a.itens.map((_, i) => 1 - caca({ ...a, itens: a.itens.filter((x, j) => j !== i) }, .5, 3).abates / base.abates), cai = k => (I[k].z || []).some(z => M.MUNDO[z] && M.MUNDO[z].de <= a.nivel);
      const tem = new Set(a.itens.map(x => x[0])), L = []; const secas = a.itens.map(x => [x[0], x[1], x[2], x[3], []]), base1 = caca({ ...a, itens: secas }, .25, 1).abates; // sem gemas dos dois lados: a gema não muda de item
      a.itens.forEach((x, i) => { const bota = I[x[0]].c === 'b'; for (const k in I) if (!tem.has(k) && I[k].a.length && (bota ? I[k].c === 'b' && I[k].a.length > 1 : I[k].c === 'l') && cai(k)) L.push({ i, k, v: caca({ ...a, itens: secas.map((y, j) => j === i ? [k, y[1], y[2], y[3], []] : y) }, .25, 1).abates / base1 - 1 }); });
      L.sort((x, y) => y.v - x.v); const usados = {}, fim = []; for (const t of L) { if (t.v <= 0 || fim.length >= 14) break; if ((usados[t.k] = (usados[t.k] || 0) + 1) > 2) continue; fim.push(t); }
      const baseS = caca({ ...a, itens: secas }, 1, 4).abates;
      const best = {}; for (const t of fim) { const v = caca({ ...a, itens: secas.map((y, j) => j === t.i ? [t.k, y[1], y[2], y[3], []] : y) }, 1, 4).abates / baseS - 1; if (v > .01 && (!best[t.k] || v > best[t.k].v)) best[t.k] = { sai: a.itens[t.i][0], entra: t.k, v }; }
      return { base, zona: a.zona, sem: a.itens.map((x, i) => [x[0], sem[i]]), trocas: Object.values(best).sort((x, y) => y.v - x.v).slice(0, 6) };
    },
    decifra: q => { const a = arruma(q), d = X.decifra(M, C[a.champ], a.champ, { nivel: a.nivel, itens: a.itens, at: q.at || {} }, { zona: a.zona }); const c = caca({ ...a, arv: d.arv }, 1, 3); return { arv: d.arv, conf: d.conf, visivel: d.visivel, por: d.por, erro: d.erro, zona: a.zona, abates: c.abates }; }
  };
  return { faz: (op, q) => { if (!Object.prototype.hasOwnProperty.call(OPS, op)) throw new Error('pedido'); return OPS[op](q); } };
})();

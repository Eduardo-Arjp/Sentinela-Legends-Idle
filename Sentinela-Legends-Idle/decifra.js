// Adivinha a árvore de outro jogador pelo perfil público: nível, itens e atributos que o jogo mostra a todos.
// Os talentos que mexem em atributo aparecem na ficha; os outros são palpite (o que mais rende na caçada).
const SENT_DECIFRA = (() => {
  const TOT = [6, 6, 6, 6, 12, 15, 15, 21, 21, 21, 24, 25, 25, 39, 100, 100, 100], ABRE = [0, 6, 14, 30, 45, 70, 100, 140, 190], FIL = [0, 0, 1, 1, 2, 3, 3, 4, 4, 4, 5, 6, 6, 7, 8, 8, 8];
  const K = { ad: 0, ap: 1, vida: 2, mana: 3, arm: 4, rm: 5, critC: 6, critD: 7, haste: 8, ms: 10, alc: 11, letal: 12, penMF: 13, regV: 14, regM: 15, as: 22, penA: 24, penM: 25, roubo: 26, vamp: 27, cura: 28, tenac: 29 };
  // folga: metade da última casa que o jogo mostra
  const FOLGA = { ad: .5, ap: .5, vida: .5, mana: .5, arm: .5, rm: .5, critC: .0005, critD: .0005, haste: .5, ms: .5, alc: 2, letal: .5, penMF: .5, regV: .05, regM: .05, as: .005, penA: .0005, penM: .0005, roubo: .0005, vamp: .0005, cura: .0005, tenac: .0005 };
  const pontos = n => Math.min(500, n < 6 ? n + 1 : n);
  function ficha(M, champ, nivel, itens, arv) {
    const m = M.monta(champ, { nivel, itens, arv }); m.rajada = 0; m.regras = m.regras.filter(r => r.q !== 'passivo' || !(r.se || []).some(c => c.c !== 'melee' && c.c !== 'ranged')); // a ficha mostra o campeão parado, sem os bônus que têm condição
    const st = M.simula({ ...m, ...M.zona('Lobos · Azul', champ, nivel), horas: 0, sementes: 1 }).st, e = M.esc(nivel), o = {};
    for (const k in K) o[k] = st[K[k]]; for (const k of ['ad', 'ap', 'vida', 'regV']) o[k] *= e; o.as = Math.max(.2, (v => v > 2 ? 2 + (v - 2) * .5 : v)(st[42] * (1 + st[22]))); return o;
  }
  function decifra(M, C, champ, q, op = {}) { // q: { nivel, itens, at: { ad, ap, ... } }
    const P = C.p, T = {}; P.forEach(p => p.t.forEach(t => T[t.i] = t)); const ids = Object.keys(T), pts = op.pts || pontos(q.nivel);
    const tem = re => q.itens.some(x => re.test(x[0])), fora = new Set([...(tem(/tear|archangel|seraph|manamune|muramana|winters|fimbul|whispering/) ? ['mana'] : []), ...(tem(/sword-of-the-divine/) ? ['critD'] : []), ...(tem(/spirit-visage/) ? ['cura'] : []), ...(tem(/mejais|dark-seal/) ? ['ap'] : [])]); // esses juntam carga ou sorteiam: a ficha não serve de prova
    const cu = i => +i.slice(1) > 14 ? 50 : TOT[+i.slice(1) - 1] / T[i].l, at = Object.keys(q.at).filter(k => K[k] !== undefined && k !== 'ms' && k !== 'tenac' && !fora.has(k)) // a ficha mostra 0% de tenacidade até com Sterak;
    const F = (arv) => ficha(M, champ, q.nivel, q.itens, arv), zero = F({}), D = {};
    for (const i of ids) { const f = F({ [i]: T[i].l }), v = {}; for (const k of at) if (Math.abs(f[k] - zero[k]) > FOLGA[k] * .4) v[k] = f[k] - zero[k]; D[i] = v; }
    const visivel = i => Object.keys(D[i]).length > 0, tol = k => Math.max(k === 'vida' && q.at.vida >= 1e4 ? 60 : FOLGA[k] * 1.5, Math.abs(q.at[k]) * .004);
    let s = op.semente || 7; const rnd = () => (s = (s * 1103515245 + 12345) % 2147483648) / 2147483648;
    const ac = (i, n) => +i.slice(1) > 14 ? [0, 40, 100][n] : n * cu(i); // ápice custa 40 e depois 60
    const valida = a => { for (const l of 'xyz') { const f = Array(9).fill(0); for (const i in a) if (i[0] === l) f[FIL[+i.slice(1) - 1]] += ac(i, a[i]); let g = 0; for (let r = 0; r < 9; r++) { if (f[r] && g < ABRE[r] - 1e-9) return false; g += f[r]; } for (const g3 of [[8, 9, 10], [15, 16, 17]]) if (g3.filter(k => a[l + k]).length > 1) return false; } return true; };
    const gasto = a => { let g = 0; for (const i in a) g += ac(i, a[i]); return g; };
    let desvio = {}; for (const k of at) desvio[k] = 0;
    const erro = a => { let e = 0; for (const k of at) { let v = zero[k] + desvio[k]; for (const i in a) if (D[i][k]) v += D[i][k] * a[i] / T[i].l; const d = Math.max(0, Math.abs(v - q.at[k]) - tol(k) * .5) / tol(k); e += Math.min(d * d, 60); } return e; };
    // quem joga costuma fechar um talento antes de abrir outro
    const custo = a => { let c = erro(a), x = 0; for (const i in a) { if (a[i] < T[i].l) x += 1; } return c + Math.max(0, x - 1) * .9 + Math.max(0, pts - 10 - gasto(a) - 0) * .35 + (gasto(a) < pts - 1 && gasto(a) > pts - 10 ? 0 : 0); };
    const uma = () => {
      let a = {}, c = custo(a), m = a, mc = c; const N = op.passos || 9000;
      for (let n = 0; n < N; n++) {
        const t = 6 * Math.pow(.02, n / N), b = { ...a }; const r = rnd();
        const tira = Object.keys(b); if (r < .55 && tira.length) { const i = tira[Math.floor(rnd() * tira.length)], q2 = rnd() < .5 ? b[i] : 1; if (b[i] - q2 > 0) b[i] -= q2; else delete b[i]; }
        for (let v = 0; v < (r < .8 ? 1 : 2); v++) { const i = ids[Math.floor(rnd() * ids.length)], livre = +i.slice(1) > 14 ? (s => s >= 100 - ac(i, b[i] || 0) ? 2 - (b[i] || 0) : !b[i] && s >= 40 ? 1 : 0)(pts - gasto(b)) : Math.floor((pts - gasto(b)) / cu(i) + 1e-9), q2 = Math.min(livre, T[i].l - (b[i] || 0)); if (q2 > 0) b[i] = (b[i] || 0) + (rnd() < .7 ? q2 : 1); }
        if (!valida(b) || gasto(b) > pts + 1e-9) continue; const d = custo(b); if (d <= c || rnd() < Math.exp((c - d) / t)) { a = b; c = d; if (c < mc) { m = a; mc = c; } }
      }
      return { a: m, c: mc };
    };
    let L = Array.from({ length: op.voltas || 6 }, uma).sort((x, y) => x.c - y.c);
    { const f = F(L[0].a); let lin = {}; for (const k of at) { let v = zero[k]; for (const i in L[0].a) if (D[i][k]) v += D[i][k] * L[0].a[i] / T[i].l; desvio[k] = f[k] - v; } } // corrige o que não é linear
    L = Array.from({ length: op.voltas2 || 24 }, uma).sort((x, y) => x.c - y.c); const melhor = L[0].c; L = L.filter(x => x.c <= melhor + 2.5);
    // escolhe entre as que batem igual: a que mais rende na caçada
    const jaVi = new Set(), U = L.filter(x => { const k = JSON.stringify(Object.entries(x.a).sort()); if (jaVi.has(k)) return false; jaVi.add(k); return true; }).slice(0, op.max || 12);
    const nota = x => M.simula({ ...M.monta(champ, { nivel: q.nivel, itens: q.itens, arv: x.a }), ...M.zona(op.zona || 'Lobos · Azul', champ, q.nivel), horas: .3, sementes: 1 }).abates;
    if (!op.semSim) { for (const x of U) x.v = nota(x); U.sort((x, y) => y.v - x.v); }
    const conf = {}; for (const i of ids) conf[i] = L.filter(x => x.a[i]).length / L.length;
    const f = F(U[0].a); return { arv: U[0].a, conf, visivel: Object.fromEntries(ids.map(i => [i, visivel(i)])), quantas: U.length, erro: erro(U[0].a), pts, gasto: gasto(U[0].a), ficha: f, por: 'xyz'.split('').map(l => Object.keys(U[0].a).filter(i => i[0] === l).reduce((g, i) => g + ac(i, U[0].a[i]), 0)) };
  }
  return { decifra, ficha, pontos };
})();
if (typeof module !== 'undefined') module.exports = SENT_DECIFRA;

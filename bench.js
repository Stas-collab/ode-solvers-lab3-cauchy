import { METHODS } from './js/methods.js';
import { solve, errors } from './js/solver.js';
import { VARIANT as V, STIFF } from './js/problems.js';
const out = { table: [], ratios: {}, stiff: {} };
// прогрів JIT: без нього перший замір (n = 5) був повільнішим за n = 20
for (const m of Object.values(METHODS)) for (let i = 0; i < 5000; i++) solve(V.f, V.x0, V.y0, V.xEnd, 20, m);
for (const [k, m] of Object.entries(METHODS)) {
  const e = {};
  for (const n of [5, 10, 20]) {
    const t = performance.now(); let r; for (let i = 0; i < 20000; i++) r = solve(V.f, V.x0, V.y0, V.xEnd, n, m);
    const t1 = (performance.now() - t) / 20000, er = errors(r, V.exact);
    e[n] = er; out.table.push({ n, m: m.name, max: er.max, end: er.end, t: t1 });
  }
  out.ratios[m.name] = [e[5].end / e[10].end, e[10].end / e[20].end, e[5].max / e[10].max, e[10].max / e[20].max];
}
for (const n of [5, 10, 20]) out.stiff[n] = solve(STIFF.f, 0, 1, 1, n, METHODS.euler).ys;
console.log(JSON.stringify(out, null, 1));

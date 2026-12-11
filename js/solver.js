// Контекст патерну Strategy: інтегрує ОДУ будь-яким методом з METHODS.
export function solve(f, x0, y0, xEnd, n, method) {
  const h = (xEnd - x0) / n, vec = Array.isArray(y0);
  const F = vec ? f : (x, y) => [f(x, y[0])];
  const xs = [x0], ys = [vec ? y0 : [y0]], stages = [];
  for (let i = 0; i < n; i++) {
    const r = method.step(F, xs[i], ys[i], h);
    xs.push(x0 + (i + 1) * h); ys.push(r.y); stages.push(r.stages);
  }
  return { xs, ys: vec ? ys : ys.map(v => v[0]), stages, h };
}

/** Похибки відносно точного розв'язку. */
export function errors(res, exact) {
  const e = res.xs.map((x, i) => Math.abs(exact(x) - res.ys[i]));
  return { e, max: Math.max(...e), end: e[e.length - 1] };
}

export function toCSV(results, exact) {
  const names = Object.keys(results), r0 = results[names[0]];
  const head = ['x', ...(exact ? ['y_exact'] : []), ...names.flatMap(n => exact ? [n, `err_${n}`] : [n])];
  const rows = r0.xs.map((x, i) => [x, ...(exact ? [exact(x)] : []),
    ...names.flatMap(n => { const y = results[n].ys[i]; return exact ? [y, Math.abs(exact(x) - y)] : [y]; })]);
  return [head, ...rows].map(r => r.join(';')).join('\n');
}

/** Безпечний розбір f(x, y) з рядка: дозволені лише x, y, числа, оператори та функції Math. */
export function parseFunction(expr, vars = ['x', 'y']) {
  const allowed = new Set([...vars, ...Object.getOwnPropertyNames(Math)]);
  for (const id of expr.match(/[A-Za-z_]\w*/g) || []) if (!allowed.has(id)) throw new Error(`Невідомий ідентифікатор: ${id}`);
  const fn = new Function(...vars, `const {${Object.getOwnPropertyNames(Math).join(',')}} = Math; return (${expr.replace(/\^/g, '**')});`);
  fn(...vars.map(() => 1));                 // пробний виклик: синтаксичні помилки — тут
  return fn;
}

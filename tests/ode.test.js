import { test } from 'node:test';
import assert from 'node:assert/strict';
import { METHODS, Method } from '../js/methods.js';
import { solve, errors, parseFunction, toCSV } from '../js/solver.js';
import { VARIANT as V, STIFF, LV } from '../js/problems.js';

const err = (m, n, P = V) => errors(solve(P.f, P.x0, P.y0, P.xEnd, n, METHODS[m]), P.exact).end;

test('точний розв\'язок задовольняє рівняння (підстановка)', () => {
  for (let x = 0; x <= 2; x += 0.25) {
    const dy = (V.exact(x + 1e-6) - V.exact(x - 1e-6)) / 2e-6;
    assert.ok(Math.abs(dy - V.f(x, V.exact(x))) < 1e-6);
  }
  assert.equal(V.exact(0), V.y0);
});
for (const [m, p] of [['euler', 1], ['heun', 2], ['rk4', 4]])
  test(`порядок точності ${m}: e(h)/e(h/2) ≈ ${2 ** p}`, () => {
    const r = err(m, 10) / err(m, 20);
    assert.ok(Math.abs(Math.log2(r) - p) < 0.35, `ratio=${r}`);
  });
test('РК4 на лінійному рівнянні y\'=y: відношення ≈ 16', () => {
  const P = { f: (x, y) => y, x0: 0, y0: 1, xEnd: 1, exact: Math.exp };
  const r = err('rk4', 10, P) / err('rk4', 20, P); assert.ok(r > 15 && r < 17, `ratio=${r}`);
});
test('стійкість Ейлера: n=5 вибух, n=10 осциляції, n=20 затухання', () => {
  const y = n => solve(STIFF.f, 0, 1, 1, n, METHODS.euler).ys;
  assert.equal(Math.abs(y(5).at(-1)), 243);                    // |1 − 20·0.2|^5 = 3^5
  assert.deepEqual(y(10).map(Math.abs), new Array(11).fill(1)); // 1 − 20·0.1 = −1
  assert.ok(y(20).slice(1).every(v => Math.abs(v) < 1e-12));    // 1 − 20·0.05 = 0
});
test('Strategy: новий метод без зміни solve()', () => {
  class Midpoint extends Method { step(f, x, y, h) { const k = f(x + h / 2, y.map((v, i) => v + h / 2 * f(x, y)[i])); return { y: y.map((v, i) => v + h * k[i]), stages: [] }; } }
  assert.ok(errors(solve(V.f, 0, 1, 2, 20, new Midpoint()), V.exact).max < 1e-2);
});
test('РК4 повертає 4 проміжні точки k1…k4', () => assert.equal(solve(V.f, 0, 1, 2, 5, METHODS.rk4).stages[0].length, 4));
test('Лотка–Вольтерра: популяції додатні, інваріант зберігається', () => {
  const { a, b, c, d } = LV, H = ([x, y]) => d * x - c * Math.log(x) + b * y - a * Math.log(y);
  const r = solve((t, u) => LV.f(t, u), 0, LV.u0, LV.tEnd, LV.n, METHODS.rk4);
  assert.ok(r.ys.every(([x, y]) => x > 0 && y > 0));
  assert.ok(Math.abs(H(r.ys.at(-1)) - H(LV.u0)) < 1e-4);
});
test('parseFunction', () => {
  assert.equal(parseFunction('sqrt(y) + x^2')(2, 9), 7);
  assert.throws(() => parseFunction('alert(1)'), /Невідомий/);
});
test('CSV', () => {
  const csv = toCSV({ rk4: solve(V.f, 0, 1, 2, 5, METHODS.rk4) }, V.exact).split('\n');
  assert.equal(csv.length, 7); assert.equal(csv[0], 'x;y_exact;rk4;err_rk4');
});

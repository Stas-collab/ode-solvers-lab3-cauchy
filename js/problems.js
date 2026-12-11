// Варіант 19: y' = √y, y(0) = 1, [0; 2], точний y = (1 + x/2)²
export const VARIANT = { name: 'Варіант 19: y′ = √y', f: (x, y) => Math.sqrt(y), fStr: 'sqrt(y)',
  x0: 0, y0: 1, xEnd: 2, exact: x => (1 + x / 2) ** 2, exactStr: '(1 + x/2)^2' };
// Тест стійкості (обов'язковий): y' = −20y, y(0) = 1, [0; 1], y = e^(−20x)
export const STIFF = { name: 'Стійкість: y′ = −20y', f: (x, y) => -20 * y, fStr: '-20*y',
  x0: 0, y0: 1, xEnd: 1, exact: x => Math.exp(-20 * x), exactStr: 'exp(-20*x)' };
// Бонус: Лотка–Вольтерра  x' = αx − βxy,  y' = δxy − γy
export const LV = { a: 1.1, b: 0.4, c: 0.4, d: 0.1, u0: [10, 10], tEnd: 50, n: 2000,
  f(t, [x, y]) { return [this.a * x - this.b * x * y, this.d * x * y - this.c * y]; } };

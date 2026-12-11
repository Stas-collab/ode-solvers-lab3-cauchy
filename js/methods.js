// Патерн Strategy: кожен метод — окремий клас з однаковим інтерфейсом step().
// y — масив (скаляр = масив з 1 елемента), тому ті самі стратегії працюють і для систем ОДУ.
const axpy = (y, a, k) => y.map((v, i) => v + a * k[i]);

export class Method {                       // абстрактна стратегія
  name = 'base'; order = 0;
  /** @returns {{y:number[], stages:{x:number,y:number[]}[]}} */
  step(f, x, y, h) { throw new Error('step() не реалізовано'); }
}

export class Euler extends Method {
  name = 'Ейлер'; order = 1;
  step(f, x, y, h) { return { y: axpy(y, h, f(x, y)), stages: [] }; }
}

export class Heun extends Method {          // модифікований Ейлер (предиктор–коректор)
  name = 'Хойн'; order = 2;
  step(f, x, y, h) {
    const k1 = f(x, y), yp = axpy(y, h, k1), k2 = f(x + h, yp);
    return { y: y.map((v, i) => v + h / 2 * (k1[i] + k2[i])), stages: [{ x: x + h, y: yp }] };
  }
}

export class RK4 extends Method {
  name = 'РК4'; order = 4;
  step(f, x, y, h) {
    const k1 = f(x, y);
    const y2 = axpy(y, h / 2, k1), k2 = f(x + h / 2, y2);
    const y3 = axpy(y, h / 2, k2), k3 = f(x + h / 2, y3);
    const y4 = axpy(y, h, k3), k4 = f(x + h, y4);
    return {
      y: y.map((v, i) => v + h / 6 * (k1[i] + 2 * k2[i] + 2 * k3[i] + k4[i])),
      stages: [{ x, y }, { x: x + h / 2, y: y2 }, { x: x + h / 2, y: y3 }, { x: x + h, y: y4 }],  // точки, де обчислюються k1…k4
    };
  }
}

/** Реєстр стратегій: новий метод додається одним рядком, інтерфейс не змінюється. */
export const METHODS = { euler: new Euler(), heun: new Heun(), rk4: new RK4() };

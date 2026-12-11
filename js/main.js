import { METHODS } from './methods.js';
import { solve, errors, toCSV, parseFunction } from './solver.js';
import { VARIANT, STIFF, LV } from './problems.js';
import { plot } from './chart.js';

const $ = id => document.getElementById(id), COLORS = { euler: '#2563eb', heun: '#ea580c', rk4: '#16a34a' };
let prob, res, timer;
// Перелік методів будується з реєстру стратегій — новий метод з'являється в UI автоматично
$('method').innerHTML = '<option value="all">усі</option>' + Object.entries(METHODS).map(([k, m]) => `<option value="${k}">${m.name}</option>`).join('');

function readProblem() {
  const p = { ...({ variant: VARIANT, stiff: STIFF, custom: VARIANT })[$('task').value] };
  if ($('task').value === 'custom') {
    p.f = parseFunction($('f').value); p.x0 = +$('x0').value; p.y0 = +$('y0').value; p.xEnd = +$('xEnd').value;
    p.exact = $('ex').value.trim() ? parseFunction($('ex').value, ['x']) : null;
  }
  return p;
}
function fillInputs(p) { $('f').value = p.fStr; $('x0').value = p.x0; $('y0').value = p.y0; $('xEnd').value = p.xEnd; $('ex').value = p.exactStr; }

function run() {
  clearInterval(timer);
  try { prob = readProblem(); } catch (e) { $('msg').textContent = e.message; return; }
  const n = +$('n').value; res = {}; $('msg').textContent = '';
  if (!(prob.xEnd > prob.x0) || !(n > 0)) { $('msg').textContent = 'Перевірте інтервал і кількість кроків'; return; }
  for (const [k, m] of Object.entries(METHODS)) {
    const t = performance.now(); res[k] = solve(prob.f, prob.x0, prob.y0, prob.xEnd, n, m); res[k].t = performance.now() - t;
    if (prob.exact) Object.assign(res[k], errors(res[k], prob.exact));
  }
  $('table').innerHTML = '<tr><th>Метод</th><th>max |y − yᵢ|</th><th>|y(b) − y_n|</th><th>Час, мс</th></tr>' +
    Object.entries(res).map(([k, r]) => `<tr><td>${METHODS[k].name}</td><td>${r.max?.toExponential(3) ?? '—'}</td><td>${r.end?.toExponential(3) ?? '—'}</td><td>${r.t.toFixed(3)}</td></tr>`).join('');
  draw(Infinity);
}

function draw(upTo, marks = []) {
  const sel = $('method').value, keys = Object.keys(METHODS).filter(k => sel === 'all' || sel === k), s = [], e = [];
  if (prob.exact) {
    const xs = Array.from({ length: 201 }, (_, i) => prob.x0 + (prob.xEnd - prob.x0) * i / 200);
    s.push({ name: 'точний', color: '#000', xs, ys: xs.map(prob.exact), width: 1, dash: [5, 4] });
  }
  for (const k of keys) {
    const r = res[k], m = Math.min(upTo, r.xs.length);
    s.push({ name: METHODS[k].name, color: COLORS[k] || '#777', xs: r.xs.slice(0, m), ys: r.ys.slice(0, m), dots: true });
    if (r.e) e.push({ name: METHODS[k].name, color: COLORS[k] || '#777', xs: r.xs.slice(0, m), ys: r.e.slice(0, m), dots: true });
  }
  plot($('sol'), s, { title: `Розв'язок, n = ${$('n').value}`, marks });
  plot($('err'), e, { title: 'Похибка |y(xᵢ) − yᵢ| (log)', logY: true, yl: '|e|' });
}

function animate() {
  clearInterval(timer); const k = $('method').value === 'all' ? 'rk4' : $('method').value, r = res[k];
  let i = 1, sub = 0;
  timer = setInterval(() => {
    const st = r.stages[i - 1] || [];
    if (sub < st.length) {               // показуємо проміжні точки k1…k4 (РК4) або предиктор (Хойн)
      draw(i, st.slice(0, sub + 1).map((p, j) => ({ x: p.x, y: p.y[0], color: '#9333ea', label: st.length === 4 ? `k${j + 1}` : 'предиктор' })));
      $('step').textContent = `Крок ${i}: обчислення ${st.length === 4 ? 'k' + (sub + 1) : 'предиктора'}`; sub++;
    } else { draw(i + 1); $('step').textContent = `Крок ${i}: x = ${r.xs[i].toFixed(3)}, y = ${r.ys[i].toPrecision(6)}`; i++; sub = 0; }
    if (i > r.xs.length - 1) clearInterval(timer);
  }, 450);
}

function exportCSV() {
  const blob = new Blob(['\ufeff' + toCSV(res, prob.exact)], { type: 'text/csv' });
  const a = Object.assign(document.createElement('a'), { href: URL.createObjectURL(blob), download: `ode_n${$('n').value}.csv` }); a.click();
}

function lotka() {
  const r = solve((t, u) => LV.f(t, u), 0, LV.u0, LV.tEnd, LV.n, METHODS.rk4);
  plot($('lv'), [{ name: 'жертви x', color: '#16a34a', xs: r.xs, ys: r.ys.map(u => u[0]) }, { name: 'хижаки y', color: '#dc2626', xs: r.xs, ys: r.ys.map(u => u[1]) }], { title: 'Лотка–Вольтерра (РК4): x(t), y(t)', xl: 't' });
  plot($('phase'), [{ name: 'траєкторія', color: '#7c3aed', xs: r.ys.map(u => u[0]), ys: r.ys.map(u => u[1]) }], { title: 'Фазовий портрет y(x)', xl: 'жертви', yl: 'хижаки' });
}

$('task').onchange = () => { if ($('task').value !== 'custom') fillInputs(readProblem()); run(); };
['n', 'method'].forEach(id => $(id).onchange = () => $(id) === $('n') ? run() : draw(Infinity));
$('run').onclick = run; $('anim').onclick = animate; $('csv').onclick = exportCSV;
fillInputs(VARIANT); run(); lotka();

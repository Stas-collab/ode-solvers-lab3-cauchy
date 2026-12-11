// Графік на canvas з автомасштабом X/Y. series: {name,color,xs,ys,dots?,dash?}; marks: [{x,y,label,color}]
export function plot(canvas, series, { title = '', logY = false, marks = [], xl = 'x', yl = 'y' } = {}) {
  const c = canvas.getContext('2d'), W = canvas.width, H = canvas.height, P = 50;
  c.clearRect(0, 0, W, H);
  const tf = v => logY ? Math.log10(Math.max(Math.abs(v), 1e-16)) : v;
  const pts = [...series.flatMap(s => s.xs.map((x, i) => [x, tf(s.ys[i])])), ...marks.map(m => [m.x, tf(m.y)])].filter(p => isFinite(p[1]));
  if (!pts.length) return;
  let x0 = Math.min(...pts.map(p => p[0])), x1 = Math.max(...pts.map(p => p[0]));
  let y0 = Math.min(...pts.map(p => p[1])), y1 = Math.max(...pts.map(p => p[1]));
  if (x1 === x0) x1 = x0 + 1; if (y1 === y0) { y0 -= 1; y1 += 1; }
  const py = (y1 - y0) * 0.06; y0 -= py; y1 += py;          // автомасштаб з відступом 6 %
  const X = x => P + (x - x0) / (x1 - x0) * (W - 2 * P), Y = y => H - P - (y - y0) / (y1 - y0) * (H - 2 * P);
  c.font = '11px sans-serif'; c.strokeStyle = '#ccc'; c.fillStyle = '#555'; c.setLineDash([]);
  for (let k = 0; k <= 5; k++) {
    const xv = x0 + (x1 - x0) * k / 5, yv = y0 + (y1 - y0) * k / 5;
    c.beginPath(); c.moveTo(P, Y(yv)); c.lineTo(W - P, Y(yv)); c.moveTo(X(xv), P); c.lineTo(X(xv), H - P); c.stroke();
    c.fillText(logY ? `1e${yv.toFixed(1)}` : +yv.toPrecision(3), 2, Y(yv) + 4); c.fillText(+xv.toPrecision(3), X(xv) - 8, H - P + 15);
  }
  c.fillText(title, P, P - 10); c.fillText(xl, W - P + 6, H - P + 4); c.fillText(yl, P - 10, P - 24 > 0 ? P - 24 : 10);
  series.forEach((s, si) => {
    c.strokeStyle = c.fillStyle = s.color; c.lineWidth = s.width || 2; c.setLineDash(s.dash || []); c.beginPath();
    s.xs.forEach((x, i) => { const v = tf(s.ys[i]); if (!isFinite(v)) return; i ? c.lineTo(X(x), Y(v)) : c.moveTo(X(x), Y(v)); });
    c.stroke(); c.setLineDash([]);
    if (s.dots) s.xs.forEach((x, i) => c.fillRect(X(x) - 3, Y(tf(s.ys[i])) - 3, 6, 6));
    c.fillRect(W - P - 130, P + 6 + si * 15, 12, 3); c.fillText(s.name, W - P - 112, P + 11 + si * 15);
  });
  marks.forEach(m => { c.fillStyle = m.color; c.beginPath(); c.arc(X(m.x), Y(tf(m.y)), 5, 0, 7); c.fill(); c.fillText(m.label, X(m.x) + 6, Y(tf(m.y)) - 6); });
  c.lineWidth = 1;
}

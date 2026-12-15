const $ = (s) => document.querySelector(s);
/* ---------- Reaction Universe: A + B -> AB, collision theory ---------- */
const ru = $('#ru'), x = ru.getContext('2d'), gr = $('#gr'), g = gr.getContext('2d');
const ep = $('#ep').getContext('2d');
const W = 640, H = 300, R = 6, S0 = 90, TS = 2.5; // radius, speed scale, time scale
let ps = [], run, hist = [], on = false, last = 0, evs = [];
const rnd = (s) => (Math.random() + Math.random() + Math.random() - 1.5) * s * 2;
function reset(save) {
  if (save && run && run.pts.length > 2) { hist.push(run); hist = hist.slice(-3); }
  const n = +$('#C').value, sp = Math.sqrt($('#T').value / 300) * S0; ps = []; evs = [];
  for (const k of ['A', 'B']) for (let i = 0; i < n; i++) ps.push({ k, x: R + Math.random() * (W - 2 * R), y: R + Math.random() * (H - 2 * R), vx: rnd(sp), vy: rnd(sp) });
  run = { pts: [], t: 0, lbl: `${$('#T').value} K, ${n}${$('#cat').checked ? ', cat.' : ''}`, n }; draw();
}
function step(dt) {
  const kT = $('#T').value / 300, Ea = $('#cat').checked ? 2 : 4; run.t += dt;
  for (const p of ps) { p.x += p.vx * dt; p.y += p.vy * dt;
    if (p.x < R || p.x > W - R) { p.vx *= -1; p.x = Math.min(W - R, Math.max(R, p.x)); }
    if (p.y < R || p.y > H - R) { p.vy *= -1; p.y = Math.min(H - R, Math.max(R, p.y)); } }
  for (let i = 0; i < ps.length; i++) for (let j = i + 1; j < ps.length; j++) { const a = ps[i], b = ps[j];
    if (a.dead || b.dead) continue; const dx = a.x - b.x, dy = a.y - b.y;
    if (dx * dx + dy * dy > 4 * R * R) continue;
    const E = ((a.vx - b.vx) ** 2 + (a.vy - b.vy) ** 2) / (2 * S0 * S0);
    if (a.k !== b.k && a.k !== 'P' && b.k !== 'P' && E > Ea) { a.k = 'P'; b.dead = 1; evs.push(run.t); }
    else { const d = Math.hypot(dx, dy) || 1, nx = dx / d, ny = dy / d, v = (a.vx - b.vx) * nx + (a.vy - b.vy) * ny;
      if (v < 0) { a.vx -= v * nx; a.vy -= v * ny; b.vx += v * nx; b.vy += v * ny; } } }
  ps = ps.filter((p) => !p.dead);
  const A = ps.filter((p) => p.k === 'A').length; run.pts.push([run.t, A, ps.filter((p) => p.k === 'P').length]);
  const rc = evs.filter((e) => e > run.t - 3).length / Math.min(3, run.t || 1);
  $('#rate').textContent = `Rate: ${rc.toFixed(1)} reactions/s · [A] = ${A} · [AB] = ${run.pts.at(-1)[2]}`;
}
const col = { A: '#6fb7ff', B: '#ff8fb1', P: '#c5e0a5' };
function draw() {
  x.clearRect(0, 0, W, H); for (const p of ps) { x.fillStyle = col[p.k]; x.shadowColor = p.vx * p.vx + p.vy * p.vy > 2 * S0 * S0 ? '#ffd27a' : 'transparent'; x.shadowBlur = 10; x.beginPath(); x.arc(p.x, p.y, R, 0, 7); x.fill(); } x.shadowBlur = 0; prof();
  g.clearRect(0, 0, 640, 180); g.strokeStyle = '#9fb0cc'; g.strokeRect(30, 10, 600, 150); g.fillStyle = '#9fb0cc'; g.font = '11px sans-serif';
  const all = [...hist, run], tm = Math.max(20, ...all.map((r) => r.t)), nm = Math.max(...all.map((r) => r.n)) * 1;
  g.fillText('[A]', 4, 20); g.fillText(`time (s) → ${tm.toFixed(0)}`, 520, 175);
  all.forEach((r, i) => { g.beginPath(); g.setLineDash(r === run ? [] : [5, 4]); g.strokeStyle = r === run ? '#E9D8B5' : ['#6fb7ff', '#ff8fb1', '#c5e0a5'][i % 3];
    r.pts.forEach(([t, a], j) => { const px = 30 + (t / tm) * 600, py = 160 - (a / nm) * 150; j ? g.lineTo(px, py) : g.moveTo(px, py); }); g.stroke();
    if (r !== run) g.fillText(r.lbl, 40, 24 + i * 12); }); g.setLineDash([]);
}
function loop(ts) { const dt = Math.min(0.03, (ts - last) / 1000) * TS; last = ts; if (on && run.t < 60) step(dt); draw(); requestAnimationFrame(loop); }
$('#T').oninput = (e) => { const f = Math.sqrt(e.target.value / (+$('#tv').textContent)); ps.forEach((p) => { p.vx *= f; p.vy *= f; }); $('#tv').textContent = e.target.value; };
$('#C').oninput = (e) => { $('#cv').textContent = e.target.value; reset(false); on = false; $('#go').textContent = 'Start'; };
$('#go').onclick = () => { on = !on; $('#go').textContent = on ? 'Pause' : 'Start'; };
$('#rs').onclick = () => { reset(true); on = false; $('#go').textContent = 'Start'; };
reset(false); requestAnimationFrame(loop);


function prof() { ep.clearRect(0, 0, 640, 130); const c = $('#cat').checked;
  const curve = (h, d, col) => { ep.setLineDash(d); ep.strokeStyle = col; ep.lineWidth = 2; ep.beginPath(); ep.moveTo(30, 100); ep.bezierCurveTo(150, 100, 190, h, 320, h); ep.bezierCurveTo(450, h, 490, 115, 610, 115); ep.stroke(); };
  curve(20, c ? [5, 4] : [], c ? '#667' : '#E9D8B5'); if (c) curve(60, [], '#E9D8B5'); ep.setLineDash([]);
  ep.fillStyle = '#9fb0cc'; ep.font = '12px sans-serif'; ep.fillText('A + B', 30, 92); ep.fillText('AB', 585, 108); ep.fillStyle = '#E9D8B5'; ep.fillText(c ? 'Ea (catalyst) — lower barrier' : 'Ea — activation energy', 345, c ? 52 : 14); ep.fillText('Energy profile', 6, 12); }

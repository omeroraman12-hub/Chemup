const $ = (s) => document.querySelector(s);
/* ---------- Reaction Universe: A + B -> AB, collision theory ---------- */
const ru = $('#ru'), x = ru.getContext('2d'), gr = $('#gr'), g = gr.getContext('2d');
const W = 640, H = 300, R = 6, S0 = 90, TS = 2.5; // radius, speed scale, time scale
let ps = [], run, hist = [], on = false, last = 0, evs = [];
const rnd = (s) => (Math.random() + Math.random() + Math.random() - 1.5) * s * 0.8;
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
  x.clearRect(0, 0, W, H); for (const p of ps) { x.fillStyle = col[p.k]; x.beginPath(); x.arc(p.x, p.y, R, 0, 7); x.fill(); }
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

/* ---------- Molecular Playground ---------- */
const EL = { H: [1, '#ffffff', 10], C: [4, '#555a66', 16], N: [3, '#4f7cff', 15], O: [2, '#ff4d4d', 15], F: [1, '#7fe08a', 13], Cl: [1, '#3ccf4e', 18], S: [2, '#f2d94e', 19] };
const WHY = { H: 'Hydrogen has 1 electron, so it forms just 1 bond (its shell is full with 2 electrons).', C: 'Carbon has 4 valence electrons, so it forms 4 bonds (octet).', N: 'Nitrogen forms 3 bonds and keeps one lone pair.', O: 'Oxygen forms 2 bonds and keeps two lone pairs.', F: 'Fluorine needs only 1 more electron, so 1 bond.', Cl: 'Chlorine needs only 1 more electron, so 1 bond.', S: 'Sulfur (like oxygen) forms 2 bonds here.' };
const NAMES = { H2O: 'water', CO2: 'carbon dioxide', CH4: 'methane', NH3: 'ammonia', O2: 'oxygen', N2: 'nitrogen', H2: 'hydrogen', HCl: 'hydrogen chloride', HF: 'hydrogen fluoride', C2H6: 'ethane', C2H4: 'ethene', C2H2: 'ethyne', CH4O: 'methanol', CH2O: 'formaldehyde', H2S: 'hydrogen sulfide', HCN: 'hydrogen cyanide', Cl2: 'chlorine', F2: 'fluorine', C2H6O: 'ethanol or dimethyl ether' };
const mp = $('#mp'), m = mp.getContext('2d'); let at = [], bd = [], rot = [0.4, 0.6], sel = null, mode = 'Move', drag = null;
$('#pal').innerHTML = Object.keys(EL).map((e) => `<button class="btn" data-e="${e}">+ ${e}</button>`).join('');
const say = (t) => ($('#msg').textContent = t);
const pr = (a) => { const [ry, rx] = rot, c = Math.cos(ry), s = Math.sin(ry), cx = Math.cos(rx), sx = Math.sin(rx);
  let X = a.x * c + a.z * s, Z = -a.x * s + a.z * c, Y = a.y * cx - Z * sx; Z = a.y * sx + Z * cx; const f = 500 / (500 + Z); return { X: 320 + X * f, Y: 180 + Y * f, Z, f }; };
const deg = (i) => bd.filter((b) => b.a === i || b.b === i).reduce((s, b) => s + b.o, 0);
document.querySelectorAll('[data-e]').forEach((b) => (b.onclick = () => { at.push({ e: b.dataset.e, x: (Math.random() - .5) * 200, y: (Math.random() - .5) * 120, z: (Math.random() - .5) * 60 }); upd(); }));
$('#mode').onclick = () => { mode = mode === 'Move' ? 'Bond' : 'Move'; sel = null; $('#mode').textContent = 'Mode: ' + mode; };
$('#clr').onclick = () => { at = []; bd = []; sel = null; upd(); say('Cleared.'); };
function bond(i, j) {
  if (i === j) return say('An atom cannot bond to itself.');
  for (const k of [i, j]) if (deg(k) >= EL[at[k].e][0]) return say(`✗ ${at[k].e} already has ${deg(k)} bond(s). ${WHY[at[k].e]}`);
  const b = bd.find((q) => (q.a === i && q.b === j) || (q.a === j && q.b === i)); b ? b.o++ : bd.push({ a: i, b: j, o: 1 }); upd();
}
function upd() {
  const seen = new Set(), out = []; at.forEach((_, i) => { if (seen.has(i)) return; const st = [i], c = {}; seen.add(i);
    while (st.length) { const k = st.pop(); c[at[k].e] = (c[at[k].e] || 0) + 1; bd.forEach((b) => { const o = b.a === k ? b.b : b.b === k ? b.a : -1; if (o >= 0 && !seen.has(o)) { seen.add(o); st.push(o); } }); }
    const ks = Object.keys(c).sort((p, q) => (c.C ? (p === 'C' ? -1 : q === 'C' ? 1 : p === 'H' ? -1 : q === 'H' ? 1 : 0) : 0) || p.localeCompare(q));
    out.push(ks.map((e) => e + (c[e] > 1 ? String(c[e]).replace(/\d/g, (d) => '₀₁₂₃₄₅₆₇₈₉'[d]) : '')).join('')); });
  $('#fm').textContent = 'Formula: ' + (out.join(' + ') || '–');
  const full = at.length && at.every((a, i) => deg(i) === EL[a.e][0]);
  if (full) { const raw = out.length === 1 ? out[0].replace(/[₀₁₂₃₄₅₆₇₈₉]/g, (d) => '₀₁₂₃₄₅₆₇₈₉'.indexOf(d)) : ''; say(`✓ All bonds satisfied — stable molecule${NAMES[raw] ? ': ' + NAMES[raw] : ''}.`); }
  else if (at.length) say('Free bonds left (white rings): connect them to finish the molecule.');
}
function render() {
  m.clearRect(0, 0, 640, 360); const P = at.map(pr);
  bd.forEach((b) => { const p = P[b.a], q = P[b.b], dx = q.Y - p.Y, dy = p.X - q.X, l = Math.hypot(dx, dy) || 1; m.strokeStyle = '#cfd8e6'; m.lineWidth = 3;
    for (let k = 0; k < b.o; k++) { const o = (k - (b.o - 1) / 2) * 7; m.beginPath(); m.moveTo(p.X + dx / l * o, p.Y + dy / l * o); m.lineTo(q.X + dx / l * o, q.Y + dy / l * o); m.stroke(); } });
  at.map((a, i) => i).sort((i, j) => P[j].Z - P[i].Z).forEach((i) => { const a = at[i], p = P[i], r = EL[a.e][2] * p.f * 1.4, gd = m.createRadialGradient(p.X - r / 3, p.Y - r / 3, r / 6, p.X, p.Y, r);
    gd.addColorStop(0, '#fff'); gd.addColorStop(1, EL[a.e][1]); m.fillStyle = gd; m.beginPath(); m.arc(p.X, p.Y, r, 0, 7); m.fill();
    if (deg(i) < EL[a.e][0]) { m.strokeStyle = '#fff'; m.lineWidth = 2; m.beginPath(); m.arc(p.X, p.Y, r + 4, 0, 7); m.stroke(); }
    if (sel === i) { m.strokeStyle = '#E9D8B5'; m.beginPath(); m.arc(p.X, p.Y, r + 8, 0, 7); m.stroke(); }
    m.fillStyle = a.e === 'H' || a.e === 'S' ? '#222' : '#fff'; m.font = `bold ${12 * p.f}px sans-serif`; m.textAlign = 'center'; m.fillText(a.e, p.X, p.Y + 4); });
  requestAnimationFrame(render);
}
const pos = (e) => { const r = mp.getBoundingClientRect(); return [(e.clientX - r.left) * 640 / r.width, (e.clientY - r.top) * 360 / r.height]; };
const hit = (px, py) => at.map((a, i) => [i, pr(a)]).filter(([i, p]) => Math.hypot(p.X - px, p.Y - py) < EL[at[i].e][2] * p.f * 1.4 + 4).sort((a, b) => a[1].Z - b[1].Z)[0]?.[0];
mp.onpointerdown = (e) => { mp.setPointerCapture(e.pointerId); const [px, py] = pos(e), h = hit(px, py); drag = { px, py, h, moved: false };
  if (mode === 'Bond') { if (h !== undefined && sel !== null && sel !== h) { bond(sel, h); sel = null; drag.h = undefined; } else if (h !== undefined) sel = h; else sel = null; } };
mp.onpointermove = (e) => { if (!drag) return; const [px, py] = pos(e), dx = px - drag.px, dy = py - drag.py; drag.px = px; drag.py = py; drag.moved = true;
  if (mode === 'Move' && drag.h !== undefined) { const a = at[drag.h], f = pr(a).f, [ry, rx] = rot, c = Math.cos(ry), s = Math.sin(ry), cx = Math.cos(rx), sx = Math.sin(rx), vx = dx / f, vy = dy / f;
    /* invert view rotation for a screen-plane move */ const wy = vy * cx, wz0 = vy * sx * -1, X = vx, Z = wz0; a.x += X * c - Z * s; a.z += X * s + Z * c; a.y += wy; }
  else if (drag.h === undefined && mode === 'Move') { rot[0] += dx * 0.01; rot[1] += dy * 0.01; } };
mp.onpointerup = (e) => { if (mode === 'Bond' && drag && drag.h === undefined && drag.moved) { const h = hit(...pos(e)); if (h !== undefined && drag.start !== undefined) bond(drag.start, h); } drag = null; };
upd(); say('Add some atoms to begin.'); render();

const $ = (s) => document.querySelector(s);
const EL = { H: { v: 1, ve: 1, c: '#f4f6fb', r: 10, n: 'Hydrogen' }, C: { v: 4, ve: 4, c: '#5b6270', r: 16, n: 'Carbon' }, N: { v: 3, ve: 5, c: '#4f7cff', r: 15, n: 'Nitrogen' }, O: { v: 2, ve: 6, c: '#ff4d4d', r: 15, n: 'Oxygen' }, F: { v: 1, ve: 7, c: '#7fe08a', r: 13, n: 'Fluorine' }, Cl: { v: 1, ve: 7, c: '#3ccf4e', r: 18, n: 'Chlorine' }, S: { v: 2, ve: 6, c: '#f2d94e', r: 19, n: 'Sulfur' } };
const WHY = { H: 'Hydrogen has 1 electron: one bond fills its shell (2 electrons).', C: 'Carbon has 4 valence electrons → 4 bonds (octet).', N: 'Nitrogen forms 3 bonds and keeps one lone pair.', O: 'Oxygen forms 2 bonds and keeps two lone pairs.', F: 'Fluorine needs one electron → 1 bond.', Cl: 'Chlorine needs one electron → 1 bond.', S: 'Sulfur (like oxygen) forms 2 bonds here.' };
const BE = { 'H-H': 436, 'C-H': 413, 'H-O': 463, 'C-C': 347, 'C=C': 614, 'C#C': 839, 'C-O': 358, 'C=O': 799, 'H-N': 391, 'O=O': 498, 'N#N': 945, 'C-N': 305, 'C=N': 615, 'C#N': 891, 'Cl-H': 431, 'F-H': 567, 'H-S': 339, 'Cl-Cl': 243, 'F-F': 159, 'C-Cl': 339, 'C-F': 485, 'N-N': 163, 'N-O': 201, 'O-O': 146, 'C-S': 259 };
const NAMES = { H2O: 'water', CO2: 'carbon dioxide', CH4: 'methane', NH3: 'ammonia', O2: 'oxygen', N2: 'nitrogen', H2: 'hydrogen', HCl: 'hydrogen chloride', HF: 'hydrogen fluoride', C2H6: 'ethane', C2H4: 'ethene', C2H2: 'ethyne', CH4O: 'methanol', CH2O: 'formaldehyde', H2S: 'hydrogen sulfide', HCN: 'hydrogen cyanide', Cl2: 'chlorine', F2: 'fluorine', C2H6O: 'ethanol / dimethyl ether', CH3Cl: 'chloromethane' };
const sub = (n) => (n > 1 ? String(n).replace(/\d/g, (d) => '₀₁₂₃₄₅₆₇₈₉'[d]) : '');
const mp = $('#mp'), m = mp.getContext('2d'); let at = [], bd = [], rot = [0.5, 0.4], sel = null, mode = 'move', drag = null, auto = false, rub = null;
$('#pal').innerHTML = Object.entries(EL).map(([e, o]) => `<button class="btn el" data-e="${e}" title="${o.n}" style="border-color:${o.c}">${e}</button>`).join('');
const say = (t) => ($('#msg').textContent = t);
const deg = (i) => bd.filter((b) => b.a === i || b.b === i).reduce((s, b) => s + b.o, 0);
const nb = (i) => bd.filter((b) => b.a === i || b.b === i).map((b) => (b.a === i ? b.b : b.a));
const key = (i, j, o) => { const [p, q] = [at[i].e, at[j].e].sort(); return p + ['-', '=', '#'][o - 1] + q; };
const L = (i, j, o = 1) => (EL[at[i].e].r + EL[at[j].e].r) * 1.5 * (1 - 0.07 * (o - 1));
const steric = (c) => nb(c).length + (at[c].e === 'H' ? 0 : Math.max(0, (EL[at[c].e].ve - deg(c)) / 2));
const R3 = (a) => { const [ry, rx] = rot, c = Math.cos(ry), s = Math.sin(ry), cx = Math.cos(rx), sx = Math.sin(rx); const X = a.x * c + a.z * s, Z0 = -a.x * s + a.z * c; return { X, Y: a.y * cx - Z0 * sx, Z: a.y * sx + Z0 * cx }; };
const pr = (a) => { const v = R3(a), f = 520 / (520 + v.Z); return { X: 320 + v.X * f, Y: 180 + v.Y * f, Z: v.Z, f }; };
document.querySelectorAll('[data-e]').forEach((b) => (b.onclick = () => { at.push({ e: b.dataset.e, x: (Math.random() - .5) * 160, y: (Math.random() - .5) * 100, z: (Math.random() - .5) * 60, vx: 0, vy: 0, vz: 0 }); upd(); }));
document.querySelectorAll('[data-mode]').forEach((b) => (b.onclick = () => { mode = b.dataset.mode; sel = null; document.querySelectorAll('[data-mode]').forEach((q) => q.classList.toggle('on', q === b)); say({ move: 'Move: drag atoms; drag empty space to rotate.', bond: 'Bond: tap two atoms (or drag from one to another). Repeat for double/triple.', cut: 'Cut: tap a bond to weaken/break it, tap an atom to remove it.' }[mode]); }));
$('#clr').onclick = () => { at = []; bd = []; sel = null; upd(); };
$('#spin').onclick = () => { auto = !auto; $('#spin').classList.toggle('on', auto); };
function bond(i, j) {
  if (i === j) return say('An atom cannot bond to itself.');
  for (const k of [i, j]) if (deg(k) >= EL[at[k].e].v) return say(`✗ ${at[k].e} already has ${deg(k)} bond(s) — no free valence. ${WHY[at[k].e]}`);
  const b = bd.find((q) => (q.a === i && q.b === j) || (q.a === j && q.b === i)); const was = b ? b.o : 0; b ? b.o++ : bd.push({ a: i, b: j, o: 1 });
  const e = (BE[key(i, j, was + 1)] || 350) - (was ? BE[key(i, j, was)] || 350 : 0); upd(); say(`✓ ${at[i].e}${['–', '=', '≡'][was]}${at[j].e}: bond formed — releases ${e} kJ/mol.`);
}
function cut(i, j) { const b = bd.find((q) => q.a === i && q.b === j); const e = BE[key(i, j, b.o)] || 350; b.o--; if (!b.o) bd.splice(bd.indexOf(b), 1); upd(); say(`Bond broken: absorbs ${e} kJ/mol (bond breaking costs energy).`); }
function upd() {
  const seen = new Set(), out = []; at.forEach((_, i) => { if (seen.has(i)) return; const st = [i], c = {}; seen.add(i);
    while (st.length) { const k = st.pop(); c[at[k].e] = (c[at[k].e] || 0) + 1; nb(k).forEach((o) => { if (!seen.has(o)) { seen.add(o); st.push(o); } }); }
    const ks = Object.keys(c).sort((p, q) => (c.C ? (p === 'C' ? -1 : q === 'C' ? 1 : p === 'H' ? -1 : q === 'H' ? 1 : 0) : 0) || p.localeCompare(q));
    out.push({ f: ks.map((e) => e + sub(c[e])).join(''), raw: ks.map((e) => e + (c[e] > 1 ? c[e] : '')).join('') }); });
  $('#fm').textContent = out.map((o) => o.f).join(' + ') || '–';
  $('#be').textContent = bd.reduce((s, b) => s + b.o * 0 + (BE[key(b.a, b.b, b.o)] || 350), 0) + ' kJ/mol';
  const free = at.reduce((s, a, i) => s + EL[a.e].v - deg(i), 0);
  $('#nm').textContent = at.length && !free && out.length === 1 ? (NAMES[out[0].raw] || 'stable molecule') : free ? `${free} free valence(s)` : '–';
}
function physics() {
  const P = new Map(); at.forEach((a, i) => P.set(i, a));
  for (let i = 0; i < at.length; i++) for (let j = i + 1; j < at.length; j++) {
    const a = at[i], b = at[j], dx = b.x - a.x, dy = b.y - a.y, dz = b.z - a.z, d = Math.hypot(dx, dy, dz) || 0.01; let t = 0, k = 0.05, two = false;
    const bb = bd.find((q) => (q.a === i && q.b === j) || (q.a === j && q.b === i));
    if (bb) { t = L(i, j, bb.o); two = true; k = 0.12; }
    else { const cm = nb(i).find((c) => nb(j).includes(c)); if (cm !== undefined) { const s = steric(cm), th = (s <= 2 ? 180 : s <= 3 ? 120 : 109.5) * Math.PI / 180, l1 = L(i, cm), l2 = L(j, cm); t = Math.sqrt(l1 * l1 + l2 * l2 - 2 * l1 * l2 * Math.cos(th)); two = true; k = 0.06; } else t = (EL[a.e].r + EL[b.e].r) * 2.6; }
    const diff = d - t; if (!two && diff > 0) continue; const f = k * diff / d; a.vx += dx * f; a.vy += dy * f; a.vz += dz * f; b.vx -= dx * f; b.vy -= dy * f; b.vz -= dz * f;
  }
  let cx = 0, cy = 0, cz = 0; at.forEach((a) => { cx += a.x; cy += a.y; cz += a.z; }); const n = at.length || 1;
  at.forEach((a, i) => { if (!(drag && drag.h === i && mode === 'move')) { a.x += a.vx; a.y += a.vy; a.z += a.vz; } a.vx *= 0.8; a.vy *= 0.8; a.vz *= 0.8; a.x -= cx / n * 0.02; a.y -= cy / n * 0.02; a.z -= cz / n * 0.02; });
}
function render() {
  physics(); if (auto) rot[0] += 0.01; m.clearRect(0, 0, 640, 360); const P = at.map(pr);
  bd.forEach((b) => { const p = P[b.a], q = P[b.b], dx = q.Y - p.Y, dy = p.X - q.X, l = Math.hypot(dx, dy) || 1; m.strokeStyle = '#cfd8e6'; m.lineWidth = 3.5 * Math.min(p.f, q.f);
    for (let k = 0; k < b.o; k++) { const o = (k - (b.o - 1) / 2) * 7; m.beginPath(); m.moveTo(p.X + dx / l * o, p.Y + dy / l * o); m.lineTo(q.X + dx / l * o, q.Y + dy / l * o); m.stroke(); } });
  if (rub) { m.setLineDash([5, 4]); m.strokeStyle = '#E9D8B5'; m.beginPath(); m.moveTo(P[rub.h].X, P[rub.h].Y); m.lineTo(rub.x, rub.y); m.stroke(); m.setLineDash([]); }
  at.map((_, i) => i).sort((i, j) => P[j].Z - P[i].Z).forEach((i) => { const a = at[i], p = P[i], r = EL[a.e].r * p.f * 1.4, gd = m.createRadialGradient(p.X - r / 3, p.Y - r / 3, r / 6, p.X, p.Y, r);
    gd.addColorStop(0, '#fff'); gd.addColorStop(1, EL[a.e].c); m.fillStyle = gd; m.shadowColor = 'rgba(0,0,0,.5)'; m.shadowBlur = 8; m.beginPath(); m.arc(p.X, p.Y, r, 0, 7); m.fill(); m.shadowBlur = 0;
    for (let k = 0; k < EL[a.e].v - deg(i); k++) { const an = k * 2.1 + i; m.fillStyle = '#fff'; m.beginPath(); m.arc(p.X + Math.cos(an) * (r + 5), p.Y + Math.sin(an) * (r + 5), 2.5, 0, 7); m.fill(); }
    if (sel === i) { m.strokeStyle = '#E9D8B5'; m.lineWidth = 2; m.beginPath(); m.arc(p.X, p.Y, r + 9, 0, 7); m.stroke(); }
    m.fillStyle = a.e === 'H' || a.e === 'S' ? '#222' : '#fff'; m.font = `bold ${12 * p.f}px sans-serif`; m.textAlign = 'center'; m.fillText(a.e, p.X, p.Y + 4); });
  requestAnimationFrame(render);
}
const pos = (e) => { const r = mp.getBoundingClientRect(); return [(e.clientX - r.left) * 640 / r.width, (e.clientY - r.top) * 360 / r.height]; };
const hit = (px, py) => at.map((a, i) => [i, pr(a)]).filter(([i, p]) => Math.hypot(p.X - px, p.Y - py) < EL[at[i].e].r * p.f * 1.4 + 5).sort((a, b) => a[1].Z - b[1].Z)[0]?.[0];
const hitBond = (px, py) => bd.find((b) => { const p = pr(at[b.a]), q = pr(at[b.b]), l = (q.X - p.X) ** 2 + (q.Y - p.Y) ** 2, t = Math.max(0, Math.min(1, ((px - p.X) * (q.X - p.X) + (py - p.Y) * (q.Y - p.Y)) / l)); return Math.hypot(px - p.X - t * (q.X - p.X), py - p.Y - t * (q.Y - p.Y)) < 9; });
mp.onpointerdown = (e) => { mp.setPointerCapture(e.pointerId); const [px, py] = pos(e); drag = { px, py, h: hit(px, py) }; if (mode === 'bond' && drag.h !== undefined) rub = { h: drag.h, x: px, y: py }; };
mp.onpointermove = (e) => { if (!drag) return; const [px, py] = pos(e), dx = px - drag.px, dy = py - drag.py; drag.px = px; drag.py = py; if (rub) { rub.x = px; rub.y = py; return; }
  if (mode === 'move' && drag.h !== undefined) { const a = at[drag.h], f = pr(a).f, [ry, rx] = rot, c = Math.cos(ry), s = Math.sin(ry), cx = Math.cos(rx), sx = Math.sin(rx), X = dx / f, Y = dy / f, Z = -Y * sx; a.x += X * c - Z * s; a.z += X * s + Z * c; a.y += Y * cx; a.vx = a.vy = a.vz = 0; }
  else if (drag.h === undefined) { rot[0] += dx * 0.01; rot[1] = Math.max(-1.5, Math.min(1.5, rot[1] + dy * 0.01)); } };
mp.onpointerup = (e) => { if (!drag) return; const [px, py] = pos(e), h = hit(px, py), d0 = drag.h; rub = null;
  if (mode === 'bond') { if (d0 !== undefined && h !== undefined && h !== d0) { bond(d0, h); sel = null; } else if (d0 !== undefined && h === d0) { if (sel !== null && sel !== h) { bond(sel, h); sel = null; } else sel = h; } else sel = null; }
  if (mode === 'cut') { const b = h === undefined ? hitBond(px, py) : null; if (h !== undefined) { at.splice(h, 1); bd = bd.filter((q) => q.a !== h && q.b !== h).map((q) => ({ ...q, a: q.a > h ? q.a - 1 : q.a, b: q.b > h ? q.b - 1 : q.b })); upd(); say('Atom removed.'); } else if (b) cut(b.a, b.b); }
  drag = null; };
upd(); render();

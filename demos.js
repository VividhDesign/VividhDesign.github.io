import { SIFT, EVID, SAMPLES } from './data.js';
import { analyze, segments } from './engine/analyze.js';
export const $ = (s, el = document) => el.querySelector(s);
export const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const still = matchMedia('(prefers-reduced-motion:reduce)');
const num = (n) => n.toLocaleString('en-IN');

/** Bars that keep their elements, so widths animate. rows: [label, value text, share 0..1, highlight] */
function bars(el, rows) {
  if (el.children.length !== rows.length) el.innerHTML = rows.map(() => '<div><span></span><span></span><u><i></i></u></div>').join('');
  rows.forEach(([a, b, w, hi], i) => { const d = el.children[i]; d.className = hi ? 'hi' : ''; d.children[0].textContent = a; d.children[1].textContent = b; $('i', d).style.width = Math.max(w > 0 ? .6 : 0, w * 100) + '%'; });
}
/** Calls draw(ms) every frame, only while the element is on screen. */
function loop(el, draw) {
  let on = false, last = 0;
  const f = (t) => { if (!on) return; draw(Math.min(50, t - last || 16)); last = t; requestAnimationFrame(f); };
  new IntersectionObserver(([e]) => { const was = on; on = e.isIntersecting; if (on && !was) { last = 0; requestAnimationFrame(f); } }).observe(el);
}
function fit(cv) { const d = Math.min(devicePixelRatio || 1, 2), w = cv.clientWidth, h = cv.clientHeight; if (cv.width !== Math.round(w * d) || cv.height !== Math.round(h * d)) { cv.width = Math.round(w * d); cv.height = Math.round(h * d); } const c = cv.getContext('2d'); c.setTransform(d, 0, 0, d, 0, 0); return [c, w, h]; }

export function strata() {
  const s = $('#ef'), draw = () => {
    const r = SIFT[s.value], top = Math.max(r[2], r[4], r[6]), p = (x) => (x * 100).toFixed(1) + '%';
    $('#efRecall').textContent = p(r[1]); $('#efVal').textContent = r[0]; s.setAttribute('aria-valuetext', `effort ${r[0]}, ${p(r[1])} found`);
    bars($('#efBars'), [['Strata', num(r[2]) + ' searches a second', r[2] / top, 1], [`FAISS, finding ${p(r[3])}`, num(r[4]), r[4] / top], [`hnswlib, finding ${p(r[5])}`, num(r[6]), r[6] / top]]);
  };
  s.oninput = draw; draw();
}

const KX = 96.6, KY = 111, BOX = { w: 73.9, e: 78.35, s: 27.95, n: 31.35 };
const FIRES = [['Sangrur', 30.25, 75.84], ['Mansa', 29.99, 75.40], ['Ludhiana', 30.90, 75.85]];
const TOWNS = [['Delhi', 28.65, 77.20, 'right', 4], ['Patiala', 30.34, 76.39], ['Karnal', 29.69, 76.99], ['Rohtak', 28.89, 76.61, 'left'], ['Hisar', 29.15, 75.72], ['Meerut', 28.98, 77.71, 'left', -17]];
/** Hours until smoke from one fire reaches a town under a steady wind, or null if it misses. */
export function arrival(fire, town, bearing, kmh) {
  const x = (town[2] - fire[2]) * KX, y = (town[1] - fire[1]) * KY, a = bearing * Math.PI / 180, along = x * Math.sin(a) + y * Math.cos(a), across = Math.abs(x * Math.cos(a) - y * Math.sin(a));
  return along > 0 && across < 14 + along * .11 ? along / kmh : null;
}
export function smoke() {
  const cv = $('#smoke'), dir = $('#windDir'), spd = $('#windSpd');
  let puffs = [], clock = 0;
  const first = (t) => FIRES.map((f) => [arrival(f, t, +dir.value, +spd.value), f[0]]).filter((x) => x[0] !== null && x[0] <= 36).sort((a, b) => a[0] - b[0])[0];
  const text = () => {
    $('#windV').textContent = spd.value + ' km/h';
    const a = first(TOWNS[0]);
    $('#smokeSay').textContent = a ? `Smoke from ${a[1]} reaches Delhi in about ${Math.max(1, Math.round(a[0]))} hours` : 'This wind carries the smoke past Delhi';
  };
  dir.oninput = spd.oninput = text; text();
  const place = (w, h) => (lat, lon) => [(lon - BOX.w) / (BOX.e - BOX.w) * w, (BOX.n - lat) / (BOX.n - BOX.s) * h];
  const step = (ms) => {
    const hrs = ms / 1000 * 3.2, a = dir.value * Math.PI / 180; clock += hrs;
    while (clock > .32) { clock -= .32; for (const f of FIRES) puffs.push({ lat: f[1] + (Math.random() - .5) * .05, lon: f[2] + (Math.random() - .5) * .05, age: 0, a: (Math.random() - .5) * .16 }); }
    for (const p of puffs) { p.age += hrs; p.lat += Math.cos(a + p.a) * spd.value * hrs / KY; p.lon += Math.sin(a + p.a) * spd.value * hrs / KX; }
    puffs = puffs.filter((p) => p.age < 30 && p.lon < BOX.e + .5 && p.lon > BOX.w - .5 && p.lat > BOX.s - .5 && p.lat < BOX.n + .5);
  };
  for (let i = 0; i < 320; i++) step(16); // open with smoke already in the air
  const draw = (ms) => {
    if (!still.matches) step(ms);
    const [c, w, h] = fit(cv); if (!w) return; const at = place(w, h);
    const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#173a45'); g.addColorStop(1, '#235a5f'); c.fillStyle = g; c.fillRect(0, 0, w, h);
    const px = w / ((BOX.e - BOX.w) * KX);
    for (const p of puffs) { const [x, y] = at(p.lat, p.lon), r = (7 + p.age * spd.value * .1) * px + 3; c.globalAlpha = Math.max(0, .3 * (1 - p.age / 30)); c.fillStyle = '#f0ddc5'; c.beginPath(); c.arc(x, y, r, 0, 6.283); c.fill(); }
    c.globalAlpha = 1; const fs = w < 420 ? 13 : 15; c.font = `600 ${fs}px "Anek Latin",sans-serif`; c.textBaseline = 'middle';
    const word = (s, x, y) => { c.lineWidth = 4; c.lineJoin = 'round'; c.strokeStyle = '#102a32'; c.strokeText(s, x, y); c.fillStyle = '#fff'; c.fillText(s, x, y); };
    for (const t of TOWNS) { const [x, y] = at(t[1], t[2]), a = first(t), big = t[0] === 'Delhi', s = t[0] + (a ? ` ${Math.max(1, Math.round(a[0]))} h` : ''); c.fillStyle = a ? '#ffc233' : '#fff'; c.beginPath(); c.arc(x, y, big ? 8 : 5, 0, 6.283); c.fill(); const left = t[3] === 'left'; c.textAlign = left ? 'right' : 'left'; word(s, x + (left ? (t[4] ? 14 : -13) : 13), y + (t[4] || 0)); }
    for (const f of FIRES) { const [x, y] = at(f[1], f[2]), k = still.matches ? 1 : 1 + Math.sin(performance.now() / 110 + f[1] * 9) * .13; c.fillStyle = '#ff5a1f'; c.beginPath(); c.moveTo(x, y - 14 * k); c.bezierCurveTo(x + 11, y - 3, x + 8, y + 7, x, y + 7); c.bezierCurveTo(x - 8, y + 7, x - 11, y - 3, x, y - 14 * k); c.fill(); c.fillStyle = '#ffd23f'; c.beginPath(); c.arc(x, y + 2, 3.4, 0, 6.283); c.fill(); c.textAlign = 'right'; word(f[0], x - 13, y); }
    const a = dir.value * Math.PI / 180, cx = 42, cy = h - 42; c.save(); c.translate(cx, cy); c.fillStyle = '#102a32'; c.beginPath(); c.arc(0, 0, 28, 0, 6.283); c.fill(); c.rotate(a); c.fillStyle = '#fff'; c.beginPath(); c.moveTo(0, -20); c.lineTo(10, 14); c.lineTo(0, 7); c.lineTo(-10, 14); c.fill(); c.restore();
  };
  loop(cv, draw); if (still.matches) { const re = () => { text(); draw(0); }; dir.oninput = spd.oninput = re; }
  let from = null;
  cv.onpointerdown = (e) => { from = [e.clientX, e.clientY]; cv.setPointerCapture(e.pointerId); };
  cv.onpointermove = (e) => { if (!from) return; const x = e.clientX - from[0], y = e.clientY - from[1]; if (Math.hypot(x, y) > 14) { dir.value = Math.round((Math.atan2(x, -y) * 180 / Math.PI + 360) % 360); dir.oninput(); } };
  cv.onpointerup = cv.onpointercancel = () => { from = null; };
}

export function pehle() {
  const box = $('#msg'), ch = $('#samples'), V = { scam_likely: 'This looks like a known scam', suspicious: 'Be careful with this one', no_known_pattern: 'No known trick found' };
  ch.innerHTML = SAMPLES.map(([n], i) => `<button type="button" data-i="${i}">${esc(n)}</button>`).join('');
  const run = () => {
    const r = analyze(box.value), empty = !box.value.trim();
    $('#msgV').textContent = empty ? 'Paste a message above' : V[r.verdict];
    $('#msgT').innerHTML = segments(r.text, r.spans).map((s) => (s.kind ? `<mark>${esc(s.text)}</mark>` : esc(s.text))).join('');
    const p = r.patterns[0], name = p && (p.label?.en || p.name?.en || p.title?.en);
    $('#msgW').textContent = empty ? '' : (name ? `Matches: ${name}. ` : '') + (r.verdict === 'no_known_pattern' ? 'That doesn’t mean it is safe. If it asks for money, an OTP or a PIN, ask someone you trust first.' : 'Don’t pay, click or share an OTP. If money is already gone, call 1930 in India.');
    [...ch.children].forEach((b) => b.setAttribute('aria-pressed', SAMPLES[b.dataset.i][1] === box.value));
  };
  ch.onclick = (e) => { const b = e.target.closest('button'); if (b) { box.value = SAMPLES[b.dataset.i][1]; run(); } };
  box.oninput = run; box.value = SAMPLES[0][1]; run();
}

const LANE = [[330, 108], [470, 108], [600, 380], [300, 380]];
export const inside = (x, y, P = LANE) => P.reduce((hit, [xi, yi], i) => { const [xj, yj] = P[(i + P.length - 1) % P.length]; return (yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi ? !hit : hit; }, false);
export function kavach() {
  const s = $('#floor'), log = $('#kLog'), lie = $('#lie'); let x = 170, y = 292, frames = 0, down = 0, state = '', drag = null, truck = 0;
  const rack = (x) => `<g transform="translate(${x} 0)"><path d="M0 0h84v104H0z" fill="#5c6a74"/><path d="M6 8h72v26H6zM6 42h72v26H6zM6 76h72v22H6z" fill="#3e4a53"/><path d="M10 14h26v20H10zM42 18h30v16H42zM12 48h34v20H12zM52 52h22v16H52zM10 80h22v18H10zM38 82h34v16H38z" fill="#c98f4e"/><path d="M10 14h26v6H10zM42 18h30v5H42zM12 48h34v6H12zM52 52h22v5H52zM10 80h22v5H10zM38 82h34v5H38z" fill="#e0ad70"/></g>`;
  s.innerHTML = `<path d="M0 0h640v380H0z" fill="#aab4b8"/><path d="M0 0h640v108H0z" fill="#7d8a92"/>${[10, 104, 198, 480, 574].map(rack).join('')}
  <path d="M60 108h120L120 380H-60z" fill="#4c8fc7"/><path d="M${LANE.map((p) => p.join(' ')).join('L')}z" fill="#d5383a"/><path d="M400 118l3 40M409 190l5 50M420 275l7 70" stroke="#fff" stroke-width="7" stroke-dasharray="26 14"/>
  <g id="truck"><ellipse cx="0" cy="4" rx="46" ry="9" fill="#0003"/><path d="M-34-48h50l12 24v24h-62z" fill="#f2b01e"/><path d="M-34-20h62V0h-62z" fill="#c98a0a"/><path d="M-26-84h34v36h-34z" fill="#26323a"/><path d="M-22-80h26v28h-26z" fill="#9fc4d6"/><path d="M34-88h7V2h-7zM41-6h24v6H41z" fill="#39454d"/><circle cx="-20" cy="2" r="10" fill="#1c252b"/><circle cx="18" cy="2" r="10" fill="#1c252b"/></g>
  <g id="man" tabindex="0" aria-label="Worker"><rect x="-44" y="-128" width="88" height="142" fill="transparent"/><g id="bod"><ellipse cx="0" cy="2" rx="25" ry="7" fill="#0004"/><path d="M-14-44h12V0h-14zM2-44h12l2 44H2z" fill="#26364a"/><path d="M-19-88q19-9 38 0l-2 46h-34z" fill="#f47a20"/><path d="M-19-70h38v7h-38zM-12-91h6v49h-6zM6-91h6v49H6z" fill="#f7ee7a"/><path d="M-19-86l-9 36 7 3 9-30zM19-86l9 36-7 3-9-30z" fill="#dc6a16"/><circle cx="0" cy="-101" r="12" fill="#a86d47"/><path d="M-15-103a15 15 0 0 1 30 0z" fill="#ffd62e"/><path d="M-17-104h34v4h-34z" fill="#e0b400"/></g></g>
  <g id="cvbox" pointer-events="none" fill="none" stroke-width="3.500"><path/><rect stroke="none" height="25" rx="3"/><text font-size="17" font-weight="700" fill="#fff"></text></g>`;
  const man = $('#man', s), bod = $('#bod', s), [path, tag, txt] = $('#cvbox', s).children, tr = $('#truck', s);
  const say = (t) => { if (log.textContent !== t) log.textContent = t; };
  const move = (nx, ny) => { x = Math.max(36, Math.min(604, nx)); y = Math.max(150, Math.min(366, ny)); };
  const draw = (ms) => {
    truck = (truck + ms / 6500) % 1; const tt = truck < .5 ? truck * 2 : 2 - truck * 2, ty = 150 + tt * 205, k = .55 + tt * .75; tr.setAttribute('transform', `translate(${410 + tt * 32} ${ty}) scale(${(still.matches ? 1 : 1) * k} ${k})`);
    const m = .72 + (y - 150) / 480; man.setAttribute('transform', `translate(${x} ${y}) scale(${m})`); bod.setAttribute('transform', down ? 'rotate(82) translate(-6 40)' : '');
    (ty > y ? man.after(tr) : man.before(tr));
    if (inside(x, y)) frames++; else frames = 0; if (down) down += ms;
    const now = down > 4000 ? 'MAN DOWN' : frames > 12 ? 'IN DANGER ZONE' : down ? 'DOWN' : 'NORMAL', bad = now === 'MAN DOWN' || now === 'IN DANGER ZONE';
    if (now !== state) { state = now; say({ 'MAN DOWN': 'Alert: worker 3 is down and not moving', 'IN DANGER ZONE': 'Alert: worker 3 entered the forklift lane', DOWN: 'On the floor. Counting to 4 seconds…', NORMAL: 'Worker 3 is safe' }[now]); }
    const c = bad ? '#b3101c' : now === 'DOWN' ? '#9a5b00' : '#0c6b3f', bw = (down ? 150 : 64) * m, bh = (down ? 62 : 126) * m, bx = x - (down ? 22 * m : bw / 2), by = y - bh + (down ? 14 : 8) * m, q = 15;
    path.setAttribute('stroke', c); path.setAttribute('d', `M${bx} ${by + q}V${by}h${q}M${bx + bw - q} ${by}h${q}v${q}M${bx + bw} ${by + bh - q}v${q}h${-q}M${bx + q} ${by + bh}h${-q}v${-q}`);
    const label = `ID 3  ${now}`, lw = label.length * 9.6 + 14, lx = Math.max(4, Math.min(636 - lw, bx)); tag.setAttribute('x', lx); tag.setAttribute('y', by - 30); tag.setAttribute('width', lw); tag.setAttribute('fill', c); txt.setAttribute('x', lx + 8); txt.setAttribute('y', by - 12); txt.textContent = label;
  };
  loop(s, draw);
  const pt = (e) => { const r = s.getBoundingClientRect(); return [(e.clientX - r.left) / r.width * 640, (e.clientY - r.top) / r.height * 380]; };
  s.onpointerdown = (e) => { const [a, b] = pt(e); drag = e.target.closest('#man') ? [x - a, y - b] : [0, 0]; s.setPointerCapture(e.pointerId); move(a + drag[0], b + drag[1]); };
  s.onpointermove = (e) => { if (drag) { const [a, b] = pt(e); move(a + drag[0], b + drag[1]); } };
  s.onpointerup = s.onpointercancel = () => { drag = null; };
  man.onkeydown = (e) => { const d = { ArrowLeft: [-14, 0], ArrowRight: [14, 0], ArrowUp: [0, -14], ArrowDown: [0, 14] }[e.key]; if (d) { e.preventDefault(); move(x + d[0], y + d[1]); } };
  lie.onclick = () => { down = down ? 0 : 1; lie.textContent = down ? 'Get up' : 'Lie down'; };
}

export function evident() {
  const el = $('#evSet'), T = [['Science papers', 1], ['Nutrition', 2], ['Finance', 3], ['Show the wait instead', 4]];
  const show = (k) => {
    const top = Math.max(...EVID.map((r) => r[k])), slow = k === 4;
    bars($('#evBars'), EVID.map((r) => [r[0], slow ? num(r[4]) + ' ms' : r[k].toFixed(3), r[k] / (slow ? top : .8), r[0].startsWith('Tuned')]));
    $('#evNote').textContent = slow ? 'Median wait for one search on the finance set. The large re-ranker takes about 170 times as long as the hybrid and gives worse results, so I left it out.' : `Quality score (nDCG@10, higher is better) on ${['', 'SciFact', 'NFCorpus', 'FiQA'][k]}, a public benchmark. The tuned hybrid wins on all three.`;
    [...el.children].forEach((b, i) => b.setAttribute('aria-pressed', T[i][1] === k));
  };
  el.innerHTML = T.map(([n], i) => `<button type="button" data-i="${i}">${n}</button>`).join('');
  el.onclick = (e) => { const b = e.target.closest('button'); if (b) show(T[b.dataset.i][1]); }; show(3);
}

export function keys() {
  const cv = $('#keys'), N = 2000, C = 50, bad = new Float32Array(N), order = [...Array(N).keys()].sort(() => Math.random() - .5), ok = new Set(order.slice(0, 25));
  let mode = 0, t = 1e9, raf = 0; const run = $('#compact'), fix = $('#patch'), say = $('#bugSay b');
  const draw = (ms) => {
    const [c, w, h] = fit(cv), sx = w / C, sy = h / (N / C), r = Math.min(sx, sy) * .36; t += ms; c.clearRect(0, 0, w, h);
    const wave = still.matches ? 1e9 : t / 1100 * (C + N / C); let wrong = 0;
    for (let i = 0; i < N; i++) { const x = i % C, y = Math.floor(i / C), want = mode === 1 && !ok.has(i) ? 1 : 0; if (x + y < wave) bad[i] += (want - bad[i]) * (still.matches ? 1 : .22); if (bad[i] > .5) wrong++; }
    for (const pass of [0, 1]) { c.fillStyle = pass ? '#ffc233' : '#ffffff73'; c.beginPath(); for (let i = 0; i < N; i++) if ((bad[i] > .5) === !!pass) { const j = pass ? bad[i] * r * 1.18 : r * .8, x = (i % C + .5) * sx, y = (Math.floor(i / C) + .5) * sy; c.moveTo(x + j, y); c.arc(x, y, j, 0, 6.283); } c.fill(); }
    const txt = wrong ? `${num(wrong)} of 2,000 keys return the wrong vector` : mode === 2 ? '2,000 keys, all correct again' : '2,000 keys, all correct'; if (say.textContent !== txt && (t > 1300 || still.matches)) say.textContent = txt;
  };
  const go = () => { cancelAnimationFrame(raf); t = 0; let last = performance.now(); const f = (n) => { draw(n - last); last = n; if (t < 1900) raf = requestAnimationFrame(f); }; raf = requestAnimationFrame(f); };
  run.onclick = () => { mode = 1; run.disabled = true; fix.disabled = false; fix.focus({ preventScroll: true }); go(); };
  fix.onclick = () => { mode = 2; fix.disabled = true; run.disabled = false; run.focus({ preventScroll: true }); go(); };
  new ResizeObserver(() => draw(0)).observe(cv); draw(0);
}

export function fall() {
  const LAND = 900, b = $('#fallBtn'), say = $('#fallSay'), fig = $('#figure'); let state = 'idle', t0 = 0, timer = 0, raf = 0;
  fig.innerHTML = `<path d="M0 318h420v42H0z" fill="#e5a51c"/><path d="M0 318h420v5H0z" fill="#22101926"/><ellipse id="shade" cx="150" cy="322" rx="46" ry="7" fill="#22101940"/><g id="bag"></g><g id="body" stroke="#221019" stroke-linecap="round" stroke-linejoin="round" fill="none"><path id="legs" d="M150 218L136 268L132 316M150 218L166 268L168 316" stroke-width="21"/><path d="M150 214V138" stroke-width="42"/><path id="arms" d="M136 132L118 176L122 212M164 132L184 174L180 210" stroke-width="15"/><circle cx="150" cy="84" r="25" fill="#221019" stroke="none"/><path d="M130 200h40" stroke="#b0124f" stroke-width="13" stroke-linecap="butt"/><circle cx="150" cy="200" r="5" fill="#fff" stroke="none"/></g>`;
  const body = $('#body', fig), bag = $('#bag', fig), sh = $('#shade', fig), arms = $('#arms', fig);
  const pose = (k) => { const e = Math.min(1, Math.max(0, k)) ** 2.1; body.setAttribute('transform', `rotate(${e * 86} 158 316) translate(0 ${-e * 3})`); sh.setAttribute('cx', 150 + e * 110); sh.setAttribute('rx', 46 + e * 80); arms.setAttribute('d', `M136 132L${118 - e * 14} ${176 - e * 40}L${122 - e * 34} ${212 - e * 96}M164 132L${184 + e * 14} ${174 - e * 44}L${180 + e * 34} ${210 - e * 104}`); };
  const puff = (f) => { bag.innerHTML = f ? `<ellipse cx="292" cy="${312 - 22 * f}" rx="${112 * f}" ry="${31 * f}" fill="#fff" stroke="#221019" stroke-width="4"/>` : ''; };
  const rows = (you) => bars($('#fallBars'), [['You', you === null ? 'not yet' : you + ' ms before landing', (you || 0) / LAND, 1], ['Airbag needs', '333 ms', 333 / LAND], ['My model', '763 ms', 763 / LAND]]);
  const text = (s) => { say.textContent = s; }, label = (s) => { b.textContent = s; };
  const end = (s, you) => { state = 'idle'; label('Try again'); text(s); rows(you); };
  const tick = (now) => {
    const k = (now - t0) / LAND; pose(k);
    if (state === 'caught') puff(Math.min(1, (now - caught) / 333));
    if (k >= 1) { if (state === 'fall') end('Too late. No one called it in time.', 0); else if (state === 'caught') end(lead >= 333 ? `Caught. You gave the airbag ${lead} ms.` : `Spotted, but ${lead} ms is too short for the airbag.`, lead); return; }
    raf = requestAnimationFrame(tick);
  };
  let caught = 0, lead = 0;
  b.onpointerdown = (e) => { if (e.button) return; press(); }; b.onclick = (e) => { if (!e.detail) press(); }; // detail 0: keyboard or screen reader
  function press() {
    if (state === 'idle') { cancelAnimationFrame(raf); clearTimeout(timer); pose(0); puff(0); state = 'wait'; label('Falling!'); text('Watch the figure…'); timer = setTimeout(() => { state = 'fall'; t0 = performance.now(); raf = requestAnimationFrame(tick); }, 1600 + Math.random() * 2600); }
    else if (state === 'wait') { clearTimeout(timer); end('False alarm. The figure was still standing.', null); }
    else if (state === 'fall') { caught = performance.now(); lead = Math.max(0, Math.round(LAND - (caught - t0))); state = 'caught'; }
  }
  pose(0); rows(null);
}

export function coffee() {
  const s = $('#mug'), b = $('#pour'), say = $('#pourSay'); let level = .3, on = false;
  s.innerHTML = `<defs><clipPath id="in"><path d="M118 122h184l-26 218a16 16 0 0 1-16 14H160a16 16 0 0 1-16-14z"/></clipPath><linearGradient id="cof" x1="0" x2="1"><stop stop-color="#5b2c14"/><stop offset=".45" stop-color="#8a4a24"/><stop offset="1" stop-color="#4a210d"/></linearGradient></defs>
  <ellipse cx="210" cy="362" rx="150" ry="13" fill="#1d0b04"/><path id="stream" d="M206 0h9v340h-9z" fill="#6d361a" opacity="0"/><path d="M118 122h184l-26 218a16 16 0 0 1-16 14H160a16 16 0 0 1-16-14z" fill="#fff" opacity=".13"/>
  <g clip-path="url(#in)"><g id="liq"><path id="surf" fill="url(#cof)"/><path id="foam" fill="#e7bd8b"/></g><path d="M100 122h30l22 232h-30z" fill="#fff" opacity=".1"/></g>
  ${[0, 1, 2, 3, 4, 5].map((i) => `<path d="M${142 + i * 27} 150L${152 + i * 23} 338" stroke="#fff" stroke-width="4" opacity=".17"/>`).join('')}<path d="M112 114h196v12H112z" fill="#fff" opacity=".5"/><path d="M118 122h184l-26 218a16 16 0 0 1-16 14H160a16 16 0 0 1-16-14z" fill="none" stroke="#fff" stroke-width="4" opacity=".6"/>
  <g id="steam" fill="none" stroke="#fff3e6" stroke-width="9" stroke-linecap="round"><path/><path/><path/></g>`;
  const steam = [...$('#steam', s).children], surf = $('#surf', s), foam = $('#foam', s), stream = $('#stream', s);
  const draw = (ms) => {
    if (on && level < 1) { level = Math.min(1, level + ms / 2600); if (level === 1) { on = false; b.textContent = 'Drink it'; say.textContent = 'That’s a full glass. Thank you, that was lovely.'; } else say.textContent = 'Pouring…'; }
    const t = still.matches ? 0 : performance.now(), y = 350 - level * 208, wob = on ? 5 : 2;
    let d = `M90 ${y}`; for (let x = 90; x <= 330; x += 20) d += `L${x} ${(y + Math.sin(x / 26 + t / 190) * wob).toFixed(1)}`;
    surf.setAttribute('d', d + 'V360H90z'); foam.setAttribute('d', d + `V${y + 7 + level * 13}H90z`);
    stream.setAttribute('opacity', on ? 1 : 0); stream.setAttribute('d', `M206 0h9v${y}h-9z`);
    steam.forEach((p, i) => { const x = 165 + i * 45, o = Math.sin(t / 700 + i * 2) * 13; p.setAttribute('d', `M${x} 98q${14 + o} -20 0 -40t${o} -38`); p.setAttribute('opacity', (level * .42 * (.6 + .4 * Math.sin(t / 900 + i))).toFixed(2)); });
  };
  loop(s, draw); if (still.matches) draw(0);
  const start = (e) => { if (e?.button) return; if (level === 1) { level = .06; b.textContent = 'Hold to pour'; say.textContent = 'Empty again. That was quick.'; return; } on = true; }, stop = () => { if (on) { on = false; say.textContent = 'Keep going, it isn’t full yet.'; } };
  b.onpointerdown = (e) => { start(e); try { b.setPointerCapture(e.pointerId); } catch { /* pointer already gone */ } }; b.onpointerup = b.onpointercancel = stop; b.oncontextmenu = (e) => e.preventDefault();
  b.onkeydown = (e) => { if ((e.key === ' ' || e.key === 'Enter') && !e.repeat) { e.preventDefault(); start(); } }; b.onkeyup = b.onblur = stop;
}

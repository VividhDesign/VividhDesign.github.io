// The hero: a name made of points, with a small layered graph search (the HNSW idea) running on it.
const M = 8, EF = 24, K = 10;

/** Three layers of nearest-neighbour graphs: all points, about 1 in 10, about 1 in 100. */
export function buildGraph(pts, rnd = Math.random) {
  const level = pts.map((_, i) => (i < 5 ? 2 : rnd() < .01 ? 2 : rnd() < .1 ? 1 : 0));
  // The first five points would all sit in one corner, so spread the top layer out.
  for (let i = 0; i < 5; i++) { const j = Math.floor((i + .5) / 5 * pts.length); level[i] = level[i] === 2 ? 0 : level[i]; level[j] = 2; }
  const layers = [0, 1, 2].map((L) => {
    const ids = pts.map((_, i) => i).filter((i) => level[i] >= L), near = new Map();
    for (const a of ids) {
      const best = [];
      for (const b of ids) {
        if (a === b) continue;
        const d = (pts[a].x - pts[b].x) ** 2 + (pts[a].y - pts[b].y) ** 2;
        if (best.length < M || d < best[best.length - 1][0]) { let k = best.length; while (k && best[k - 1][0] > d) k--; best.splice(k, 0, [d, b]); if (best.length > M) best.pop(); }
      }
      near.set(a, best.map((x) => x[1]));
    }
    return { ids, near };
  });
  return { layers, entry: layers[2].ids[0] };
}

/** Greedy descent through the top layers, then a beam search at the bottom. */
export function search(pts, g, q) {
  const seen = new Map(), dist = (i) => { if (!seen.has(i)) seen.set(i, (pts[i].x - q.x) ** 2 + (pts[i].y - q.y) ** 2); return seen.get(i); };
  let at = g.entry; const path = [at];
  for (const L of [2, 1]) for (;;) {
    let next = at;
    for (const b of g.layers[L].near.get(at)) if (dist(b) < dist(next)) next = b;
    if (next === at) break;
    path.push(at = next);
  }
  dist(at);
  const beam = [at], open = [at], done = new Set([at]);
  while (open.length) {
    open.sort((a, b) => dist(a) - dist(b));
    const c = open.shift();
    if (beam.length >= EF && dist(c) > dist(beam[beam.length - 1])) break;
    for (const b of g.layers[0].near.get(c)) {
      if (done.has(b)) continue; done.add(b);
      if (beam.length < EF || dist(b) < dist(beam[beam.length - 1])) { open.push(b); beam.push(b); beam.sort((a, z) => dist(a) - dist(z)); if (beam.length > EF) beam.pop(); }
    }
  }
  const top = beam.slice(0, K);
  if (top[0] !== at) path.push(top[0]);
  return { path, top, checked: seen.size };
}
export const exact = (pts, q) => pts.map((p, i) => [(p.x - q.x) ** 2 + (p.y - q.y) ** 2, i]).sort((a, b) => a[0] - b[0]).slice(0, K).map((x) => x[1]);

export function startCloud(cv, say) {
  const cx = cv.getContext('2d'), still = matchMedia('(prefers-reduced-motion:reduce)');
  let W = 0, H = 0, pts = [], g = null, run = null, mouse = null, touched = false, on = true, last = 0, nextAuto = 0, raf = 0, col = {};
  const colours = () => { const s = getComputedStyle(document.documentElement); col = { a: s.getPropertyValue('--p1').trim(), b: s.getPropertyValue('--p2').trim(), c: s.getPropertyValue('--p3').trim() }; };

  function layout() {
    const r = cv.getBoundingClientRect(), dpr = Math.min(devicePixelRatio || 1, 2);
    if (!r.width || (Math.abs(r.width - W) < 2 && Math.abs(r.height - H) < 90)) return; // phone toolbars resize the height a little
    W = r.width; H = r.height; cv.width = W * dpr; cv.height = H * dpr; cx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const intro = cv.parentElement.querySelector('.intro'), free = parseFloat(getComputedStyle(intro).paddingTop) + intro.offsetTop;
    const o = document.createElement('canvas'), c = o.getContext('2d', { willReadFrequently: true });
    const font = (s) => `800 ${s}px "Anek Devanagari","Kohinoor Devanagari","Noto Sans Devanagari","Nirmala UI",sans-serif`;
    // Measure real ink at 160px: browsers disagree on the reported height of Hindi vowel signs.
    o.width = 900; o.height = 420; c.font = font(160); c.fillText('विविध', 100, 240);
    const t = c.getImageData(0, 0, 900, 420).data; let x0 = 900, x1 = 0, y0 = 420, y1 = 0;
    for (let y = 0; y < 420; y++) for (let x = 0; x < 900; x++) if (t[(y * 900 + x) * 4 + 3] > 120) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
    if (x1 <= x0) return;
    const k = Math.min(W * .9 / (x1 - x0), (free - 64) / (y1 - y0));
    o.width = Math.ceil(W); o.height = Math.ceil(free); c.font = font(160 * k);
    c.fillText('विविध', W / 2 - ((x0 + x1) / 2 - 100) * k, free / 2 - 6 - ((y0 + y1) / 2 - 240) * k);
    const data = c.getImageData(0, 0, o.width, o.height).data, ink = (x, y) => x >= 0 && y >= 0 && x < o.width && y < o.height && data[((y | 0) * o.width + (x | 0)) * 4 + 3] > 120;
    let area = 0; for (let y = 0; y < o.height; y += 3) for (let x = 0; x < o.width; x += 3) if (ink(x, y)) area += 9;
    const want = W < 700 ? 800 : 1500, step = Math.max(4, Math.sqrt(area / want / .866)), R = Math.max(1.5, step * .3);
    pts = [];
    for (let y = 0, row = 0; y < o.height; y += step * .866, row++) for (let x = row % 2 ? step / 2 : 0; x < o.width; x += step) {
      const px = x + (Math.random() - .5) * step * .5, py = y + (Math.random() - .5) * step * .5;
      if (!ink(px, py)) continue;
      const f = Math.sin(px / W * 7 + 1) + Math.sin(py / free * 4 + px / W * 3) + (Math.random() - .5) * 1.1;
      pts.push({ x: px, y: py, dx: still.matches ? 0 : (Math.random() - .5) * W * .5, dy: still.matches ? 0 : (Math.random() - .5) * 420, vx: 0, vy: 0, r: R * (.72 + Math.random() * .55), c: f > .55 ? 'a' : f < -.35 ? 'c' : 'b' });
    }
    if (pts.length < 40) { g = null; return; }
    g = buildGraph(pts); run = null; nextAuto = performance.now() + 1500;
    if (still.matches) query({ x: W * .62, y: free * .5 }, true);
    kick();
  }

  function query(q, auto) {
    if (!g) return;
    const r = search(pts, g, q), truth = new Set(exact(pts, q)), hit = r.top.filter((i) => truth.has(i)).length;
    run = { q, ...r, t: performance.now(), auto };
    const hops = r.path.length - 1;
    say(`${hops} ${hops === 1 ? 'hop' : 'hops'}, ${r.checked} of ${pts.length.toLocaleString('en-IN')} points checked, ${hit} of ${K} true nearest found`, auto);
    nextAuto = performance.now() + 5200; kick();
  }

  function frame(now) {
    raf = 0; if (!on || !g) return;
    const dt = Math.min(2, (now - last) / 16.7 || 1); last = now;
    if (!still.matches && !touched && now > nextAuto) { const p = pts[Math.floor(Math.random() * pts.length)]; query({ x: p.x + 8, y: p.y + 6 }, true); }
    cx.clearRect(0, 0, W, H);
    let moving = false;
    for (const p of pts) {
      if (mouse) { const ax = p.x + p.dx - mouse.x, ay = p.y + p.dy - mouse.y, d = Math.hypot(ax, ay); if (d < 80 && d > .1) { const f = (1 - d / 80) * 1.5 * dt; p.vx += ax / d * f; p.vy += ay / d * f; } }
      p.vx = (p.vx - p.dx * .02 * dt) * .87 ** dt; p.vy = (p.vy - p.dy * .02 * dt) * .87 ** dt;
      p.dx += p.vx * dt; p.dy += p.vy * dt;
      if (Math.abs(p.dx) + Math.abs(p.dy) > .4) moving = true;
    }
    const at = (i) => [pts[i].x + pts[i].dx, pts[i].y + pts[i].dy];
    for (const k of ['a', 'b', 'c']) { cx.fillStyle = col[k]; cx.beginPath(); for (const p of pts) if (p.c === k) { const x = p.x + p.dx, y = p.y + p.dy; cx.moveTo(x + p.r, y); cx.arc(x, y, p.r, 0, 6.283); } cx.fill(); }
    if (run) {
      const HOP = 210, t = still.matches ? 1e9 : now - run.t, n = run.path.length - 1, line = (a, b, f) => { cx.beginPath(); cx.moveTo(...a); cx.lineTo(a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f); cx.stroke(); };
      cx.lineCap = 'round';
      const pathInk = (w, c) => { cx.lineWidth = w; cx.strokeStyle = c; for (let i = 0; i < n; i++) { const f = Math.min(1, (t - i * HOP) / HOP); if (f > 0) line(at(run.path[i]), at(run.path[i + 1]), f); } };
      pathInk(7, 'rgba(20,4,12,.55)'); pathInk(3, '#fff');
      for (let i = 0; i <= n; i++) if (t > i * HOP) { const [x, y] = at(run.path[i]); cx.beginPath(); cx.arc(x, y, i === n ? 0 : 6, 0, 6.283); cx.fillStyle = '#fff'; cx.fill(); cx.lineWidth = 3; cx.strokeStyle = 'rgba(20,4,12,.7)'; if (i !== n) cx.stroke(); }
      const e = Math.min(1, Math.max(0, (t - n * HOP) / 420));
      if (e > 0) { cx.strokeStyle = 'rgba(20,4,12,.75)'; cx.lineWidth = 2; for (const i of run.top) line([run.q.x, run.q.y], at(i), e); for (const i of run.top) { cx.beginPath(); cx.arc(...at(i), pts[i].r + 3.5 * e, 0, 6.283); cx.fillStyle = '#14040c'; cx.fill(); cx.beginPath(); cx.arc(...at(i), pts[i].r + 1, 0, 6.283); cx.fillStyle = '#fff'; cx.fill(); } }
      cx.beginPath(); cx.arc(run.q.x, run.q.y, 11 + (still.matches ? 0 : 5 * Math.max(0, 1 - t / 500)), 0, 6.283); cx.strokeStyle = '#14040c'; cx.lineWidth = 5; cx.stroke(); cx.strokeStyle = '#fff'; cx.lineWidth = 2.5; cx.stroke();
      if (t < n * HOP + 500) moving = true;
    }
    if (moving || mouse || !touched && !still.matches) kick();
  }
  const kick = () => { if (!raf && on) raf = requestAnimationFrame(frame); };

  cv.addEventListener('pointermove', (e) => { if (e.pointerType === 'touch' || still.matches) return; const r = cv.getBoundingClientRect(); mouse = { x: e.clientX - r.left, y: e.clientY - r.top }; kick(); });
  cv.addEventListener('pointerleave', () => { mouse = null; });
  cv.addEventListener('click', (e) => { touched = true; const r = cv.getBoundingClientRect(); query({ x: e.clientX - r.left, y: e.clientY - r.top }); });
  new IntersectionObserver(([e]) => { on = e.isIntersecting; if (on) { last = performance.now(); kick(); } }).observe(cv);
  let wait; new ResizeObserver(() => { clearTimeout(wait); wait = setTimeout(layout, 120); }).observe(cv);
  still.addEventListener('change', kick);
  colours();
  Promise.race([document.fonts.load('800 100px "Anek Devanagari"', 'विविध'), new Promise((r) => setTimeout(r, 2500))]).catch(() => {}).then(layout);
  return {
    recolour() { colours(); kick(); },
    burst() { if (still.matches) return; for (const p of pts) { const a = Math.random() * 6.283, v = 6 + Math.random() * 26; p.vx += Math.cos(a) * v; p.vy += Math.sin(a) * v; } kick(); },
  };
}

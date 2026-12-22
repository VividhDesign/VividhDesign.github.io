import { PROJECTS, KINDS, PRS, SKILLS, COFFEE } from './data.js';
import { esc, project, pull, skill } from './rows.js';
import { startCloud } from './cloud.js';
import * as D from './demos.js';
const { $ } = D, root = document.documentElement;
const safely = (name, f) => { try { return f(); } catch (e) { console.error(name, e); } }; // one broken demo must not take the page down

/* colours */
const RANG = [['rani', 'Rani pink', '#d61f69'], ['mor', 'Peacock', '#0f8296'], ['neel', 'Indigo', '#3d59d6'], ['raat', 'Night', '#14070d']];
const cloud = safely('cloud', () => startCloud($('#cloud'), (t, auto) => { const p = $('#probe'); p.setAttribute('aria-live', auto ? 'off' : 'polite'); p.textContent = t; }));
const paint = (r) => { root.dataset.rang = r; document.querySelectorAll('.rang button').forEach((b) => b.setAttribute('aria-pressed', b.dataset.r === r)); $('meta[name=theme-color]').content = getComputedStyle(root).getPropertyValue('--deep').trim(); cloud?.recolour(); };
$('.rang').innerHTML = RANG.map(([r, n, c]) => `<button type="button" data-r="${r}" aria-label="${n}" title="${n}"><i style="--s:${c}"></i></button>`).join('');
$('.rang').onclick = (e) => { const b = e.target.closest('button'); if (!b) return; paint(b.dataset.r); cloud?.burst(); try { localStorage.setItem('rang', b.dataset.r); } catch { /* storage blocked */ } };
paint(root.dataset.rang);

/* featured projects */
const tabs = [...document.querySelectorAll('.picks [role=tab]')], ready = {};
const START = { strata: D.strata, dhuaan: D.smoke, pehle: D.pehle, kavach: D.kavach, evident: D.evident };
function pick(id, focus) {
  for (const t of tabs) { const on = t.id === 't-' + id; t.setAttribute('aria-selected', on); t.tabIndex = on ? 0 : -1; $('#p-' + t.id.slice(2)).hidden = !on; if (on) { if (focus) t.focus(); t.parentElement.scrollTo({ left: t.offsetLeft - 60, behavior: 'auto' }); } }
  if (!ready[id]) { ready[id] = true; safely(id, START[id]); }
}
tabs.forEach((t, i) => { t.onclick = () => pick(t.id.slice(2)); t.onkeydown = (e) => { const j = { ArrowRight: i + 1, ArrowLeft: i - 1, Home: 0, End: tabs.length - 1 }[e.key]; if (j !== undefined) { e.preventDefault(); pick(tabs[(j + tabs.length) % tabs.length].id.slice(2), true); } }; });
const tryIt = (id) => { pick(id); $('#projects').scrollIntoView(); };
const fromLink = () => { const id = location.hash.slice(1), ok = Object.hasOwn(START, id); if (ok) tryIt(id); return ok; }; // vividhdesign.github.io/#strata opens that demo
if (!fromLink()) pick('strata');
addEventListener('hashchange', fromLink);

/* all projects */
let kind = 'all';
const words = (p) => [p.n, p.d, p.t, ...p.k.map((k) => KINDS[k])].join(' ').toLowerCase();
function list() {
  const q = $('#q').value.trim().toLowerCase().split(/\s+/).filter(Boolean), hit = PROJECTS.filter((p) => (kind === 'all' || p.k.includes(kind)) && q.every((w) => words(p).includes(w)));
  $('#list').innerHTML = hit.map(project).join('');
  $('#count').textContent = hit.length === PROJECTS.length ? `${hit.length} projects` : hit.length ? `${hit.length} of ${PROJECTS.length} projects` : 'Nothing matches. Try a shorter word or another filter.';
  document.querySelectorAll('#kinds button').forEach((b) => b.setAttribute('aria-pressed', b.dataset.k === kind));
}
$('#kinds').innerHTML = Object.entries(KINDS).map(([k, n]) => `<button type="button" data-k="${k}">${n}</button>`).join('');
$('#kinds').onclick = (e) => { const b = e.target.closest('button'); if (b) { kind = b.dataset.k; list(); } };
$('#q').oninput = list; $('#nProjects').textContent = PROJECTS.length; list();
document.addEventListener('click', (e) => { const a = e.target.closest('[data-try]'); if (a) { e.preventDefault(); closeP(); tryIt(a.dataset.try); } });

/* open source */
function prs() {
  const m = PRS.filter((p) => p.s === 'merged'), o = PRS.filter((p) => p.s === 'open');
  $('#merged').innerHTML = m.map(pull).join(''); $('#open').innerHTML = o.map(pull).join('');
  $('#nMerged').textContent = m.length; $('#mergedH').textContent = `${m.length} fixes merged by the maintainers`; $('#openH').textContent = `${o.length} more in review`;
}
prs();
(async () => { // refresh each pull request's state from GitHub; the list above stands if this fails
  const KEY = 'prs1';
  try {
    let s = null; try { s = JSON.parse(sessionStorage.getItem(KEY)); } catch { /* storage blocked */ }
    if (!s) {
      const r = await fetch('https://api.github.com/search/issues?per_page=100&q=' + encodeURIComponent('author:VividhDesign type:pr -user:VividhDesign'));
      if (!r.ok) return;
      s = (await r.json()).items.map((i) => [i.html_url, i.pull_request?.merged_at ? 'merged' : i.state]);
      try { sessionStorage.setItem(KEY, JSON.stringify(s)); } catch { /* storage blocked */ }
    }
    const now = new Map(s); for (const p of PRS) if (now.has(p.u)) p.s = now.get(p.u);
    prs(); $('#prNote').textContent = 'Status checked with GitHub just now.';
  } catch { /* offline or rate limited */ }
})();

/* about */
$('#skills').innerHTML = Object.entries(SKILLS).map(skill).join('');
$('#copy').onclick = async (e) => { const b = e.currentTarget, m = b.dataset.mail; let ok = true; try { await navigator.clipboard.writeText(m); } catch { ok = false; } b.textContent = ok ? 'Copied' : m; setTimeout(() => { b.textContent = 'Copy my email'; }, ok ? 1800 : 9000); };

for (const n of ['keys', 'fall', 'coffee']) safely(n, D[n]);

/* support */
if (COFFEE) {
  const a = document.createElement('a'), pour = $('#pour'); a.id = 'bmc'; a.className = 'btn acc'; a.href = COFFEE; a.textContent = 'Buy me a coffee';
  $('#bmc').remove(); pour.before(a); pour.className = 'btn ghost'; $('#pourSay').textContent = 'Pouring here is free. The yellow button is the real one.';
}

/* which section is on screen */
const nav = [...document.querySelectorAll('.tabs a')], secs = [...document.querySelectorAll('main > section')];
const spy = () => { const y = innerHeight * .4; let id = ''; for (const s of secs) if (s.getBoundingClientRect().top <= y) id = s.id; for (const a of nav) if (a.hash === '#' + id) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current'); };
let queued = false; addEventListener('scroll', () => { if (!queued) { queued = true; requestAnimationFrame(() => { queued = false; spy(); }); } }, { passive: true }); spy();

/* search */
const pal = $('#palette'), pq = $('#pq'), pres = $('#pres'); let sel = 0;
const INDEX = [
  ...PROJECTS.map((p) => ({ n: p.n, s: p.demo ? 'Try it here' : 'Project', u: Object.values(p.l)[0], d: p.demo, w: words(p) })),
  ...PRS.map((p) => ({ n: p.d, s: p.r.split('/')[1] + ' fix', u: p.u, w: (p.r + ' ' + p.d + ' pull request ' + p.n).toLowerCase() })),
  ...[['Projects', '#projects'], ['Open source', '#open-source'], ['Research', '#research'], ['About me', '#about'], ['Buy me a coffee', '#support'], ['Email', 'mailto:vividh2004@gmail.com'], ['GitHub', 'https://github.com/VividhDesign'], ['LinkedIn', 'https://linkedin.com/in/vividh-yadav-866a44380/']].map(([n, u]) => ({ n, s: u[0] === '#' ? 'Section' : 'Contact', u, w: (n + ' contact support hire').toLowerCase() })),
];
function results() {
  const q = pq.value.trim().toLowerCase().split(/\s+/).filter(Boolean);
  const hit = INDEX.map((x) => [x, q.reduce((a, w) => (a < 0 || !x.w.includes(w) && !x.n.toLowerCase().includes(w) ? -1 : a + (x.n.toLowerCase().startsWith(w) ? 5 : x.n.toLowerCase().includes(w) ? 3 : 1)), 0)]).filter((x) => x[1] >= 0).sort((a, b) => b[1] - a[1]).slice(0, 12);
  sel = 0; pres.innerHTML = hit.map(([x], i) => `<li role="option" id="r${i}" aria-selected="${!i}"><a tabindex="-1" href="${esc(x.u)}"${x.d ? ` data-try="${x.d}"` : ''}><span>${esc(x.n)}</span><small>${esc(x.s)}</small></a></li>`).join('') || '<li><p>Nothing found. Try “hindi”, “vector” or “pandas”.</p></li>';
  pq.setAttribute('aria-activedescendant', hit.length ? 'r0' : '');
}
const openP = () => { if (!pal.open) { pal.showModal(); pq.value = ''; results(); pq.focus(); } };
function closeP() { if (pal.open) pal.close(); }
$('#find').onclick = openP; $('#pclose').onclick = closeP; pq.oninput = results;
pal.onclick = (e) => { if (e.target === pal || e.target.closest('#pres a')) closeP(); };
pq.onkeydown = (e) => {
  const o = [...pres.querySelectorAll('[role=option]')]; if (!o.length) return;
  if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); o[sel].setAttribute('aria-selected', false); sel = (sel + (e.key === 'ArrowDown' ? 1 : -1) + o.length) % o.length; o[sel].setAttribute('aria-selected', true); o[sel].scrollIntoView({ block: 'nearest' }); pq.setAttribute('aria-activedescendant', 'r' + sel); }
  else if (e.key === 'Enter') { e.preventDefault(); $('a', o[sel]).click(); }
};
addEventListener('keydown', (e) => { if ((e.key === 'k' && (e.metaKey || e.ctrlKey)) || (e.key === '/' && !e.target.closest('input,textarea,dialog'))) { e.preventDefault(); openP(); } });

/* a link to a section: the demos and fonts change the page height while it loads, so line it up once more, unless the visitor has already moved */
if (location.hash) {
  let moved = false; for (const e of ['wheel', 'touchstart', 'pointerdown', 'keydown']) addEventListener(e, () => { moved = true; }, { once: true, passive: true });
  const line = () => { const id = location.hash.slice(1); if (!moved) document.getElementById(Object.hasOwn(START, id) ? 'projects' : id)?.scrollIntoView({ behavior: 'instant' }); };
  Promise.all([document.readyState === 'complete' || new Promise((r) => addEventListener('load', r, { once: true })), document.fonts.ready]).then(() => requestAnimationFrame(line));
}

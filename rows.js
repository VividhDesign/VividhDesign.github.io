// The markup for one project and one pull request. app.js uses it in the browser, prerender.mjs writes it into index.html.
export const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const links = (l) => Object.entries(l).map(([n, u]) => `<a href="${esc(u)}">${esc(n)}</a>`).join('');
export const project = (p) => `<li><b>${esc(p.n)}</b><div><p>${esc(p.d)}</p><small>${esc(p.t)}</small></div><div class="to">${p.demo ? `<a href="#${p.demo}" data-try="${p.demo}">Try it</a>` : ''}${links(p.l)}</div></li>`;
export const pull = (p) => `<li><a href="${esc(p.u)}"><b>${esc(p.r.split('/')[1])}</b><span>${esc(p.d)}</span><small>#${p.n}</small></a></li>`;
export const skill = ([a, b]) => `<div><b>${esc(a)}</b>${esc(b)}</div>`;

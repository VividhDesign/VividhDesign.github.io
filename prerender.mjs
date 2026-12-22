// Writes the lists from data.js into index.html, so search engines and link readers that don't run JavaScript see them too.
// Run `node prerender.mjs` after editing data.js.
import { readFileSync, writeFileSync } from 'node:fs';
import { PROJECTS, PRS, SKILLS } from './data.js';
import { project, pull, skill } from './rows.js';

const file = new URL('./index.html', import.meta.url);
let html = readFileSync(file, 'utf8');
const put = (id, tag, inner) => {
  const re = new RegExp(`(<${tag} id="${id}"[^>]*>)[\\s\\S]*?(</${tag}><!-- /${id} -->)`);
  if (!re.test(html)) throw new Error(`index.html has no #${id} slot`);
  html = html.replace(re, (_, a, b) => a + inner + b);
};
const by = (s) => PRS.filter((p) => p.s === s).map(pull).join('');
put('list', 'ul', PROJECTS.map(project).join(''));
put('merged', 'ul', by('merged'));
put('open', 'ul', by('open'));
put('skills', 'div', Object.entries(SKILLS).map(skill).join(''));
writeFileSync(file, html);

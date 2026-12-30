'use strict';
const $ = (q, r = document) => r.querySelector(q), $$ = (q, r = document) => [...r.querySelectorAll(q)];
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => '&#' + c.charCodeAt() + ';'), app = $('#app');
const COURSE = window.COURSE_URL || '../marbleworks/';
let A = [], F = {posts:[]}, st = {save:{}, hide:{}, theme:''};
try { Object.assign(st, JSON.parse(localStorage.getItem('oldnews') || '{}')); } catch {}
const keep = () => { try { localStorage.setItem('oldnews', JSON.stringify(st)); } catch {} };
const TOPIC = {start:['Start something', 'How to begin, find an idea, and get the first customers.'], craft:['Do good work', 'How careful people make things, from software to paintings.'], think:['Think well', 'How to see clearly, and how to change your mind.'], courage:['Courage', 'People who said or did the hard thing.'], people:['People', 'Friends, teams, enemies, and how to be kind.'], focus:['Focus', 'Attention, habits, and the art of doing one thing.'], lead:['Lead', 'How to guide a team without fear or noise.'], money:['Money', 'How to earn it, keep it, and not become its servant.'], time:['Time', 'Life is short. These texts help you to use it.'], hard:['Hard days', 'Read these when life hurts.'], ai:['AI engineering', 'How Anthropic, OpenAI, Meta, Pinterest, and others build AI systems.']};
const KIND = {essay:'Essays', post:'Blog posts', letter:'Letters', memo:'Memos', speech:'Speeches', explainer:'Interactive explainers', guide:'Guides', book:'Free books', list:'Lists', paper:'Papers', research:'Research', story:'Stories', incident:'Incident reports', study:'Studies', interview:'Interviews'};
const WHO = {founder:'Founders', investor:'Investors', writer:'Writers', artist:'Artists', designer:'Designers', scientist:'Scientists', engineer:'Engineers', philosopher:'Philosophers', leader:'Leaders', company:'Company blogs'};
const slug = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const NOW = new Date(), YEAR = NOW.getFullYear(), num = n => n.toLocaleString('en-US'), many = (n, w) => num(n) + ' ' + w + (n === 1 ? '' : 's');
const year = y => y < 0 ? -y + ' BC' : String(y), dayNo = Math.floor((Date.now() - NOW.getTimezoneOffset() * 6e4) / 864e5);
const age = y => Math.round(Math.min(100, Math.max(0, Math.log2(Math.max(1, YEAR - y)) - 2.6) * 17));   // an older text gets a more yellow label
const rand = s => () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };

/* Each day has its own front page. The date is the seed, so all people see the same page. */
function edition(day){
  const r = rand(day * 7919), out = [], by = new Set(), n = {}, cap = {ai:4, book:2, new:14, pg:2};
  const s = A.map(x => ({x, k:r() ** (1 / (Math.log(x.pts + 40) + (x.note ? 4 : 0) + (x.y < 1960 ? 4 : 0)))})).sort((a, b) => b.k - a.k);
  const old = s.filter(o => o.x.y < 1960).slice(0, 5), talk = s.filter(o => ['memo', 'letter', 'speech', 'story'].includes(o.x.kind)).slice(0, 5);   // each page has old texts, letters, and memos
  for (const {x} of new Set([...old, ...talk, ...s])) { const g = [x.tags[0] === 'ai' && 'ai', x.kind === 'book' && 'book', x.y > 2012 && 'new'].filter(Boolean); if (by.has(x.by) || g.some(k => (n[k] || 0) >= cap[k])) continue; by.add(x.by); g.forEach(k => n[k] = (n[k] || 0) + 1); out.push(x); if (out.length === 30) break; }
  return out.map((x, i) => ({x, k:Math.log(x.pts + 60) + r() * 5 - i * .02})).sort((a, b) => b.k - a.k).map(o => o.x);
}
const row = (x, n) => `<li class="it" data-u="${esc(x.url)}"><span class="r">${n}.</span><button class="up" aria-pressed="${!!st.save[x.url]}" aria-label="Save: ${esc(x.t)}" title="Save"></button><div><a class="t" href="${esc(x.url)}" target="_blank" rel="noopener">${esc(x.t)}</a> <a class="s" href="#from-${slug(x.site)}">(${esc(x.site)})</a><div class="sub">${[
  x.pts ? `<span>${many(x.pts, 'point')}</span>` : '', `<a href="#by-${slug(x.by)}">${esc(x.by)}</a>`, x.d ? `<span>${esc(x.d)}</span>` : `<a href="#past-${era(x.y)}"><span class="y" style="--a:${age(x.y)}%">${year(x.y)}</span></a>`, x.min ? `<span>${x.min >= 90 ? Math.round(x.min / 60) + ' hours' : x.min + ' min'}</span>` : x.kind === 'book' ? '<span>book</span>' : '', x.note ? `<button data-why aria-expanded="false">why read it</button>` : '', x.hn ? `<a href="https://news.ycombinator.com/item?id=${esc(x.hn)}" target="_blank" rel="noopener">discuss</a>` : '', `<button class="hide" data-hide>hide</button>`].filter(Boolean).join('')}</div></div></li>`;
const era = y => y < 1800 ? 'before-1800' : y < 1900 ? '1800s' : y < 1960 ? '1900-1959' : Math.floor(y / 10) * 10 + 's';

let V = null;
const SORT = {best:['best first', null], pts:['most points', (a, b) => b.pts - a.pts], old:['oldest first', (a, b) => a.y - b.y], recent:['newest first', (a, b) => b.y - a.y], short:['shortest first', (a, b) => (a.min || 1e4) - (b.min || 1e4)], title:['title', (a, b) => a.t.localeCompare(b.t)]};
function list(o){ V = {q:'', topic:'', kind:'', who:'', time:'', sort:'best', n:30, filters:true, ...o}; paint(); }
function chosen(){
  const w = V.q.toLowerCase().split(/\s+/).filter(Boolean), T = {5:x => x.min && x.min <= 5, 15:x => x.min && x.min <= 15, 30:x => x.min > 15 && x.min <= 45, 99:x => x.min > 45 || x.kind === 'book'}[V.time];
  const a = V.data().filter(x => (V.keepHidden || !st.hide[x.url]) && (!V.topic || x.tags.includes(V.topic)) && (!V.kind || x.kind === V.kind) && (!V.who || x.who === V.who) && (!T || T(x)) && (!w.length || (h => w.every(k => h.includes(k)))((x.t + ' ' + x.by + ' ' + x.site + ' ' + (x.note || '') + ' ' + x.kind).toLowerCase())));
  if (V.sort === 'given') return a; if (V.sort !== 'best') return [...a].sort(SORT[V.sort][1]);
  const n = {}, k = new Map(); [...a].sort(SORT.pts[1]).forEach(x => { const i = n[x.by] = (n[x.by] || 0) + 1; k.set(x, (x.pts + 150) * (x.note ? 1.4 : 1) * .62 ** (i - 1)); });   // each next text by the same author goes lower
  return [...a].sort((x, y) => k.get(y) - k.get(x));
}
const sel = (k, first, o) => `<select data-k="${k}" class="${V[k] ? 'on' : ''}" aria-label="${first}"><option value="">${first}</option>${Object.entries(o).map(([v, t]) => `<option value="${v}" ${V[k] === v ? 'selected' : ''}>${esc(Array.isArray(t) ? t[0] : t)}</option>`).join('')}</select>`;
function paint(only){
  const a = chosen(), rows = `${a.slice(0, V.n).map((x, i) => row(x, i + 1)).join('')}`, more = a.length > V.n ? `<p class="more"><button id="more">More</button></p>` : a.length ? '' : `<p class="msg">${V.empty || 'No text agrees with these filters. Remove one filter.'}</p>`;
  if (only) { $('ol', app).innerHTML = rows; $('#tail').innerHTML = more; $('#n').textContent = many(a.length, 'text'); return; }
  app.innerHTML = `<div class="top"><h1 tabindex="-1">${esc(V.h)}</h1><p>${V.p || ''}</p></div>
  ${V.filters ? `<div class="pick"><input type="search" data-k="q" placeholder="Search" aria-label="Search" value="${esc(V.q)}">${sel('topic', 'All topics', TOPIC)}${sel('kind', 'All types', KIND)}${sel('who', 'All people', WHO)}${sel('time', 'Any length', {5:'5 minutes or less', 15:'15 minutes or less', 30:'15 to 45 minutes', 99:'A long read'})}<select data-k="sort" aria-label="Sequence">${Object.entries(SORT).map(([v, [t]]) => `<option value="${v}" ${V.sort === v ? 'selected' : ''}>${t}</option>`).join('')}</select><span id="n" style="align-self:center;color:var(--soft)" role="status">${many(a.length, 'text')}</span></div>` : ''}
  <ol>${rows}</ol><div id="tail">${more}</div>`;
}
app.addEventListener('input', e => { const k = e.target.dataset.k; if (!k) return; V[k] = e.target.value; V.n = 30; if (k !== 'sort' && k !== 'q') e.target.classList.toggle('on', !!V[k]); paint(1); });
app.addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return; const li = b.closest('.it'), u = li?.dataset.u, x = u && (A.find(o => o.url === u) || F.posts.find(o => o.url === u));
  if (b.id === 'more') { V.n += 30; paint(1); }
  else if (b.classList.contains('up')) { if (st.save[u]) delete st.save[u]; else st.save[u] = Date.now(); keep(); b.setAttribute('aria-pressed', !!st.save[u]); }
  else if ('hide' in b.dataset) { st.hide[u] = 1; keep(); paint(1); }
  else if ('why' in b.dataset) { const o = $('.why', li); b.setAttribute('aria-expanded', !o); o ? o.remove() : $('.sub', li).insertAdjacentHTML('afterend', `<p class="why">${esc(x.note)}</p>`); }
  else if (b.id === 'unhide') { st.hide = {}; keep(); route(); }
  else if (b.id === 'copy') { const t = V.data().map(x => `${x.t}, ${x.by}\n${x.url}`).join('\n\n'); navigator.clipboard?.writeText(t).then(() => b.textContent = 'copied', () => b.textContent = 'copy failed'); }
});
const count = f => { const c = new Map(); A.forEach(x => [].concat(f(x)).forEach(k => c.set(k, (c.get(k) || 0) + 1))); return c; };
const P = {
  today(){ const left = 1440 - (NOW.getHours() * 60 + NOW.getMinutes()); list({h:NOW.toLocaleDateString('en-US', {weekday:'long', month:'long', day:'numeric', year:'numeric'}), p:`Good writing does not go out of date. Today's front page has 30 texts from a library of ${num(A.length)}. All are free to read. The next page arrives in ${left > 90 ? Math.round(left / 60) + ' hours' : left + ' minutes'}.`, data:() => edition(dayNo), sort:'given', filters:false}); },
  best(){ list({h:'The full library', p:`${num(A.length)} texts by ${num(count(x => x.by).size)} authors. The points come from Hacker News readers. A text with no points can be excellent too.`, data:() => A}); },
  new(){ list({h:'New from engineering blogs', p:`These posts are from ${F.blogs} company and research blogs. A small program looks for new posts each day. The last look was on ${esc(F.updated)}.`, data:() => F.posts, sort:'given', filters:false}); },
  saved(){ list({h:'Your saved texts', p:`Press the triangle to save a text. This browser keeps the list. ${Object.keys(st.save).length ? '<button id="copy" style="text-decoration:underline">Copy the list</button>' : ''} ${Object.keys(st.hide).length ? `<button id="unhide" style="text-decoration:underline">Show ${many(Object.keys(st.hide).length, 'hidden text')} again</button>` : ''}`, data:() => [...A, ...F.posts].filter(x => st.save[x.url]).sort((a, b) => st.save[b.url] - st.save[a.url]), sort:'given', filters:false, keepHidden:true, empty:'You have no saved texts. Press the triangle next to a title.'}); },
  past(){ const c = count(x => era(x.y)), k = ['before-1800', '1800s', '1900-1959', '1960s', '1970s', '1980s', '1990s', '2000s', '2010s', '2020s'].filter(e => c.get(e)), m = Math.max(...c.values()); app.innerHTML = `<div class="top"><h1 tabindex="-1">Past</h1><p>The oldest text here is from ${year(Math.min(...A.map(x => x.y)))}. Select a period.</p></div><div class="bars">${k.map(e => `<a href="#past-${e}"><b>${e.replace('-', e[0] === 'b' ? ' ' : ' to ')}</b><i style="width:${c.get(e) / m * 100}%"></i><span>${c.get(e)}</span></a>`).join('')}</div>`; },
  topics(){ const c = count(x => x.tags), d = count(x => x.kind), g = (o, c, p) => `<div class="cols">${Object.entries(o).filter(([k]) => c.get(k)).map(([k, v]) => `<a href="#${p}-${k}">${v}<span>${c.get(k)}</span></a>`).join('')}</div>`; app.innerHTML = `<div class="top"><h1 tabindex="-1">Topics</h1><p>Start with the one that you need today.</p></div><div class="big">${Object.entries(TOPIC).map(([k, [t, p]]) => `<div><h2><a href="#on-${k}">${t}</a> <span class="s">(${c.get(k)})</span></h2><p>${p}</p></div>`).join('')}</div><div class="top"><h1>Types</h1></div>${g(KIND, d, 'type')}<div class="top"><h1>People</h1></div>${g(WHO, count(x => x.who), 'who')}`; },
  authors(){ const c = [...count(x => x.by)].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0])); app.innerHTML = `<div class="top"><h1 tabindex="-1">Authors</h1><p>${num(c.length)} people and teams.</p></div><div class="cols">${c.map(([b, n]) => `<a href="#by-${slug(b)}">${esc(b)}<span>${n}</span></a>`).join('')}</div>`; },
  about(){ app.innerHTML = `<div class="top"><h1 tabindex="-1">About Old News</h1></div><div class="text"><p>Most websites show you what is new. This one shows you what is still good. It has ${num(A.length)} texts, and you can read all of them without payment.</p><h2>The front page</h2><p>Each day has a different front page. All readers see the same 30 texts on the same date. No author appears two times on one page.</p><h2>The selection</h2><p>People selected the texts, with the help of Claude. We removed sites that ask for payment. If a link stops working, please report it on GitHub.</p><h2>The points</h2><p>The points and the discussions come from Hacker News. When a text appeared there more than one time, we show the highest number. Hacker News readers prefer technology, so a great poem can have no points.</p><h2>The year label</h2><p>The label becomes more yellow when a text is older, as paper does.</p><h2>The language</h2><p>Our notes use the main rules of ASD-STE100, Simplified Technical English. Sentences are short, so all people can understand them. No official body checked them. Titles keep their own words.</p><h2>Your data</h2><p>Your saved and hidden texts stay in this browser. The site has no account and no tracking.</p><h2>Keys</h2><p>Press J or K to move, O to open, S to save, and W to see why to read it.</p><h2>Rights</h2><p>Each author keeps all rights to the linked text. This site has only links and our own notes. It is not a part of Hacker News or Y Combinator.</p></div>`; }
};
const from = (k, v) => ({
  by:() => { const x = A.find(o => slug(o.by) === v) || F.posts.find(o => slug(o.by) === v); return x && list({h:x.by, p:'All texts by this author in the library.', data:() => { const a = A.filter(o => slug(o.by) === v); return a.length ? a : F.posts.filter(o => slug(o.by) === v); }}); },
  from:() => { const x = A.find(o => slug(o.site) === v) || F.posts.find(o => slug(o.site) === v); return x && list({h:x.site, p:'All texts from this site.', data:() => [...A, ...F.posts].filter((o, i, l) => slug(o.site) === v && l.findIndex(q => q.url === o.url) === i)}); },
  on:() => TOPIC[v] && list({h:TOPIC[v][0], p:TOPIC[v][1], topic:v, data:() => A}), type:() => KIND[v] && list({h:KIND[v], kind:v, data:() => A}), who:() => WHO[v] && list({h:WHO[v], who:v, data:() => A}),
  past:() => list({h:v.replace('before-', 'Before ').replace('-', ' to '), p:'<a href="#past" style="text-decoration:underline">All periods</a>', sort:'old', data:() => A.filter(x => era(x.y) === v)})
})[k]?.();
let first = true;
function route(){
  const h = decodeURIComponent(location.hash.slice(1)) || 'today', i = h.indexOf('-');
  if (P[h]) P[h](); else if (i < 0 || (from(h.slice(0, i), h.slice(i + 1)), !V && !app.querySelector('.top'))) P.today();
  $$('nav a').forEach(a => { const t = a.hash.slice(1); t === h || h.startsWith(t + '-') || (t === 'topics' && /^(on|type|who)-/.test(h)) || (t === 'authors' && /^by-/.test(h)) ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current'); });
  const t = $('h1', app); document.title = (h === 'today' ? '' : t.textContent + ' | ') + 'Old News'; if (!first) { scrollTo(0, 0); t.focus({preventScroll:true}); } first = false;
}
$('#random').onclick = () => { const x = A[Math.floor(Math.random() * A.length)]; list({h:'A random text', p:'Press random again for a different one.', data:() => [x], sort:'given', filters:false}); $('[data-why]', app)?.click(); };
$('#find').onsubmit = e => { e.preventDefault(); const q = $('#q').value.trim(); if (!q) return; list({h:'Search', p:'', q, data:() => A}); scrollTo(0, 0); $('#q').blur(); };
const theme = () => { document.documentElement.dataset.theme = st.theme || (matchMedia('(prefers-color-scheme:dark)').matches ? 'dark' : 'light'); $('#theme').textContent = document.documentElement.dataset.theme === 'dark' ? 'Light' : 'Dark'; };
$('#theme').onclick = () => { st.theme = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark'; keep(); theme(); }; theme();
$('[data-course]').href = COURSE;
let cur = -1; addEventListener('keydown', e => { if (e.metaKey || e.ctrlKey || e.altKey || /INPUT|SELECT|TEXTAREA/.test(e.target.tagName)) return; const l = $$('.it', app); if (!l.length) return; if (e.key === 'j' || e.key === 'k') { const on = l.findIndex(x => x.contains(document.activeElement)); cur = Math.max(0, Math.min(l.length - 1, (on < 0 ? -1 : on) + (e.key === 'j' ? 1 : -1))); $('.t', l[cur]).focus(); } const li = document.activeElement.closest?.('.it'); if (!li) return; if (e.key === 'o') $('.t', li).click(); if (e.key === 's') $('.up', li).click(); if (e.key === 'w') $('[data-why]', li)?.click(); });
Promise.all(['library', 'fresh'].map(f => fetch(`data/${f}.json`).then(r => r.json()))).then(([a, f]) => { A = a; F = f; F.posts.forEach(p => { p.site ??= new URL(p.url).hostname.replace('www.', ''); p.tags ??= ['ai']; p.kind ??= 'post'; p.pts ??= 0; p.y ??= +p.d.slice(0, 4); }); route(); addEventListener('hashchange', route); })
  .catch(() => { app.innerHTML = '<p class="msg">The library did not load. Check your connection, and load the page again.</p>'; });

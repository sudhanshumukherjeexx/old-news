'use strict';
/* Take Five: five random texts at a time, and a vault with all of them. */
const $ = (q, r = document) => r.querySelector(q), $$ = (q, r = document) => [...r.querySelectorAll(q)];
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => '&#' + c.charCodeAt() + ';'), app = $('#app'), root = document.documentElement;
const COURSE = window.COURSE_URL || '../topple/', calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
let A = [], F = {posts:[]}, st = {save:{}, theme:'', dealt:[]}, now = null;
try { Object.assign(st, JSON.parse(localStorage.getItem('oldnews') || '{}'), JSON.parse(localStorage.getItem('takefive') || '{}')); now = JSON.parse(sessionStorage.getItem('takefive') || 'null'); } catch {}
const keep = () => { try { localStorage.setItem('takefive', JSON.stringify({save:st.save, theme:st.theme, dealt:st.dealt})); sessionStorage.setItem('takefive', JSON.stringify(now)); } catch {} };
const TOPIC = {start:['Start something', 'How to begin, find an idea, and get the first customers.'], craft:['Do good work', 'How careful people make things, from software to paintings.'], think:['Think well', 'How to see clearly, and how to change your mind.'], courage:['Courage', 'People who said or did the hard thing.'], people:['People', 'Friends, teams, enemies, and how to be kind.'], focus:['Focus', 'Attention, habits, and the art of doing one thing.'], lead:['Lead', 'How to guide a team without fear or noise.'], money:['Money', 'How to earn it, keep it, and not become its servant.'], time:['Time', 'Life is short. These texts help you to use it.'], hard:['Hard days', 'Read these when life hurts.'], ai:['AI engineering', 'How Anthropic, OpenAI, Meta, Pinterest, and others build AI systems.']};
const KIND = {essay:'Essays', post:'Blog posts', letter:'Letters', memo:'Memos', speech:'Speeches', explainer:'Interactive explainers', guide:'Guides', book:'Free books', list:'Lists', paper:'Papers', research:'Research', story:'Stories', incident:'Incident reports', study:'Studies', interview:'Interviews'};
const WHO = {founder:'Founders', investor:'Investors', writer:'Writers', artist:'Artists', designer:'Designers', scientist:'Scientists', engineer:'Engineers', philosopher:'Philosophers', leader:'Leaders', company:'Company blogs'};
const ONE = {essay:'Essay', post:'Blog post', letter:'Letter', memo:'Memo', speech:'Speech', explainer:'Interactive explainer', guide:'Guide', book:'Free book', list:'List', paper:'Paper', research:'Research', story:'Story', incident:'Incident report', study:'Study', interview:'Interview'};
const DOT = {start:'#ffc52e', craft:'#ff6a45', think:'#7cc8ff', courage:'#e0303a', people:'#ff9ec4', focus:'#7fdca4', lead:'#2b4bff', money:'#0c8f5a', time:'#b9a4ff', hard:'#1c1613', ai:'#fffaf0'};
const ERA = {'before-1800':'Before 1800', '1800s':'1800s', '1900-1959':'1900 to 1959', '1960s':'1960s', '1970s':'1970s', '1980s':'1980s', '1990s':'1990s', '2000s':'2000s', '2010s':'2010s', '2020s':'2020s'};
const TIME = {5:'5 minutes or less', 15:'15 minutes or less', 30:'15 to 45 minutes', 99:'A long read'};
const STAGE = ['#7fdca4', '#ffc52e', '#ff9ec4', '#7cc8ff', '#ff8a5c', '#b9a4ff'];   // dark text is easy to read on each of these
const slug = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const num = n => n.toLocaleString('en-US'), many = (n, w) => num(n) + ' ' + w + (n === 1 ? '' : 's'), year = y => y < 0 ? -y + ' BC' : String(y);
const era = y => y < 1800 ? 'before-1800' : y < 1900 ? '1800s' : y < 1960 ? '1900-1959' : Math.floor(y / 10) * 10 + 's';
const long = x => x.min ? x.min >= 90 ? Math.round(x.min / 60) + ' hours' : x.min + ' min' : '';
const mix = a => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const PIP = [[], [4], [0, 8], [0, 4, 8], [0, 2, 6, 8], [0, 2, 4, 6, 8], [0, 2, 3, 5, 6, 8]];
const die = n => `<svg class="die" viewBox="0 0 32 32" aria-hidden="true"><rect x="2" y="2" width="28" height="28" rx="8"/>${PIP[n].map(i => `<circle cx="${10 + i % 3 * 6}" cy="${10 + Math.floor(i / 3) * 6}" r="2.800"/>`).join('')}</svg>`;

/* filters: the two main pages use the same ones */
const NONE = {q:'', topic:'', kind:'', who:'', time:'', era:''}, C = {...NONE};
let V = null;
const SORT = {best:'Best first', pts:'Most popular', recent:'Newest first', old:'Oldest first', short:'Shortest first', title:'By title'};
const BY = {pts:(a, b) => b.pts - a.pts, old:(a, b) => a.y - b.y, recent:(a, b) => b.y - a.y, short:(a, b) => (a.min || 1e4) - (b.min || 1e4), title:(a, b) => a.t.localeCompare(b.t)};
const LONG = {5:x => x.min && x.min <= 5, 15:x => x.min && x.min <= 15, 30:x => x.min > 15 && x.min <= 45, 99:x => x.min > 45 || x.kind === 'book'};
const plain = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
function find(data){
  const w = plain(C.q).split(/\s+/).filter(Boolean);
  return data.filter(x => (!C.topic || x.tags.includes(C.topic)) && (!C.kind || x.kind === C.kind) && (!C.who || x.who === C.who) && (!C.era || era(x.y) === C.era) && (!C.time || LONG[C.time](x)) && (x.find ??= plain([x.t, x.by, x.site, x.note, ONE[x.kind]].join(' ')), w.every(k => x.find.includes(k))));
}
function order(a, how){
  if (how !== 'best') return [...a].sort(BY[how]);
  const n = {}, k = new Map(); [...a].sort(BY.pts).forEach(x => { const i = n[x.by] = (n[x.by] || 0) + 1; k.set(x, (x.pts + 150) * .62 ** (i - 1)); });   // each next text by the same author goes lower
  return [...a].sort((x, y) => k.get(y) - k.get(x));
}
const sel = (k, all, o) => `<select data-k="${k}" class="${C[k] ? 'on' : ''}" aria-label="${all}"><option value="">${all}</option>${Object.entries(o).map(([v, t]) => `<option value="${v}" ${C[k] === v ? 'selected' : ''}>${Array.isArray(t) ? t[0] : t}</option>`).join('')}</select>`;
const used = () => Object.keys(NONE).some(k => C[k]);
const pick = extra => `<div class="pick" role="search"><input type="search" data-k="q" class="${C.q ? 'on' : ''}" placeholder="Search" aria-label="Search" autocomplete="off" value="${esc(C.q)}">${sel('topic', 'All topics', TOPIC)}${sel('kind', 'All types', KIND)}${sel('who', 'All people', WHO)}${sel('time', 'Any length', TIME)}${sel('era', 'Any year', ERA)}${extra || ''}<button class="clear" id="clear" ${used() ? '' : 'hidden'}>Clear filters</button></div>`;

/* one text, as a card or as a row */
const mark = x => `<button class="keep" data-u="${esc(x.url)}" aria-pressed="${!!st.save[x.url]}" aria-label="Save: ${esc(x.t)}" title="Save"><svg viewBox="0 0 22 26" aria-hidden="true"><path d="M3 2.500h16v20.500l-8-6-8 6z"/></svg></button>`;
const link = x => `<a class="t" href="${esc(x.url)}" target="_blank" rel="noopener">${esc(x.t).replace(/\/(?=\w)/g, '/<wbr>')}</a>`;
const by = x => `<p class="by"><a href="#by-${slug(x.by)}">${esc(x.by)}</a>, ${x.d ? esc(new Date(x.d + 'T12:00').toLocaleDateString('en-US', {month:'short', day:'numeric'})) : year(x.y)}</p>`;
const card = x => `<li class="card"><p class="tag"><i style="--k:${DOT[C.topic || x.tags[0]]}"></i>${TOPIC[C.topic || x.tags[0]][0]}</p>${link(x)}${by(x)}<p class="note">${esc(x.note)}</p><div class="foot"><span>${[ONE[x.kind], long(x)].filter(Boolean).join(', ')}</span>${mark(x)}</div></li>`;
const row = x => `<li class="row"><div class="main">${link(x)}${x.note ? `<p class="note">${esc(x.note)}</p>` : ''}</div>${by(x)}<p class="tag"><i style="--k:${DOT[x.tags[0]]}"></i><span>${[ONE[x.kind], long(x)].filter(Boolean).join(', ')}</span></p>${mark(x)}</li>`;

/* Deal five texts. No text comes back until you have seen all the others. The five authors are different, and the topics too, if this is possible. */
function deal(pool){
  let seen = new Set(st.dealt), fresh = pool.filter(x => !seen.has(x.url));
  if (fresh.length < 5) { const p = new Set(pool.map(x => x.url)), last = new Set(now?.urls); st.dealt = st.dealt.filter(u => !p.has(u)); fresh = [...fresh, ...mix(pool.filter(x => seen.has(x.url) && !last.has(x.url))), ...pool.filter(x => seen.has(x.url) && last.has(x.url))]; } else mix(fresh);
  const out = [], fits = [(x, o) => o.by !== x.by && (C.topic || o.tags[0] !== x.tags[0]) && (C.kind || o.kind !== 'book' || x.kind !== 'book'), (x, o) => o.by !== x.by, () => true];
  for (const ok of fits) for (const x of fresh) { if (out.length === 5) break; if (!out.includes(x) && out.every(o => ok(x, o))) out.push(x); }
  return mix(out);
}
const color = c => { root.style.setProperty('--c', c); $('meta[name=theme-color]').content = root.dataset.theme === 'dark' ? '#171412' : c; };
let busy = false;
async function shuffle(roll){
  const pool = find(A), old = $$('.card', app), move = roll && !calm && old.length && old[0].animate, b = $('#shuffle'); if (busy) return;
  const key = JSON.stringify(C), five = deal(pool), next = STAGE[(STAGE.indexOf(now?.color) + 1 + Math.floor(Math.random() * (STAGE.length - 1))) % STAGE.length];
  if (roll) st.dealt.push(...five.map(x => x.url));
  now = {key, urls:five.map(x => x.url), color:roll || !now ? next : now.color}; keep();
  const show = () => { $('.deal').innerHTML = five.length ? five.map(card).join('') : `<li class="none">No text agrees with these filters. Remove one filter.</li>`; $('#say').textContent = pool.length > 4 || !pool.length ? '' : `Only ${many(pool.length, 'text')} ${pool.length === 1 ? 'agrees' : 'agree'} with these filters.`; b.hidden = pool.length < 6; $('#n').textContent = `Shuffled. ${five.map(x => x.t).join('. ')}`; };
  if (!move) { color(now.color); show(); return; }
  busy = true; color(now.color);
  const d = $('.die', b); d.animate([{transform:'rotate(0) scale(1)'}, {transform:'rotate(300deg) scale(1.25)', offset:.6}, {transform:'rotate(360deg) scale(1)'}], {duration:620, easing:'cubic-bezier(.3,.7,.3,1)'});
  const t = setInterval(() => { $('.die', b).innerHTML = $('svg', Object.assign(document.createElement('p'), {innerHTML:die(1 + Math.floor(Math.random() * 6))})).innerHTML; }, 80);
  const turn = matchMedia('(max-width:640px)').matches ? 'rotateX' : 'rotateY';
  await Promise.all(old.map((c, i) => c.animate([{transform:turn + '(0)'}, {transform:turn + '(90deg)'}], {duration:170, delay:i * 45, easing:'ease-in', fill:'forwards'}).finished)).catch(() => {});
  show(); clearInterval(t); d.innerHTML = $('svg', Object.assign(document.createElement('p'), {innerHTML:die(5)})).innerHTML;
  $$('.card', app).forEach((c, i) => c.animate([{transform:turn + '(-90deg)'}, {transform:turn + '(7deg)', offset:.7}, {transform:turn + '(0)'}], {duration:330, delay:i * 45, easing:'ease-out', fill:'backwards'}));
  busy = false;
}
const FIVE = () => {
  V = {five:true}; const back = now?.key === JSON.stringify(C) && now.urls.map(u => A.find(x => x.url === u)).filter(Boolean);
  app.innerHTML = `<section class="stage"><div class="say"><h1 tabindex="-1">Five good things to read</h1><p>They come from a vault of ${num(A.length)} essays, letters, memos, and blog posts. All are free.</p></div>${pick()}<p id="say" class="n"></p><ul class="deal"></ul><div class="bar"><button id="shuffle">${die(5)}Shuffle</button></div><p id="n" class="hid" role="status"></p></section>`;
  if (back?.length) { color(now.color); $('.deal').innerHTML = back.map(card).join(''); $('#shuffle').hidden = find(A).length < 6; } else { shuffle(false); st.dealt.push(...now.urls); keep(); }
};

/* a page with a list */
function list(o){
  V = {sort:'best', ...o};
  app.innerHTML = `<section class="plain"><div class="say"><h1 tabindex="-1">${esc(V.h)}</h1><p>${V.p || ''}</p></div>${V.filters ? pick(`<select data-sort aria-label="Sequence">${Object.entries(SORT).map(([v, t]) => `<option value="${v}" ${V.sort === v ? 'selected' : ''}>${t}</option>`).join('')}</select>`) : ''}<p class="n" id="n" role="status"></p><ul class="rows"></ul></section>`; rows();
}
function rows(){
  const a = V.filters ? order(find(V.data()), V.sort) : V.data();
  $('#n').textContent = a.length ? many(a.length, 'text') : ''; $('.rows').innerHTML = a.map(row).join('') || `<li class="msg">${V.empty || 'No text agrees with these filters. Remove one filter.'}</li>`;
}
const vault = o => list({h:'The vault', p:`This is the full list. ${num(A.length)} texts by ${num(new Set(A.map(x => x.by)).size)} authors, from ${year(Math.min(...A.map(x => x.y)))} to today.`, data:() => A, filters:true, ...o});
const P = {
  five:FIVE, vault:() => vault(),
  new(){ list({h:'New posts', p:`These come from ${F.blogs} engineering and research blogs. A small program looks for them each day.`, data:() => F.posts}); },
  saved(){ const n = Object.keys(st.save).length; list({h:'Your saved texts', p:`This browser keeps your list.${n ? ' <button id="copy">Copy the list</button>' : ''}`, data:() => [...A, ...F.posts.filter(p => !A.some(x => x.url === p.url))].filter(x => st.save[x.url]).sort((a, b) => st.save[b.url] - st.save[a.url]), empty:'You have no saved texts. Press the ribbon on a text to save it.'}); },
  about(){ V = {}; app.innerHTML = `<section class="plain"><div class="say"><h1 tabindex="-1">About Take Five</h1></div><div class="text"><p>There is too much to read, and most of it is only new. Take Five gives you five texts that are still good, and then it stops. You can press Shuffle when you want five more.</p><h2>How the shuffle works</h2><p>The five texts have five different authors and, if possible, five different topics. No text comes back until you have seen all the others. If you set a filter, the shuffle uses only the texts that agree with it. Press R on a keyboard to shuffle.</p><h2>How texts come into the vault</h2><p>People selected the texts, with the help of Claude. Each text must be free to read, and it must be useful for many years. We removed sites that ask for payment. If a link stops working, please report it on GitHub.</p><h2>The sequence in the vault</h2><p>“Most popular” uses points from Hacker News readers. Those readers prefer technology, so a great poem can have no points.</p><h2>The language</h2><p>Our notes use the main rules of ASD-STE100, Simplified Technical English. Sentences are short, so all people can understand them. No official body checked them. Titles keep their own words.</p><h2>Your data</h2><p>Your saved texts stay in this browser. The site has no account and no tracking. It gets its typefaces from Google Fonts.</p><h2>Rights</h2><p>Each author keeps all rights to the linked text. This site has only links and our own notes.</p></div></section>`; }
};
/* addresses for one author, one site, one topic, one type, one group, or one period */
const from = (k, v) => {
  const all = () => [...A, ...F.posts].filter((o, i, l) => l.findIndex(q => q.url === o.url) === i), set = o => { Object.assign(C, NONE, o); vault({}); };
  return ({
    by:() => { const x = all().find(o => slug(o.by) === v); return x && !list({h:x.by, p:'All texts by this author. <a href="#vault">Open the full vault</a>', data:() => order(all().filter(o => slug(o.by) === v), 'recent')}); },
    from:() => { const x = all().find(o => slug(o.site) === v); return x && !list({h:x.site, p:'All texts from this site. <a href="#vault">Open the full vault</a>', data:() => order(all().filter(o => slug(o.site) === v), 'recent')}); },
    on:() => TOPIC[v] && !set({topic:v}), type:() => KIND[v] && !set({kind:v}), who:() => WHO[v] && !set({who:v}), past:() => ERA[v] && !set({era:v})
  })[k]?.();
};
let first = true;
function route(){
  let h = 'five'; try { h = decodeURIComponent(location.hash.slice(1)) || h; } catch {} if (h === 'app') return;
  const i = h.indexOf('-'), was = {best:'vault', past:'vault', topics:'vault', authors:'vault', today:'five'}; h = was[h] || h;   // addresses of the first version
  if (P[h]) P[h](); else if (i < 0 || !from(h.slice(0, i), h.slice(i + 1))) { h = 'five'; FIVE(); }
  root.classList.toggle('five', !!V.five); $$('nav a').forEach(a => { const t = a.hash.slice(1); t === h || (t === 'vault' && /^(on|type|who|past|by|from)-/.test(h)) ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current'); });
  const t = $('h1', app); document.title = (V.five ? '' : t.textContent + ' | ') + 'Take Five'; if (!first) { scrollTo(0, 0); t.focus({preventScroll:true}); } first = false;
}
let wait; const again = () => { $('#clear').hidden = !used(); if (V.five) { shuffle(false); } else rows(); };
app.addEventListener('input', e => {
  const t = e.target, k = t.dataset.k; if ('sort' in t.dataset) { V.sort = t.value; rows(); return; } if (!k) return;
  C[k] = t.value; t.classList.toggle('on', !!t.value); clearTimeout(wait); k === 'q' ? wait = setTimeout(again, 160) : again();
});
app.addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return;
  if (b.id === 'shuffle') shuffle(true);
  else if (b.id === 'clear') { Object.assign(C, NONE); $$('.pick [data-k]', app).forEach(x => { x.value = ''; x.classList.remove('on'); }); again(); $('.pick input').focus({preventScroll:true}); }
  else if (b.dataset.u) { const u = b.dataset.u; if (st.save[u]) delete st.save[u]; else st.save[u] = Date.now(); keep(); b.setAttribute('aria-pressed', !!st.save[u]); }
  else if (b.id === 'copy') { const t = V.data().map(x => `${x.t}, ${x.by}\n${x.url}`).join('\n\n'); navigator.clipboard?.writeText(t).then(() => b.textContent = 'Copied', () => b.textContent = 'Copy failed'); }
});
addEventListener('keydown', e => { if (e.key === 'r' && !e.metaKey && !e.ctrlKey && !e.altKey && !/INPUT|SELECT|TEXTAREA/.test(e.target.tagName) && V?.five && !$('#shuffle').hidden) shuffle(true); });
const theme = () => { root.dataset.theme = st.theme || (matchMedia('(prefers-color-scheme:dark)').matches ? 'dark' : 'light'); $('#theme').textContent = root.dataset.theme === 'dark' ? 'Light' : 'Dark'; color(now?.color || STAGE[0]); };
$('#theme').onclick = () => { st.theme = root.dataset.theme === 'dark' ? 'light' : 'dark'; keep(); theme(); }; theme();
$('[data-course]').href = COURSE;
Promise.all(['library', 'fresh'].map(f => fetch(`data/${f}.json`).then(r => r.json()))).then(([a, f]) => { A = a; F = f; F.posts.forEach(p => { p.site ??= new URL(p.url).hostname.replace('www.', ''); p.tags ??= ['ai']; p.kind ??= 'post'; p.pts ??= 0; p.y ??= +p.d.slice(0, 4); }); route(); addEventListener('hashchange', route); })
  .catch(() => { app.innerHTML = '<p class="msg">The vault did not open. Check your connection, and load the page again.</p>'; });

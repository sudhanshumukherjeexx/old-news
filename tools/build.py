"""Build data/library.json from the text files in content/. Run: python3 tools/build.py [--points]"""
import json, os, sys, re, concurrent.futures as cf
from urllib.parse import urlparse
os.chdir(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')); sys.path.insert(0, 'tools')
from links import curl, count_words, points, norm
CACHE = 'data/cache.json'
cache = json.load(open(CACHE)) if os.path.exists(CACHE) else {}
fixed = {k: int(v) for k, v in (l.rsplit('|', 1) for l in open('content/minutes.txt').read().split('\n') if '|' in l)}
alias = dict(l.split('|') for l in open('content/hn-old-links.txt').read().split('\n') if '|' in l)
rows = lambda f: [l.split('|') for l in open('content/' + f, encoding='utf8').read().split('\n') if '|' in l and l[0] != '#']
from build_lists import PAID   # these sites ask for money, so their texts do not go in the library

COMMENTS = {'gutenberg.org', 'slatestarcodex.com', 'nav.al', 'arxiv.org', 'sive.rs', 'solar.lowtechmagazine.com'}   # comments or a short summary make the word count wrong here

def info(url):
    c = cache.get(url, {})
    if 'words' not in c:
        body, code, kind = curl(url); c['words'] = count_words(body) if code == '200' and 'pdf' not in kind else 0; c['code'] = code
    if 'points' not in c or '--points' in sys.argv:
        best = max((points(u) for u in {url, alias.get(url, url)}), key=lambda p: p[0])
        if best[0] >= c.get('points', 0): c['points'], c['hn'] = best
    cache[url] = c

raw = [dict(t=r[0], by=r[1], y=int(r[2]), kind=r[3], who=r[4], tags=r[5].split(','), url=r[6], note='|'.join(r[7:])) for f in ('essays.txt', 'classics.txt', 'library.txt') for r in rows(f)]
raw += [dict(t=r[1], by=r[0], y=int(r[2]), kind=r[4], who='company', tags=['ai'], url=r[5], note='|'.join(r[6:])) for r in rows('blogs.txt')]
key = lambda x: re.sub(r'\W+', '', x['t'].lower()) + x['by'].split()[0].lower()
site = lambda u: urlparse(u).hostname.replace('www.', '')
seen, L = set(), []
for x in raw:
    x['site_'] = site(x['url']); k = {key(x), norm(x['url'])}
    if k & seen or site(x['url']) in PAID: continue
    seen |= k; x['t'] = x['t'].replace('’', "'").replace('“', '"').replace('”', '"'); L.append(x)
with cf.ThreadPoolExecutor(10) as ex: list(ex.map(info, [x['url'] for x in L]))
json.dump(cache, open(CACHE, 'w'), indent=0, sort_keys=True)
for x in L:
    c = cache[x['url']]; w = 0 if x['site_'] in COMMENTS else c.get('words', 0)
    x.update(site=site(x['url']), min=fixed.get(x['url'], max(1, round(w / 230)) if w > 300 and x['kind'] not in ('book', 'explainer') else 0), pts=c.get('points', 0), hn=c.get('hn'))
    del x['site_']
    if not x['note']: del x['note']
T, find = rows('top100.txt'), {(x['t'], x['by']): x for x in L}
lost = [r for r in T if tuple(r) not in find]
assert not lost, f'Not in the vault: {lost}. Correct these lines in content/top100.txt.'
assert len(T) == len({tuple(r) for r in T}) == 100, f'content/top100.txt has {len(T)} lines, not 100 different ones.'
for n, r in enumerate(T, 1): find[tuple(r)]['top'] = n
assert len(L) > 700, 'Too few texts. Look at the files in content/.'
json.dump(L, open('data/library.json', 'w', encoding='utf8'), ensure_ascii=False, separators=(',', ':'), indent=0)
print(len(L), 'texts by', len({x['by'] for x in L}), 'authors on', len({x['site'] for x in L}), 'sites')
# keep the numbers in the README correct
import collections
R = open('README.md', encoding='utf8').read(); c = collections.Counter(t for x in L for t in x['tags'])
N = re.sub(r'(#on-(\w+)\) \| )\d+', lambda m: m[1] + str(c[m[2]]), re.sub(r'more than \d+00 essays', f'more than {len(L) // 100 * 100} essays', R))
if N != R and len(N) > 1000: open('README.md', 'w', encoding='utf8').write(N)

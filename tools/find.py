"""Find texts that are not in the vault yet. This program only makes a list. A person or Claude must read each text and select.

python3 tools/find.py                     40 texts from random months, half of them from writers that are new to the vault
python3 tools/find.py --count 80          a longer list
python3 tools/find.py --days 60           only texts that people discussed in the last 60 days
python3 tools/find.py --site danluu.com   the best texts from one site
"""
import argparse, collections, concurrent.futures as cf, datetime as dt, html, json, os, random, re, sys, urllib.parse
os.chdir(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')); sys.path.insert(0, 'tools')
from links import curl, count_words, norm
from build_lists import PAID, NOT_ESSAYS, NEWS_TITLE
p = argparse.ArgumentParser(); p.add_argument('--count', type=int, default=40); p.add_argument('--days', type=int); p.add_argument('--site'); p.add_argument('--points', type=int, default=250)
o = p.parse_args(); L = json.load(open('data/library.json')); host = lambda u: norm(u).split('/')[0]
have = {norm(x['url']) for x in L} | {norm(l) for l in open('content/skipped.txt') if l[0] != '#'}
titles = {re.sub(r'\W+', '', x['t'].lower()) for x in L}; known = collections.Counter(host(x['url']) for x in L)

def ask(**q):
    u = 'https://hn.algolia.com/api/v1/search?' + urllib.parse.urlencode(dict(tags='story', hitsPerPage=400, attributesToRetrieve='title,url,points,created_at', attributesToHighlight='none', **q))
    for _ in range(3):
        try: return json.loads(curl(u)[0])['hits']
        except Exception: pass
    return []
now = dt.datetime.now(dt.timezone.utc); ts = lambda d: int(d.timestamp())
if o.site: hits = [h for h in ask(query=o.site, restrictSearchableAttributes='url', numericFilters='points>20') if host(h.get('url')) == host('https://' + o.site)]
elif o.days: hits = ask(numericFilters=f'created_at_i>{ts(now - dt.timedelta(days=o.days))},points>{o.points}')
else:
    starts = [dt.datetime(y, m, 1, tzinfo=dt.timezone.utc) for y in range(2008, now.year + 1) for m in range(1, 13)]; starts = random.sample([s for s in starts if s < now], 24)
    def month(s): return ask(numericFilters=f'created_at_i>={ts(s)},created_at_i<{ts(s + dt.timedelta(days=31))},points>{min(o.points, 120 if s.year < 2013 else o.points)}')
    with cf.ThreadPoolExecutor(5) as ex: hits = [h for r in ex.map(month, starts) for h in r]
best = {}
for h in hits:
    u, k, t = h.get('url') or '', norm(h.get('url')), h.get('title') or ''
    if not u or k in have or '/' not in k or host(u) in PAID or NOT_ESSAYS.search(host(u)) or NEWS_TITLE.search(t) or re.sub(r'\W+', '', t.lower()) in titles or u.endswith('.pdf'): continue
    if k not in best or h['points'] > best[k]['points']: best[k] = h
C = sorted(best.values(), key=lambda h: -h['points']) if o.site or o.days else random.sample(list(best.values()), len(best))
def look(h):
    body, code, kind = curl(h['url'], 20)
    if code != '200' or 'html' not in kind: return None
    b, w = body.decode('utf8', 'replace'), count_words(body)
    if w < 350: return None
    g = lambda n: next((html.unescape(m[1] or m[2] or '') for m in [re.search(rf'<meta[^>]+(?:name|property)=["\'](?:og:|article:)?{n}["\'][^>]+content="([^"]*)"|<meta[^>]+content="([^"]*)"[^>]+(?:name|property)=["\'](?:og:|article:)?{n}["\']', b, re.I)] if m), '')
    t = re.sub(r'(?s)<(script|style|noscript|nav|header|footer|svg|head)[^>]*>.*?</\1>', ' ', b); t = ' '.join(html.unescape(re.sub(r'<[^>]+>', ' ', t)).split())
    return dict(h, words=w, author=g('author')[:50], about=' '.join((g('description') or t)[:200].split()), wall=bool(re.search(r'subscribe to (?:continue|read)|isAccessibleForFree"\s*:\s*"?false|create an account to (?:read|continue)', b, re.I)))
out, n = [], collections.Counter()
with cf.ThreadPoolExecutor(12) as ex:
    for r in ex.map(look, C[:o.count * 4]):
        if not r or r['wall']: continue
        g = 'known' if known[host(r['url'])] else 'new'
        if not o.site and (n[host(r['url'])] > 1 or n[g] >= (o.count + 1) // 2 and not o.days): continue
        r['title'] = re.sub(r'\s*[\[(](19|20)\d\d[\])]$', '', r['title']); n[host(r['url'])] += 1; n[g] += 1; out.append((g, r))
        if len(out) >= o.count: break
for i, (g, r) in enumerate(sorted(out, key=lambda x: (x[0] == 'known', -x[1]['points'])), 1):
    print(f"{i}. {r['title']}\n   {r['url']}\n   {r['points']} points, first seen {r['created_at'][:4]}, {round(r['words'] / 230)} min, {g} site{', author: ' + r['author'] if r['author'] else ''}\n   {r['about']}")
c = collections.Counter(t for x in L for t in x['tags']); k = collections.Counter(x['kind'] for x in L)
print('\nTexts for each topic now:', ', '.join(f'{a} {b}' for a, b in sorted(c.items(), key=lambda x: x[1]))); print('Texts of each type now:', ', '.join(f'{a} {b}' for a, b in sorted(k.items(), key=lambda x: x[1])))

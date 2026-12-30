"""Check new lines, and add the good ones to content/library.txt. Usage: python3 tools/add.py new.txt

Each line in new.txt is: title|author|year|type|who|topics|url|note
A line that starts with "skip " and a link goes to content/skipped.txt, so that find.py does not show it again.
"""
import json, os, re, sys, datetime as dt, concurrent.futures as cf
from urllib.parse import urlparse
src = os.path.abspath(sys.argv[1]); os.chdir(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')); sys.path.insert(0, 'tools')
from links import count_words, curl, norm
from build_lists import PAID, KINDS, WHO, TOPICS
rows = lambda f: [l.split('|') for l in open('content/' + f, encoding='utf8').read().split('\n') if '|' in l and l[0] != '#']
old = [(r[0], r[1], r[6]) for f in ('essays.txt', 'classics.txt', 'library.txt') for r in rows(f)] + [(r[1], r[0], r[5]) for r in rows('blogs.txt')]
flat = lambda t, a: re.sub(r'\W+', '', t.lower()) + a.split()[0].lower()
urls, keys = {norm(u) for _, _, u in old}, {flat(t, a) for t, a, _ in old}
new = [l.strip() for l in open(src, encoding='utf8') if l.strip() and l[0] != '#']; skip = [l[5:].strip() for l in new if l.startswith('skip ')]
def check(l):
    r = l.split('|')
    if len(r) != 8: return f'has {len(r)} fields, not 8'
    t, a, y, kind, who, tags, u, note = r
    if not (t and a and note): return 'has an empty title, author, or note'
    if not re.fullmatch(r'-?\d{1,4}', y) or int(y) > dt.date.today().year: return 'has a wrong year'
    if kind not in KINDS or who not in WHO or not set(tags.split(',')) <= TOPICS or len(tags.split(',')) > 2: return 'has a wrong type, group, or topic'
    if not u.startswith('https://') and not u.startswith('http://'): return 'has a wrong link'
    if urlparse(u).hostname.replace('www.', '') in PAID: return 'is on a site that asks for money'
    if norm(u) in urls or flat(t, a) in keys: return 'is already in the vault'
    body, code, form = curl(u, 25)
    if code in ('404', '410', '000'): return f'has a dead link ({code})'
    if code == '200' and 'html' in form and count_words(body) < 60 and kind != 'explainer': return 'has a page with almost no text. Open it and look'
    if len(note) > 200: return 'has a note that is too long'
lines = [l for l in new if not l.startswith('skip ')]
with cf.ThreadPoolExecutor(10) as ex: res = list(ex.map(check, lines))
good = []
for l, why in zip(lines, res):
    k = l.split('|')
    if not why and norm(k[6]) in {norm(g.split('|')[6]) for g in good}: why = 'is two times in this file'
    if why: print('NOT ADDED:', k[0][:60], why)
    else: good.append(l)
def put(f, L):   # add at the end; never write the file again from the start
    if not L: return
    s = open(f, encoding='utf8').read()
    with open(f, 'a', encoding='utf8') as h: h.write(('' if s.endswith('\n') else '\n') + '\n'.join(L) + '\n')
put('content/library.txt', good); s = open('content/skipped.txt').read(); put('content/skipped.txt', [u for u in skip if u not in s])
print(len(good), 'added,', len(lines) - len(good), 'not added,', len(skip), 'skipped')

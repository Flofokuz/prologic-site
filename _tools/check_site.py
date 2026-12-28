#!/usr/bin/env python3
"""Site check for prologicstrategies.com. Run from the repo root:  python3 _tools/check_site.py

It fails (exit 1) when the site has drifted out of sync:
  1. a page exists that isn't in _tools/pages.json (or the list names a page that's gone)
  2. sitemap.xml doesn't match the pages marked "sitemap": true
  3. a link or image on a page points at a file that doesn't exist
  4. a live page can't be reached by clicking from the front door (it's buried)
  5. the menu (assets/site-nav.js) links to a page that doesn't exist
  6. the show list (assets/show-data.js) has a bad date, an out-of-order episode or a missing banner
  7. a page is missing a shared piece (the menu, the Offers corner, Back to top) and _tools/pages.json
     doesn't give a reason under "without"
  8. something on the must-keep list (_tools/keep.json) is gone, so nothing drops off the site by accident
It warns (no failure) when the same script or stylesheet is loaded with different ?v= numbers,
which means some pages are holding an older copy.
GitHub runs this on every push (.github/workflows/site-check.yml)."""
import json, os, re, sys
from collections import defaultdict, deque

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
os.chdir(ROOT)
fails, warns = [], []

def page_path(fp):
    rel = '/' + fp.replace(os.sep, '/')
    return rel[:-len('index.html')] if rel.endswith('/index.html') else rel

pages = {}
for d, dirs, files in os.walk('.'):
    dirs[:] = [x for x in dirs if not x.startswith(('.', '_')) and x != 'node_modules']
    for f in files:
        if f.endswith('.html'):
            fp = os.path.normpath(os.path.join(d, f))
            pages[page_path(fp)] = open(fp, encoding='utf-8', errors='replace').read()

reg = json.load(open('_tools/pages.json', encoding='utf-8'))['pages']
regmap = {p['path']: p for p in reg}

# 1. registry vs files
for p in sorted(set(pages) - set(regmap)):
    fails.append(f"New page not in _tools/pages.json: {p} (add it, with its area, so it can't get buried)")
for p in sorted(set(regmap) - set(pages)):
    fails.append(f"_tools/pages.json lists {p}, but there's no such page")

# 2. sitemap
locs = set(re.sub(r'^https://prologicstrategies\.com', '', l) for l in re.findall(r'<loc>([^<]+)</loc>', open('sitemap.xml', encoding='utf-8').read()))
want = set(p['path'] for p in reg if p.get('sitemap'))
for p in sorted(want - locs): fails.append(f"sitemap.xml is missing {p}")
for p in sorted(locs - want): fails.append(f"sitemap.xml lists {p}, which isn't marked for the sitemap in pages.json")

# helpers
def exists(u):
    u = u.split('#')[0].split('?')[0]
    if not u or u == '/': return True
    fp = u.lstrip('/')
    if os.path.isdir(fp): return os.path.exists(os.path.join(fp, 'index.html'))
    return os.path.exists(fp)

def norm(base, l):
    if l.startswith('/'): u = l
    else:
        b = base if base.endswith('/') else base.rsplit('/', 1)[0] + '/'
        parts = []
        for seg in (b + l).split('/'):
            if seg == '..':
                if parts: parts.pop()
            elif seg != '.': parts.append(seg)
        u = '/'.join(parts)
    return u

def page_key(u):
    k = u.split('#')[0].split('?')[0]
    if k in pages: return k
    if not k.endswith('/') and (k + '/') in pages: return k + '/'
    return None

# 3. broken links, and the link graph
SKIP = ('http:', 'https:', 'mailto:', 'tel:', 'sms:', 'data:', 'javascript:', '//')
graph = defaultdict(set)
for rel, s in pages.items():
    for l in re.findall(r'''(?:href|src)\s*=\s*["']([^"'#][^"']*)["']''', s):
        if l.startswith(SKIP) or '${' in l or "'+" in l or '"+' in l or l.endswith('/assets/offices/'): continue
        u = norm(rel, l)
        if not exists(u): fails.append(f"Broken link on {rel}: {l}")
        k = page_key(u)
        if k: graph[rel].add(k)
    m = re.search(r'http-equiv="refresh" content="0; ?url=([^"]+)"', s)
    if m:
        k = page_key(norm(rel, m.group(1)))
        if k: graph[rel].add(k)

# 5. the menu and other script-built links
nav = open('assets/site-nav.js', encoding='utf-8').read()
menu = set(re.findall(r'\["(/[^"#]*)(?:#[^"]*)?","', nav))
for u in sorted(menu):
    if not exists(u): fails.append(f"Menu (assets/site-nav.js) links to a missing page: {u}")
menu_keys = {page_key(u) for u in menu} - {None}
for rel, s in pages.items():
    if 'site-nav.js' in s: graph[rel] |= menu_keys
etan = open('assets/etan-data.js', encoding='utf-8').read()
for i in re.findall(r'\bid:\s*"([a-z0-9_-]+)"', etan):
    if page_key(f'/network/team/{i}/'): graph['/network/team/'].add(f'/network/team/{i}/')

# 5b. the front door lives at / and /doors/: the two files must stay the same
if os.path.exists('doors/index.html') and open('doors/index.html', encoding='utf-8').read() != open('index.html', encoding='utf-8').read():
    fails.append("doors/index.html must be an exact copy of index.html (the front door at /doors/)")
if '/doors/' in pages: graph['/'].add('/doors/')   # same page as the front door; the menu links it as "The front door"

# 4. buried pages: anything live that you can't click to from the front door
seen, q = {'/'}, deque(['/'])
while q:
    for n in graph[q.popleft()]:
        if n not in seen: seen.add(n); q.append(n)
for p in reg:
    if p['status'] == 'live' and p['area'] in ('grounds', 'archive', 'sanctum', 'tool', 'game') and p['path'] not in seen:
        fails.append(f"Buried: {p['path']} ({p['name']}) can't be reached by clicking from the front door")

# 6. show list
sd = open('assets/show-data.js', encoding='utf-8').read()
eps = re.findall(r'date:\s*"(\d{4}-\d{2}-\d{2})"', sd)
if eps != sorted(eps): fails.append("assets/show-data.js: episodes aren't in date order (newest goes at the bottom)")
if len(eps) != len(set(eps)): fails.append("assets/show-data.js: two episodes share a date")
import datetime
for e in eps:
    try:
        w = datetime.date.fromisoformat(e).weekday()
        if w not in (0, 4): warns.append(f"assets/show-data.js: {e} isn't a Monday or Friday")
    except ValueError: fails.append(f"assets/show-data.js: bad date {e}")
for img in re.findall(r'img:\s*"([^"]+)"', sd):
    if not exists(img): fails.append(f"assets/show-data.js: banner {img} doesn't exist")

# 7. shared pieces: every real page has them, or says why not
for p in reg:
    if p['status'] not in ('live', 'draft', 'unlisted') or p['area'] in ('redirect', 'template') or p['path'] not in pages: continue
    s, why = pages[p['path']], p.get('without', {})
    tag = re.search(r'<html[^>]*>', s); tag = tag.group(0) if tag else ''
    nav_on, quiet = 'assets/site-nav.js' in s, 'data-quiet' in tag or 'data-offers="off"' in tag
    has = {'menu': nav_on or 'data-ps-frame' in s,
           'offers': (nav_on and not quiet) or 'assets/showcase.js' in s,
           'top': nav_on or 'assets/to-top.js' in s}
    names = {'menu': 'the site menu', 'offers': 'the Offers corner', 'top': 'Back to top'}
    for k, ok in has.items():
        if not ok and not why.get(k):
            fails.append(f"{p['path']} is missing {names[k]} (load /assets/site-nav.js, or give the reason in pages.json: \"without\": {{\"{k}\": \"why\"}})")
        if ok and k in why: warns.append(f"{p['path']} has {names[k]} now, but pages.json still says it's left out: {why[k]}")

# 8. the must-keep list
for k in json.load(open('_tools/keep.json', encoding='utf-8'))['keep']:
    if not os.path.exists(k['file']): fails.append(f"LOST: {k['what']}. {k['file']} is gone. Put it back, or take its line out of _tools/keep.json on purpose")
    elif k['text'] not in open(k['file'], encoding='utf-8').read(): fails.append(f"LOST: {k['what']}. It's no longer in {k['file']}. Put it back, or take its line out of _tools/keep.json on purpose")

# version drift
vers = defaultdict(set)
for rel, s in pages.items():
    for a, v in re.findall(r'(/assets/[\w./-]+\.(?:js|css))\?v=([\w]+)', s): vers[a].add(v)
for a, vs in sorted(vers.items()):
    if len(vs) > 1: warns.append(f"{a} is loaded as ?v={', ?v='.join(sorted(vs))} on different pages")

for w in warns: print('warn:', w)
for f in fails: print('FAIL:', f)
print(f"\n{len(pages)} pages, {len(reg)} listed, {len(seen)} reachable from the front door. {len(fails)} problem(s), {len(warns)} warning(s).")
sys.exit(1 if fails else 0)

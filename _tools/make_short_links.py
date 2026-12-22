#!/usr/bin/env python3
"""Makes the short addresses (prologicstrategies.com/cinema and so on) from _tools/short-links.json.
Run from the repo root:  python3 _tools/make_short_links.py
Each one is a small page that forwards to the full page. It copies that page's title, description and share picture,
so a short link looks right when someone posts it. It also lists each one in _tools/pages.json.
It never writes over a folder that holds a real page."""
import html, json, os, re, sys
os.chdir(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
SITE = 'https://prologicstrategies.com'
links = json.load(open('_tools/short-links.json', encoding='utf-8'))['links']
reg = json.load(open('_tools/pages.json', encoding='utf-8'))
listed = {p['path']: p for p in reg['pages']}
esc = lambda t: html.escape(html.unescape(t), quote=True)

def meta(s, key):
    m = re.search(r'<meta (?:name|property)="%s" content="([^"]*)"' % re.escape(key), s)
    return m.group(1) if m else ''

for word, to in links.items():
    if not re.fullmatch(r'[a-z0-9]+', word): sys.exit(f'{word}: use lowercase letters and numbers only')
    src = to.split('#')[0].strip('/') + '/index.html'
    if not os.path.exists(src): sys.exit(f'{word}: no page at {to}')
    f = f'{word}/index.html'
    if os.path.exists(f) and 'http-equiv="refresh"' not in open(f, encoding='utf-8').read(): sys.exit(f'/{word}/ is a real page, pick another word')
    s = open(src, encoding='utf-8').read()
    title = re.search(r'<title>(.*?)</title>', s, re.S).group(1).strip()
    og = [('og:title', meta(s, 'og:title') or title), ('og:description', meta(s, 'og:description') or meta(s, 'description')),
          ('og:image', meta(s, 'og:image')), ('og:image:alt', meta(s, 'og:image:alt'))]
    tags = ''.join(f'<meta property="{k}" content="{esc(v)}">\n' for k, v in og if v)
    if meta(s, 'og:image'): tags += '<meta name="twitter:card" content="summary_large_image">\n'
    page, _, spot = to.partition('#')
    js = f'location.replace("{page}"+location.search+(location.hash||"{"#" + spot if spot else ""}"));'
    os.makedirs(word, exist_ok=True)
    open(f, 'w', encoding='utf-8').write(f'''<!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8"><title>{esc(title)}</title>
<meta name="robots" content="noindex">
{tags}<meta http-equiv="refresh" content="0; url={to}"><link rel="canonical" href="{SITE}{page}">
<script>{js}</script>
<link rel="icon" href="/favicon.ico" sizes="any"></head>
<body><p><a href="{to}">Go to {esc(title)}</a></p></body></html>
''')
    row = {'path': f'/{word}/', 'name': f'short address -> {to}', 'area': 'redirect', 'status': 'redirect', 'sitemap': False}
    if row['path'] in listed: listed[row['path']].update(row)
    else: reg['pages'].append(row)
json.dump(reg, open('_tools/pages.json', 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
print(f'{len(links)} short addresses made.')

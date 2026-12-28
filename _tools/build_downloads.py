#!/usr/bin/env python3
"""Members-only offline copies of the tools and games, built into _downloads/ (not published on the site).
Run from the repo root after changing a tool or the ReadMe page:  python3 _tools/build_downloads.py
GitHub runs  python3 _tools/build_downloads.py --check  and fails if a copy is out of date, and on main
.github/workflows/member-downloads.yml uploads _downloads/ to the private Supabase bucket
"member-downloads", which only signed-in members can download from (_tools/member-downloads.sql).

Built: one .html per tool and game, README.html (from the /workshop/take-home/ page), and
prologic-toolkit.zip (all of them plus Prologic OS and the ReadMe, with the tools linking to each other).

Each copy inlines its own styles and scripts (and the falcon logo), points every site link at
https://prologicstrategies.com, and leaves out site-only extras (My list, stream cards, Back to top, sound cues).
A copy keeps its own saves on the device it's opened on; the in-app Backup moves them between copies.
To add a tool: add a line to APPS (and to FILES in assets/member-downloads.js)."""
import base64, io, os, re, sys, zipfile
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SITE = "https://prologicstrategies.com"
APPS = {  # download name: page folder
    "flow-state": "workshop/os/flow-state",
    "quest-ledger": "workshop/os/quest-ledger",
    "floup": "workshop/os/floup",
    "tree": "workshop/os/tree",
    "blockage": "workshop/playtest/blockage",
    "strategems": "workshop/playtest/strategems",
    "driftown": "workshop/playtest/driftown",
}
EXTRA_IN_ZIP = {"prologic-os": "workshop/os", "README": "workshop/take-home"}
OUT = os.path.join(ROOT, "_downloads")
DROP = ("questlog.js", "stream-cards.js", "showcase.js", "to-top.js", "audio-cues.js", "site-nav.js", "section-nav.js", "downloads-status.js", "stats.js")

def asset(path):
    return open(os.path.join(ROOT, path.split("?")[0].lstrip("/")), encoding="utf-8").read()

def build(name, folder, siblings=None):
    s = open(os.path.join(ROOT, folder, "index.html"), encoding="utf-8").read()
    # site-only scripts out
    s = re.sub(r'<script src="/assets/(?:%s)[^"]*"[^>]*></script>\n?' % "|".join(re.escape(d) for d in DROP), "", s)
    # local stylesheets and scripts in
    def css(m):
        body = re.sub(r'url\((["\']?)/', r'url(\1' + SITE + '/', asset(m.group(1)))
        return "<style>/* " + m.group(1).split("?")[0] + " */\n" + body + "\n</style>"
    s = re.sub(r'<link rel="stylesheet" href="(/assets/[^"]+)">', css, s)
    def js(m):
        return "<script>/* " + m.group(1).split("?")[0] + " */\n" + asset(m.group(1)).replace("</script", "<\\/script") + "\n</script>"
    s = re.sub(r'<script src="(/assets/[^"]+)"[^>]*></script>', js, s)
    # the falcon travels with the file
    logo = "data:image/png;base64," + base64.b64encode(open(os.path.join(ROOT, "assets/falcon-64.png"), "rb").read()).decode()
    s = s.replace('src="/assets/falcon-64.png"', 'src="' + logo + '"')
    # the copy's own Download button would download itself: point it at the site instead
    s = re.sub(r'<a class="ps-dl" href="/workshop/#downloads">.*?</a>',
               '<a class="ps-dl" href="' + SITE + '/' + folder + '/">Open the latest online</a>', s, count=1)
    # inside the toolkit, the tools link to each other's files
    if siblings:
        for nm, fd in siblings.items():
            s = s.replace('href="/' + fd + '/"', 'href="' + nm + '.html"')
            s = s.replace('"/' + fd + '/"', '"' + nm + '.html"').replace("'/" + fd + "/'", "'" + nm + ".html'")
    # site paths written inside scripts ("/workshop/os/floup/") go to the live site too
    s = re.sub(r'(["\'])/((?:home|gameplan|network|workshop|study)/[A-Za-z0-9/#_-]*)\1', lambda m: m.group(1) + SITE + '/' + m.group(2) + m.group(1), s)
    # the ReadMe page's site-only pieces (menu scripts) are dropped above; its links go to the site
    # every other site link goes to the live site
    s = re.sub(r'(\s(?:href|src|action)=")/(?!/)', r'\1' + SITE + '/', s)
    s = s.replace('<link rel="canonical" href="' + SITE, '<link rel="canonical" href="' + SITE)
    note = ('<p class="ps-offline" role="note">Offline copy from Prologic Strategies. Your saves stay on this device. '
            'Get the newest version at <a href="' + SITE + '/' + folder + '/">prologicstrategies.com</a>.</p>')
    s = s.replace("</header>", "</header>\n" + note, 1) if 'data-ps-frame' in s else s
    s = s.replace("<head>", '<head>\n<meta name="robots" content="noindex">', 1)
    s = re.sub(r'<html([^>]*)>', lambda m: '<html' + m.group(1) + ' class="dl-live">' if 'class=' not in m.group(1) else m.group(0), s, count=1)
    return "<!-- Offline copy of " + SITE + "/" + folder + "/ , built by _tools/build_downloads.py. Edit the page, not this file. -->\n" + s

def toolkit(files):
    """A zip with a fixed timestamp, so the same files always make the same zip (for --check)."""
    buf = io.BytesIO()
    with zipfile.ZipFile(buf, "w", zipfile.ZIP_DEFLATED) as z:
        for nm in sorted(files):
            zi = zipfile.ZipInfo("prologic-toolkit/" + nm, date_time=(2026, 1, 1, 0, 0, 0))
            zi.compress_type = zipfile.ZIP_DEFLATED; zi.external_attr = 0o644 << 16
            z.writestr(zi, files[nm])
    return buf.getvalue()

def same_zip(a, b):
    """Zip compression differs between machines, so compare what's inside, not the bytes."""
    def inside(d):
        with zipfile.ZipFile(io.BytesIO(d)) as z:
            return {n: z.read(n) for n in z.namelist()}
    try: return inside(a) == inside(b)
    except zipfile.BadZipFile: return False

def main():
    check = "--check" in sys.argv
    os.makedirs(OUT, exist_ok=True)
    want = {}
    for name, folder in APPS.items():
        want[name + ".html"] = build(name, folder).encode("utf-8")
    want["README.html"] = build("README", EXTRA_IN_ZIP["README"]).encode("utf-8")
    sib = dict(APPS); sib["prologic-os"] = EXTRA_IN_ZIP["prologic-os"]; sib["README"] = EXTRA_IN_ZIP["README"]
    zfiles = {n + ".html": build(n, f, sib).encode("utf-8") for n, f in sib.items()}
    want["prologic-toolkit.zip"] = toolkit(zfiles)
    stale = []
    for fn, data in want.items():
        out = os.path.join(OUT, fn)
        old = open(out, "rb").read() if os.path.exists(out) else None
        if old != data and not (fn.endswith(".zip") and old and same_zip(old, data)):
            stale.append(fn)
            if not check:
                open(out, "wb").write(data)
    extra = [f for f in os.listdir(OUT) if f not in want]
    if check and (stale or extra):
        print("Member downloads out of date: " + ", ".join(stale + extra) + ". Run: python3 _tools/build_downloads.py"); sys.exit(1)
    for f in extra:
        if not check: os.remove(os.path.join(OUT, f))
    print(("Checked " if check else "Built ") + str(len(want)) + " member download files" + ("" if check else (" (" + str(len(stale)) + " changed)")) + ".")

if __name__ == "__main__":
    main()

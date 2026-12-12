#!/usr/bin/env python3
"""Offline copies of the tools and games: one self-contained .html file each, in /downloads/.
Run from the repo root after changing a tool:  python3 _tools/build_downloads.py
GitHub runs  python3 _tools/build_downloads.py --check  and fails if a copy is out of date.

Each copy inlines its own styles and scripts (and the falcon logo), points every site link at
https://prologicstrategies.com, and leaves out site-only extras (My list, stream cards, sound cues).
A copy keeps its own saves on the device it's opened on; the in-app Backup moves them between copies.
To add a tool: add a line to APPS and give its page a Download button (see assets/app-brand.css)."""
import base64, os, re, sys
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
DROP = ("questlog.js", "stream-cards.js", "showcase.js", "audio-cues.js")

def asset(path):
    return open(os.path.join(ROOT, path.split("?")[0].lstrip("/")), encoding="utf-8").read()

def build(name, folder):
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
    s = re.sub(r'<a class="ps-dl" href="/downloads/[^"]+" download="[^"]*">.*?</a>',
               '<a class="ps-dl" href="' + SITE + '/' + folder + '/">Open the latest online</a>', s, count=1)
    # every other site link goes to the live site
    s = re.sub(r'(\s(?:href|src|action)=")/(?!/)', r'\1' + SITE + '/', s)
    s = s.replace('<link rel="canonical" href="' + SITE, '<link rel="canonical" href="' + SITE)
    note = ('<p class="ps-offline" role="note">Offline copy from Prologic Strategies. Your saves stay on this device. '
            'Get the newest version at <a href="' + SITE + '/' + folder + '/">prologicstrategies.com</a>.</p>')
    s = s.replace("</header>", "</header>\n" + note, 1) if 'data-ps-frame' in s else s
    s = s.replace("<head>", '<head>\n<meta name="robots" content="noindex">', 1)
    return "<!-- Offline copy of " + SITE + "/" + folder + "/ , built by _tools/build_downloads.py. Edit the page, not this file. -->\n" + s

def main():
    check = "--check" in sys.argv
    os.makedirs(os.path.join(ROOT, "downloads"), exist_ok=True)
    stale = []
    for name, folder in APPS.items():
        out = os.path.join(ROOT, "downloads", name + ".html")
        new = build(name, folder)
        old = open(out, encoding="utf-8").read() if os.path.exists(out) else None
        if old != new:
            stale.append(name)
            if not check:
                open(out, "w", encoding="utf-8").write(new)
    if check and stale:
        print("Offline copies out of date: " + ", ".join(stale) + ". Run: python3 _tools/build_downloads.py"); sys.exit(1)
    print(("Checked " if check else "Built ") + str(len(APPS)) + " offline copies" + ("" if check else (" (" + str(len(stale)) + " changed)")) + ".")

if __name__ == "__main__":
    main()

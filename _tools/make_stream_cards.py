#!/usr/bin/env python3
"""Stream card images for the Stream Kit's ad rotator.

Reads the card list in assets/stream-cards.js (the same list the site's corner
showcase and the /cards/ overlay use) and draws each card as a 1080x1350 PNG:
the Stream Kit's ad master size (4:5, shown at 432x540 in the studio layout).
Text is 44px or bigger, the top-right corner stays clear for the watermark,
and each card carries a QR code for its link.

Needs: Pillow and qrcode (python3 -m pip install pillow qrcode), plus the
Archivo Black and Oswald fonts (Google Fonts, OFL). Point --fonts at a folder
that holds ArchivoBlack-Regular.ttf and Oswald-VF.ttf.

    python3 _tools/make_stream_cards.py --out <folder> --fonts <folder>
"""
import argparse, html, json, os, re, subprocess

from PIL import Image, ImageDraw, ImageFont
import qrcode

W, H = 1080, 1350
BLACK, GREEN, YELLOW, WHITE, GREY = (11, 11, 11), (81, 191, 87), (254, 252, 143), (244, 244, 240), (220, 220, 214)
PAD = 72
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
PLATFORMS = {"youtube": "YouTube", "twitch": "Twitch", "instagram": "Instagram", "facebook": "Facebook", "tiktok": "TikTok"}


def load_cards():
    """Evaluate stream-cards.js with node and return the list. Each card gets
    its page band (label and colour) from PROLOGIC_CARD_PAGE when the list
    defines it, so the images match the overlay and the site's corner cards."""
    js = os.path.join(ROOT, "assets", "stream-cards.js")
    out = subprocess.check_output(["node", "-e",
        "global.window={};require(process.argv[1]);var P=window.PROLOGIC_CARD_PAGE;"
        "process.stdout.write(JSON.stringify(window.PROLOGIC_CARDS.map(function(c){"
        "return Object.assign({},c,{_page:P?P(c):null})})))", js])
    cards = json.loads(out)
    for c in cards:
        if c.get("goal"):
            # Goal cards (Road to 500): fill {count}, {goal} and {left} the way the overlay does.
            n, g = int(c.get("count") or 0), int(c["goal"])
            for k in ("tag", "head", "body", "cta"):
                if c.get(k):
                    c[k] = (c[k].replace("{count}", f"{n:,}").replace("{goal}", f"{g:,}")
                            .replace("{left}", f"{max(0, g - n):,}"))
    for c in cards:
        if not c.get("_page"):
            c["_page"] = page_for(c)
    return cards


# Same bands as PROLOGIC_CARD_PAGE in stream-cards.js, for a list that predates it.
PAGES = [
    (r"/groundlevel/", "Ground Level", "#ff9f43"),
    (r"/internet/", "Internet", "#5fb7ff"),
    (r"/town/", "Town Map", "#b388ff"),
    (r"/cases/", "Casebook", "#ff6fb5"),
    (r"pathfinders", "Pathfinders", "#2ec4b6"),
    (r"/quests/|/tech-help|levelupservices\.org", "Quest Board", "#e8c77a"),
    (r"/xtrahype/|xtra-hype-live|youtube\.com|twitch\.tv", "The Show", "#51bf57"),
    (r"prologicstrategies\.com/(home/)?(#.*)?$", "Home", "#fefc8f"),
]


def page_for(c):
    if c.get("page"):
        return {"label": c["page"], "color": c.get("color") or "#51bf57"}
    u = c.get("url", "")
    for rx, label, col in PAGES:
        if re.search(rx, u, re.I):
            return {"label": label, "color": col}
    return {"label": "Prologic Strategies", "color": "#51bf57"}


def hexrgb(h):
    h = h.lstrip("#")
    return tuple(int(h[i:i + 2], 16) for i in (0, 2, 4))


def mix(a, b, t):
    return tuple(round(a[i] * (1 - t) + b[i] * t) for i in range(3))


def runs(text):
    """Split card HTML into (word, colour) pieces; <em> is yellow, a no-wrap span stays whole."""
    text = re.sub(r'<span class="nw">(.*?)</span>', lambda m: m.group(1).replace(" ", " "), text)
    out = []
    for part in re.split(r"(<em>.*?</em>)", text):
        em = part.startswith("<em>")
        part = html.unescape(re.sub(r"<[^>]+>", "", part))
        for w in part.split(" "):
            if not w:
                continue
            if out and re.fullmatch(r"[.,!?:;]+", w):
                # punctuation right after a highlighted phrase stays attached to it
                out[-1] = (out[-1][0] + w, out[-1][1])
            else:
                out.append((w, YELLOW if em else None))
    return out


def wrap(draw, pieces, font, width, colour):
    lines, line, lw = [], [], 0
    space = draw.textlength(" ", font=font)
    split = []
    for w, c in pieces:
        # a web address wider than the line breaks after a slash
        if draw.textlength(w, font=font) > width and "/" in w:
            parts = re.findall(r"[^/]+/?|/", w)
            chunk = ""
            for p in parts:
                if chunk and draw.textlength(chunk + p, font=font) > width:
                    split.append((chunk, c, True)); chunk = ""
                chunk += p
            split.append((chunk, c, False))
        else:
            split.append((w, c, False))
    for w, c, hard in split:
        tw = draw.textlength(w, font=font)
        if line and lw + space + tw > width:
            lines.append(line); line, lw = [], 0
        line.append((w, c or colour)); lw += (space if len(line) > 1 else 0) + tw
        if hard:
            lines.append(line); line, lw = [], 0
    if line:
        lines.append(line)
    return lines


def draw_lines(draw, lines, font, x, y, lh):
    space = draw.textlength(" ", font=font)
    for line in lines:
        cx = x
        for w, c in line:
            draw.text((cx, y), w, font=font, fill=c)
            cx += draw.textlength(w, font=font) + space
        y += lh
    return y


def fit(draw, pieces, path, sizes, width, colour, max_lines, variation=None):
    for s in sizes:
        f = ImageFont.truetype(path, s)
        if variation:
            try: f.set_variation_by_axes([variation])
            except Exception: pass
        lines = wrap(draw, pieces, f, width, colour)
        if len(lines) <= max_lines:
            return f, lines, s
    return f, lines, s


def card_image(c, fonts, k=0):
    """k picks one of three looks, so cards side by side in the rotator differ
    even when they share a colour: plain, tinted, and a bold side bar."""
    archivo = os.path.join(fonts, "ArchivoBlack-Regular.ttf")
    oswald = os.path.join(fonts, "Oswald-VF.ttf")
    pg = c.get("_page") or page_for(c)
    acc = hexrgb(c.get("accent") or pg["color"])
    look = k % 3
    bg = {0: BLACK, 1: mix(BLACK, acc, 0.16), 2: mix(BLACK, acc, 0.07)}[look]
    im = Image.new("RGB", (W, H), BLACK)
    d = ImageDraw.Draw(im)

    # coloured frame and top band naming the page the card promotes
    BAND = 130
    d.rounded_rectangle([10, 10, W - 11, H - 11], radius=40, fill=acc)
    d.rounded_rectangle([22, BAND, W - 23, H - 23], radius=30, fill=bg)
    d.rectangle([22, BAND, W - 23, BAND + 40], fill=bg)
    if look == 2:
        d.rectangle([22, BAND, 22 + 30, H - 60], fill=acc)
    bf_ = ImageFont.truetype(oswald, 56); bf_.set_variation_by_axes([700])
    label = html.unescape(pg["label"]).upper()
    by = (10 + BAND) // 2
    top, bottom = d.textbbox((0, 0), label, font=bf_)[1::2]
    d.polygon([(PAD, by - 16), (PAD + 26, by), (PAD, by + 16)], fill=BLACK)
    # band text stays on the left half, so the top-right corner stays clear for the watermark
    d.text((PAD + 44, by - (top + bottom) / 2), label, font=bf_, fill=BLACK)

    y = BAND + 60
    # tag line in the card's colour
    tf = ImageFont.truetype(oswald, 46); tf.set_variation_by_axes([600])
    tag = html.unescape(c.get("tag", "")).upper()
    for ln in wrap(d, [(w, None) for w in tag.split()], tf, W - 2 * PAD, acc):
        d.text((PAD, y), " ".join(w for w, _ in ln), font=tf, fill=acc)
        y += 60
    y += 30

    # photo for cards that have one
    if c.get("img"):
        p = os.path.join(ROOT, c["img"].lstrip("/"))
        try:
            ph = Image.open(p).convert("RGB")
            s = min(ph.size); ph = ph.crop(((ph.width - s) // 2, (ph.height - s) // 2, (ph.width + s) // 2, (ph.height + s) // 2)).resize((220, 220))
            m = Image.new("L", (220, 220), 0); ImageDraw.Draw(m).ellipse([0, 0, 219, 219], fill=255)
            im.paste(ph, (PAD, y), m); d.ellipse([PAD - 3, y - 3, PAD + 222, y + 222], outline=acc, width=6)
            y += 260
        except OSError:
            pass

    width = W - 2 * PAD
    hf, hl, hs = fit(d, runs(c.get("head", "")), archivo, [96, 88, 80, 72, 66, 60], width, WHITE, 4)
    y = draw_lines(d, hl, hf, PAD, y, int(hs * 1.18)) + 26

    if c.get("icons"):
        pf = ImageFont.truetype(oswald, 46); pf.set_variation_by_axes([500])
        names = [PLATFORMS.get(n, n.title()) for n in c["icons"]]
        pl = wrap(d, [(n + ("  ·" if i < len(names) - 1 else ""), None) for i, n in enumerate(names)], pf, width, acc)
        y = draw_lines(d, pl, pf, PAD, y, 60) + 18

    bf, bl, bs = fit(d, runs(c.get("body", "")), oswald, [54, 50, 46, 44], width, GREY, 5, 400)
    y = draw_lines(d, bl, bf, PAD, y, int(bs * 1.3))

    # bottom row: call to action on the left, QR code on the right
    q = 300
    qr = qrcode.QRCode(error_correction=qrcode.constants.ERROR_CORRECT_M, border=2, box_size=10)
    qr.add_data(c.get("url", "https://prologicstrategies.com/")); qr.make(fit=True)
    qi = qr.make_image(fill_color="black", back_color="white").convert("RGB").resize((q, q), Image.NEAREST)
    qx, qy = W - PAD - q, H - PAD - q
    d.rounded_rectangle([qx - 10, qy - 10, qx + q + 10, qy + q + 10], radius=18, fill=WHITE)
    im.paste(qi, (qx, qy))
    cf = ImageFont.truetype(oswald, 52); cf.set_variation_by_axes([600])
    cw = qx - PAD - 40
    cta = [(w, None) for w in html.unescape(c.get("cta", "")).split(" ") if w]
    aw = 40  # room for the drawn arrow
    cl = wrap(d, cta, cf, cw - aw, YELLOW)
    while len(cl) > 3 and cf.size > 44:
        cf = ImageFont.truetype(oswald, cf.size - 4); cf.set_variation_by_axes([600])
        cl = wrap(d, cta, cf, cw - aw, YELLOW)
    lh = int(cf.size * 1.2)
    ty = qy + q - lh * len(cl)
    draw_lines(d, cl, cf, PAD, ty, lh)
    # arrow drawn as a shape (the font has no arrow glyph)
    sp = d.textlength(" ", font=cf)
    ex = PAD + sum(d.textlength(w, font=cf) for w, _ in cl[-1]) + sp * (len(cl[-1]) - 1) + 14
    top, bottom = d.textbbox((PAD, ty + lh * (len(cl) - 1)), "Ag", font=cf)[1::2]
    mid = (top + bottom) / 2
    d.polygon([(ex, mid - 13), (ex + 22, mid), (ex, mid + 13)], fill=YELLOW)
    sf = ImageFont.truetype(oswald, 44); sf.set_variation_by_axes([400])
    d.text((PAD, qy - 6), "Scan or tap", font=sf, fill=GREY)
    return im


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--out", required=True)
    ap.add_argument("--fonts", required=True)
    a = ap.parse_args()
    os.makedirs(a.out, exist_ok=True)
    cards = [c for c in load_cards() if c.get("where", "both") != "site"]
    names = []
    for i, c in enumerate(cards, 1):
        slug = re.sub(r"[^a-z0-9]+", "-", html.unescape(c.get("tag", "card")).lower()).strip("-")[:40]
        name = f"{i:02d}-{slug}.png"
        card_image(c, a.fonts, i - 1).save(os.path.join(a.out, name), optimize=True)
        names.append(name)
    print("\n".join(names))


if __name__ == "__main__":
    main()

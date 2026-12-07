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
    """Evaluate stream-cards.js with node and return the list."""
    js = os.path.join(ROOT, "assets", "stream-cards.js")
    out = subprocess.check_output(["node", "-e",
        "global.window={};require(process.argv[1]);process.stdout.write(JSON.stringify(window.PROLOGIC_CARDS))", js])
    return json.loads(out)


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


def card_image(c, fonts):
    archivo = os.path.join(fonts, "ArchivoBlack-Regular.ttf")
    oswald = os.path.join(fonts, "Oswald-VF.ttf")
    im = Image.new("RGB", (W, H), BLACK)
    d = ImageDraw.Draw(im)
    d.rounded_rectangle([10, 10, W - 11, H - 11], radius=40, outline=GREEN, width=10)

    y = PAD + 20
    # tag pill (kept left, so the top-right corner stays clear for the watermark)
    tf = ImageFont.truetype(oswald, 44); tf.set_variation_by_axes([600])
    tag = html.unescape(c.get("tag", "")).upper()
    tw = min(d.textlength(tag, font=tf), W - 2 * PAD - 220)
    while d.textlength(tag, font=tf) > W - 2 * PAD - 220 and tf.size > 44:
        tf = ImageFont.truetype(oswald, tf.size - 2); tf.set_variation_by_axes([600])
    if d.textlength(tag, font=tf) > W - 2 * PAD - 220:
        lines = wrap(d, [(w, None) for w in tag.split()], tf, W - 2 * PAD - 220, BLACK)
    else:
        lines = [[(w, BLACK) for w in tag.split()]]
    for ln in lines:
        txt = " ".join(w for w, _ in ln); tw = d.textlength(txt, font=tf)
        d.rounded_rectangle([PAD, y, PAD + tw + 36, y + 66], radius=12, fill=GREEN)
        d.text((PAD + 18, y + 4), txt, font=tf, fill=BLACK)
        y += 78
    y += 34

    # photo for cards that have one
    if c.get("img"):
        p = os.path.join(ROOT, c["img"].lstrip("/"))
        try:
            ph = Image.open(p).convert("RGB")
            s = min(ph.size); ph = ph.crop(((ph.width - s) // 2, (ph.height - s) // 2, (ph.width + s) // 2, (ph.height + s) // 2)).resize((220, 220))
            m = Image.new("L", (220, 220), 0); ImageDraw.Draw(m).ellipse([0, 0, 219, 219], fill=255)
            im.paste(ph, (PAD, y), m); d.ellipse([PAD - 3, y - 3, PAD + 222, y + 222], outline=GREEN, width=6)
            y += 260
        except OSError:
            pass

    width = W - 2 * PAD
    hf, hl, hs = fit(d, runs(c.get("head", "")), archivo, [96, 88, 80, 72, 66, 60], width, WHITE, 4)
    y = draw_lines(d, hl, hf, PAD, y, int(hs * 1.18)) + 26

    if c.get("icons"):
        pf = ImageFont.truetype(oswald, 46); pf.set_variation_by_axes([500])
        names = [PLATFORMS.get(n, n.title()) for n in c["icons"]]
        pl = wrap(d, [(n + ("  ·" if i < len(names) - 1 else ""), None) for i, n in enumerate(names)], pf, width, GREEN)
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
        card_image(c, a.fonts).save(os.path.join(a.out, name), optimize=True)
        names.append(name)
    print("\n".join(names))


if __name__ == "__main__":
    main()

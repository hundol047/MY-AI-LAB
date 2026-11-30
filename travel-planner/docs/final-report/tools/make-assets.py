"""발표 자료용 그림: 어두운 배경(노을빛 해 + 강원 산 능선), 폰 틀에 넣은 화면, 둥근 카드 화면"""
import glob, os, sys
from PIL import Image, ImageDraw, ImageFilter

SHOTS = sys.argv[1]; OUT = sys.argv[2]; os.makedirs(OUT, exist_ok=True)
NAVY = (15, 27, 61); INDIGO = (52, 71, 154); CORAL = (242, 120, 75); AMBER = (246, 183, 60)

def gradient(w, h, top, bottom):
    im = Image.new("RGB", (w, h), top); px = im.load()
    for y in range(h):
        t = y / (h - 1); c = tuple(int(top[i] + (bottom[i] - top[i]) * t) for i in range(3))
        for x in range(w): px[x, y] = c
    return im

def ridges(d, w, h, base, layers):
    import math, random
    random.seed(7)
    for k, (col, amp, off) in enumerate(layers):
        pts = [(0, h)]
        for i in range(0, 41):
            x = w * i / 40
            y = base + off + amp * (0.55 * math.sin(i * 0.55 + k * 1.7) + 0.45 * math.sin(i * 1.3 + k)) + random.uniform(-amp * 0.12, amp * 0.12)
            pts.append((x, y))
        pts.append((w, h)); d.polygon(pts, fill=col)

def dark_bg(name, sun_x, sun_y, sun_r, base):
    w, h = 2667, 1500  # 13.33x7.5 in @200dpi
    im = gradient(w, h, (11, 19, 46), (36, 52, 118)).convert("RGBA")
    glow = Image.new("RGBA", (w, h), (0, 0, 0, 0)); g = ImageDraw.Draw(glow)
    g.ellipse([sun_x - sun_r * 3, sun_y - sun_r * 3, sun_x + sun_r * 3, sun_y + sun_r * 3], fill=CORAL + (70,))
    glow = glow.filter(ImageFilter.GaussianBlur(sun_r * 1.2)); im = Image.alpha_composite(im, glow)
    d = ImageDraw.Draw(im)
    d.ellipse([sun_x - sun_r, sun_y - sun_r, sun_x + sun_r, sun_y + sun_r], fill=CORAL + (255,))
    ridges(d, w, h, base, [((58, 79, 168, 255), 70, 0), ((40, 57, 130, 255), 60, 70), ((24, 36, 86, 255), 50, 150)])
    im.convert("RGB").save(os.path.join(OUT, name), quality=92)

dark_bg("bg-cover.jpg", 1980, 820, 150, 1050)
dark_bg("bg-section.jpg", 2250, 980, 95, 1200)
dark_bg("bg-close.jpg", 2200, 1010, 110, 1130)

def phone(src, name, scale=0.5):
    im = Image.open(src).convert("RGB")
    sw, sh = im.size; sw, sh = int(sw * scale), int(sh * scale); im = im.resize((sw, sh), Image.LANCZOS)
    bez = int(sw * 0.045); r_out = int(sw * 0.13); r_in = r_out - bez; pad = int(sw * 0.12)
    W, H = sw + 2 * bez + 2 * pad, sh + 2 * bez + 2 * pad
    canvas = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    sh_l = Image.new("RGBA", (W, H), (0, 0, 0, 0)); ImageDraw.Draw(sh_l).rounded_rectangle([pad, pad + int(pad * 0.35), W - pad, H - pad + int(pad * 0.35)], radius=r_out, fill=(10, 16, 40, 120))
    canvas = Image.alpha_composite(canvas, sh_l.filter(ImageFilter.GaussianBlur(pad * 0.45)))
    d = ImageDraw.Draw(canvas)
    d.rounded_rectangle([pad, pad, W - pad, H - pad], radius=r_out, fill=(22, 24, 32, 255))
    d.rounded_rectangle([pad + 3, pad + 3, W - pad - 3, H - pad - 3], radius=r_out - 3, outline=(70, 74, 90, 255), width=2)
    mask = Image.new("L", (sw, sh), 0); ImageDraw.Draw(mask).rounded_rectangle([0, 0, sw, sh], radius=r_in, fill=255)
    canvas.paste(im, (pad + bez, pad + bez), mask)
    canvas.save(os.path.join(OUT, name))
    return canvas.size

def card(src, name, scale=0.5):
    im = Image.open(src).convert("RGB"); sw, sh = im.size; sw, sh = int(sw * scale), int(sh * scale); im = im.resize((sw, sh), Image.LANCZOS)
    r = 28; pad = 40; W, H = sw + 2 * pad, sh + 2 * pad
    canvas = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    s = Image.new("RGBA", (W, H), (0, 0, 0, 0)); ImageDraw.Draw(s).rounded_rectangle([pad, pad + 10, W - pad, H - pad + 10], radius=r, fill=(20, 30, 70, 70))
    canvas = Image.alpha_composite(canvas, s.filter(ImageFilter.GaussianBlur(18)))
    m = Image.new("L", (sw, sh), 0); ImageDraw.Draw(m).rounded_rectangle([0, 0, sw, sh], radius=r, fill=255)
    canvas.paste(im, (pad, pad), m); canvas.save(os.path.join(OUT, name)); return canvas.size

sizes = {}
for f in sorted(glob.glob(os.path.join(SHOTS, "*.jpg"))) + sorted(glob.glob(os.path.join(SHOTS, "..", "extra", "*.png"))):
    base = os.path.splitext(os.path.basename(f))[0]
    w, h = Image.open(f).size
    if abs(w / h - 780 / 1688) < 0.02: sizes["p-" + base] = phone(f, f"p-{base}.png")
    else: sizes["c-" + base] = card(f, f"c-{base}.png")
import json; json.dump(sizes, open(os.path.join(OUT, "sizes.json"), "w"), indent=0)
print(len(sizes), "mockups")

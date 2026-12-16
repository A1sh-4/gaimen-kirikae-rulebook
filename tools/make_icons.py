"""Draw the home-screen icons: the licence-card logo on the site's blue.

Run from anywhere (needs Pillow: pip install pillow):

    python tools/make_icons.py

Writes icon-180.png (iPhone), icon-192.png and icon-512.png (Android and desktop) and icon-maskable-512.png
(extra padding, for Android's shaped icons) in the repo root. manifest.webmanifest and every page link to them.
"""
import pathlib
from PIL import Image, ImageDraw

ROOT = pathlib.Path(__file__).resolve().parent.parent

def icon(size, pad=0.16):
    S = size * 4
    im = Image.new("RGB", (S, S), "#17418a"); d = ImageDraw.Draw(im)
    w = S * (1 - 2 * pad); h = w * 30 / 45; x0 = (S - w) / 2; y0 = (S - h) / 2; k = w / 45
    P = lambda x, y: (x0 + x * k, y0 + y * k)
    d.rounded_rectangle([P(0, 0), P(45, 30)], radius=5 * k, fill="#ffffff")
    d.rounded_rectangle([P(0, 0), P(45, 10)], radius=5 * k, fill="#efbe2a"); d.rectangle([P(0, 5), P(45, 8)], fill="#efbe2a"); d.rectangle([P(0, 8), P(45, 11)], fill="#ffffff")
    d.ellipse([P(36.7, 1.7), P(41.3, 6.3)], fill="#d22d34")
    d.rounded_rectangle([P(4, 11), P(16, 26)], radius=2 * k, fill="#dbe4f4")
    d.ellipse([P(7, 13.2), P(13, 19.2)], fill="#17418a"); d.pieslice([P(5.2, 20.6), P(14.8, 31)], 180, 360, fill="#17418a")
    d.rectangle([P(4, 25.6), P(16, 27)], fill="#ffffff")
    for y, x2, c in [(12, 40, "#9fb3d6"), (17.4, 35, "#9fb3d6")]:
        d.rounded_rectangle([P(20, y), P(x2, y + 2.8)], radius=1.4 * k, fill=c)
    d.rounded_rectangle([P(20, 23), P(41, 26.4)], radius=1.7 * k, fill="#2fa36b")
    return im.resize((size, size), Image.LANCZOS)
for n in (180, 192, 512):
    icon(n).save(ROOT / f"icon-{n}.png", optimize=True)
icon(512, pad=0.24).save(ROOT / "icon-maskable-512.png", optimize=True)
print("icons written")

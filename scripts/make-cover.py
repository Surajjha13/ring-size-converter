"""Draws the dataset cover: US 4 to 12 ring openings to the same scale, from data/ring-sizes.csv."""
import csv
from PIL import Image, ImageDraw, ImageFont
W, H, S = 1120, 560, 2
im = Image.new("RGB", (W * S, H * S), "#0f1c3a"); d = ImageDraw.Draw(im)
def font(name, size): return ImageFont.truetype(f"C:/Windows/Fonts/{name}", size * S)
rows = [r for r in csv.DictReader(open("data/ring-sizes.csv")) if r["us"] in ("4", "6", "8", "10", "12")]
d.text((60 * S, 48 * S), "Ring sizes, drawn to one scale", font=font("georgiab.ttf", 46), fill="#ffffff")
px, band, base = 8.0, 10, 385
x = 60
gap = (W - 120 - sum(float(r["diameter_mm"]) * px + 2 * band for r in rows)) / (len(rows) - 1)
for r in rows:
    dia = float(r["diameter_mm"]) * px; out = dia + 2 * band
    d.ellipse([x * S, (base - out) * S, (x + out) * S, base * S], fill="#c9a24f")
    d.ellipse([(x + band) * S, (base - out + band) * S, (x + out - band) * S, (base - band) * S], fill="#0f1c3a")
    cx = (x + out / 2) * S
    d.text((cx, (base - out / 2) * S), f"{float(r['diameter_mm']):.1f} mm", font=font("segoeui.ttf", 24), fill="#ffffff", anchor="mm")
    d.text((cx, 425 * S), f"US {r['us']}", font=font("segoeuib.ttf", 30), fill="#ffffff", anchor="mm")
    d.text((cx, 465 * S), f"UK {r['uk']}  EU {r['eu']}", font=font("segoeui.ttf", 23), fill="#e6cf95", anchor="mm")
    x += out + gap
im.resize((W, H), Image.LANCZOS).save("publish/cover.png")

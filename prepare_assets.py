#!/usr/bin/env python3
"""생성 아트를 웹용 webp로 정리합니다."""
import os
from PIL import Image
ROOT = os.path.dirname(os.path.abspath(__file__))
RAW = os.path.join(ROOT, "assets_raw")
OUT = os.path.join(ROOT, "assets")
os.makedirs(OUT, exist_ok=True)

def save(src, dst, w, h=None, q=82):
    im = Image.open(os.path.join(RAW, src)).convert("RGB")
    if h is None:
        h = round(im.height * w / im.width)
    im = im.resize((w, h), Image.LANCZOS)
    im.save(os.path.join(OUT, dst), "WEBP", quality=q, method=6)
    print(dst, im.size, os.path.getsize(os.path.join(OUT, dst)) // 1024, "KB")

save("title_art.png", "title.webp", 1280)
for i in range(1, 6):
    save("bg_stage%d.png" % i, "bg_stage%d.webp" % i, 1280)
for i in range(1, 6):
    save("boss%d.png" % i, "boss%d.webp" % i, 440, 440, 84)

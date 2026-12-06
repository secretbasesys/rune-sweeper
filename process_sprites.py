#!/usr/bin/env python3
"""생성 몬스터/아이템 스프라이트에서 마젠타 배경을 지우고 32×32로 정리합니다."""
import os, numpy as np
from PIL import Image

ROOT = os.path.dirname(os.path.abspath(__file__))
RAW = os.path.join(ROOT, "assets_raw")
OUT = os.path.join(ROOT, "assets")

names = ["mon_mole", "mon_beetle", "mon_slime", "mon_bat", "mon_tortoise", "mon_shaman",
         "mon_mimic", "mon_twin", "mon_scorpion", "mon_lizard", "mon_golem", "mon_wisp",
         "mon_falcon", "mon_scarab", "mon_boss", "it_chest", "it_spring", "it_orb",
         "it_brick", "it_mine", "it_guardian", "it_portal", "it_flag"]

def process(name, size=32):
    im = Image.open(os.path.join(RAW, name + ".png")).convert("RGB")
    a = np.asarray(im).astype(np.float32)
    r, g, b = a[:, :, 0], a[:, :, 1], a[:, :, 2]
    # 마젠타 정도: r,b 높고 g 낮음
    mag = np.minimum(r, b) - g
    mask = (mag > 40) & (r > 120) & (b > 120)
    alpha = np.where(mask, 0, 255).astype(np.uint8)
    # 가장자리 despill: 마젠타 기운이 남은 픽셀의 자홍기 제거
    edge = (~mask) & (mag > 8)
    yy, xx = np.where(edge)
    for y, x in zip(yy, xx):
        px = a[y, x]
        m = min(px[0], px[2])
        px[0] = min(px[0], m * 0.7 + px[1] * 0.3)
        px[2] = min(px[2], m * 0.7 + px[1] * 0.3)
        a[y, x] = px
    img = Image.fromarray(np.clip(a, 0, 255).astype(np.uint8)).convert("RGBA")
    img.putalpha(Image.fromarray(alpha))
    bbox = img.getbbox()
    if bbox:
        img = img.crop(bbox)
    s = max(img.size)
    sq = Image.new("RGBA", (s, s), (0, 0, 0, 0))
    sq.paste(img, ((s - img.width) // 2, (s - img.height) // 2))
    m = int(s * 0.04)
    inner = sq.crop((m, m, s - m, s - m)).resize((size, size), Image.LANCZOS)
    arr = np.asarray(inner).copy()
    arr[:, :, 3] = np.where(arr[:, :, 3] > 96, 255, 0)
    out = Image.fromarray(arr)
    out.save(os.path.join(OUT, name + ".webp"), "WEBP", lossless=True)
    return out

# contact sheet: 8 columns at 96px on board-like bg
cols = 8
cell = 96
rows = (len(names) + cols - 1) // cols
sheet = Image.new("RGB", (cols * cell, rows * (cell + 22)), (243, 227, 189))
from PIL import ImageDraw
d = ImageDraw.Draw(sheet)
for i, n in enumerate(names):
    im = process(n)
    x = (i % cols) * cell + 8
    y = (i // cols) * (cell + 22) + 6
    bg = Image.new("RGBA", (80, 80), (211, 162, 98, 255))
    bg.alpha_composite(im.resize((80, 80), Image.NEAREST))
    sheet.paste(bg.convert("RGB"), (x, y))
    d.text((x, y + 82), n, fill=(70, 45, 20))
sheet.save(os.path.join(ROOT, "shots", "sprite_sheet2.png"))
print("done", len(names))

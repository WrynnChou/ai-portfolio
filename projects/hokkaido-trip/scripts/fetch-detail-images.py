#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
下载时间轴详情图（Wikimedia Commons 1280px 版）→ 裁 16:9 → 800×450 WebP（≤80KB）
用法：python scripts/fetch-detail-images.py
输出：public/images/details/*.webp
下载失败的卡片应在 src/data/details.ts 中降级为纯文字（去掉 image 字段）
"""
import io
import os
import urllib.request

from PIL import Image

HERE = os.path.dirname(os.path.abspath(__file__))
OUT_DIR = os.path.normpath(os.path.join(HERE, '..', 'public', 'images', 'details'))
UA = {'User-Agent': 'HokkaidoTripItinerary/1.0 (personal travel site; authors credited on page)'}

# (输出文件名, 1280px thumburl, 垂直焦点 0=顶 0.5=居中)
IMAGES = [
    ('odori', 'https://thumb.wikimedia.org/wikipedia/commons/thumb/0/0d/Hokkaido_Sapporo_Odori_Park.jpg/1280px-Hokkaido_Sapporo_Odori_Park.jpg', 0.5),
    ('jingu', 'https://thumb.wikimedia.org/wikipedia/commons/thumb/8/81/Hokkaido_Jingu_Torii_in_the_snow.jpg/1280px-Hokkaido_Jingu_Torii_in_the_snow.jpg', 0.5),
    ('zoo', 'https://thumb.wikimedia.org/wikipedia/commons/thumb/e/e2/Redpandas4430.JPG/1280px-Redpandas4430.JPG', 0.5),
    ('canal', 'https://thumb.wikimedia.org/wikipedia/commons/thumb/6/68/%E5%B0%8F%E6%A8%BD%E9%9B%AA%E3%81%82%E3%81%8B%E3%82%8A%E3%81%AE%E8%B7%AF2013%EF%BC%88Otaru_Snow_Light_Path_2013%EF%BC%89_-_panoramio_%281%29.jpg/1280px-%E5%B0%8F%E6%A8%BD%E9%9B%AA%E3%81%82%E3%81%8B%E3%82%8A%E3%81%AE%E8%B7%AF2013%EF%BC%88Otaru_Snow_Light_Path_2013%EF%BC%89_-_panoramio_%281%29.jpg', 0.5),
    # 竖构图（1692×2257），焦点偏上保住蒸汽钟主体
    ('sakaimachi', 'https://thumb.wikimedia.org/wikipedia/commons/thumb/6/61/The_Otaru_Steam_Clock_%E6%99%82%E8%A8%88_steaming_on_the_Marchen_intersection_in_Otaru_Hokkaido_Japan_%283884434944%29.jpg/1280px-The_Otaru_Steam_Clock_%E6%99%82%E8%A8%88_steaming_on_the_Marchen_intersection_in_Otaru_Hokkaido_Japan_%283884434944%29.jpg', 0.35),
    ('tenguyama', 'https://thumb.wikimedia.org/wikipedia/commons/thumb/5/59/Tenguyama%2C_Otaru%2C_Hokkaido_Prefecture_047-0012%2C_Japan_-_panoramio.jpg/1280px-Tenguyama%2C_Otaru%2C_Hokkaido_Prefecture_047-0012%2C_Japan_-_panoramio.jpg', 0.5),
    ('jigokudani', 'https://thumb.wikimedia.org/wikipedia/commons/thumb/6/66/Jigokudani_%28Hell_Valley%29%2C_Noboribetsu_Onsen%2C_Hokkaido%2C_April_2023_08.jpg/1280px-Jigokudani_%28Hell_Valley%29%2C_Noboribetsu_Onsen%2C_Hokkaido%2C_April_2023_08.jpg', 0.5),
    ('airport', 'https://thumb.wikimedia.org/wikipedia/commons/thumb/1/17/New_CHITOSE_Airport_terminal.jpg/1280px-New_CHITOSE_Airport_terminal.jpg', 0.5),
]


def crop_to_16_9(img: Image.Image, focus: float = 0.5) -> Image.Image:
    """中心裁切到 16:9；竖图按 focus 决定保留的纵向位置"""
    w, h = img.size
    target = 16 / 9
    if w / h > target:  # 太宽 → 裁左右
        nw = int(h * target)
        x0 = (w - nw) // 2
        return img.crop((x0, 0, x0 + nw, h))
    nh = int(w / target)  # 太高 → 按焦点裁上下
    y0 = int((h - nh) * focus)
    return img.crop((0, y0, w, y0 + nh))


def main() -> None:
    os.makedirs(OUT_DIR, exist_ok=True)
    for name, url, focus in IMAGES:
        out = os.path.join(OUT_DIR, f'{name}.webp')
        try:
            req = urllib.request.Request(url, headers=UA)
            raw = urllib.request.urlopen(req, timeout=60).read()
            img = Image.open(io.BytesIO(raw)).convert('RGB')
            img = crop_to_16_9(img, focus).resize((800, 450), Image.LANCZOS)
            quality = 78
            while True:
                img.save(out, 'WEBP', quality=quality, method=6)
                size = os.path.getsize(out)
                if size <= 80 * 1024 or quality <= 55:
                    break
                quality -= 5
            print(f'{name}.webp  {size / 1024:.1f} KB  q={quality}')
        except Exception as e:
            print(f'{name}.webp  FAILED: {e}')
            if os.path.exists(out):
                os.remove(out)


if __name__ == '__main__':
    main()

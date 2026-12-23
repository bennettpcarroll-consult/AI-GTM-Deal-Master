#!/usr/bin/env python3
"""Finds each figure's head, so a change of gesture can carry the head from one pose to the next (src/lib/figures.ts).

    python3 scripts/figure-heads.py <work dir>      (needs pillow and numpy; about a minute for the whole cast)

Every gesture is matched to its person's plain listening base by position, size and tilt. Writes <work dir>/heads.json:
gesture file name -> [head x, head y, size against the base, tilt in degrees, match 0..1], x and y in a 600x800 frame,
and base file name -> [head x, head y, 1, 0, 1]. `scripts/build-figures.mjs` reads it.
"""
import json
import math
import sys
from concurrent.futures import ProcessPoolExecutor
from pathlib import Path

import numpy as np
from PIL import Image

W, H = 300, 400
TURNED = 0.88


def load(path):
    image = Image.open(path).convert('RGBA').resize((W, H))
    ground = Image.new('RGBA', image.size, (150, 190, 170, 255))
    ground.alpha_composite(image)
    solid = np.asarray(image)[..., 3] > 128
    top = int(np.argmax(solid.sum(1) >= 3))
    across = np.where(solid[top + 13])[0]
    return ground.convert('L'), top, int(across[0]), int(across[-1])


def match(pair):
    base, pose = pair
    grey, top, left, right = load(base)
    width = right - left
    cx, half, tall = (left + right) / 2, int(width * 0.62), int(width * 1.35)
    cy = top + tall / 2
    if base == pose:
        return [cx * 2, cy * 2, 1, 0, 1]
    face = np.asarray(grey, float)[top : top + tall, int(cx - half) : int(cx + half)]
    face = face - face.mean()
    norm = math.sqrt((face * face).sum())
    grey, own_top, own_left, own_right = load(pose)
    h, w = face.shape

    def score(size, tilt, dx, dy):
        c, s = math.cos(math.radians(tilt)) * size, math.sin(math.radians(tilt)) * size
        x, y = cx + dx, cy + dy
        area = grey.transform((w, h), Image.AFFINE, (c, -s, x - c * w / 2 + s * h / 2, s, c, y - s * w / 2 - c * h / 2), Image.BILINEAR)
        area = np.asarray(area, float)
        area = area - area.mean()
        return float((area * face).sum() / (norm * math.sqrt((area * area).sum()) + 1e-6))

    gx, gy = (own_left + own_right) / 2 - cx, own_top - top
    best = max(
        (score(size, tilt, gx + x, gy + y), size, tilt, gx + x, gy + y)
        for size in (0.75, 0.85, 0.95, 1.05, 1.15, 1.25)
        for tilt in (-12, -6, 0, 6, 12)
        for x in (-12, -6, 0, 6, 12)
        for y in (-6, 0, 6)
    )
    step = [0.05, 3, 3, 3]
    for _ in range(7):
        moved = True
        while moved:
            moved = False
            for axis in range(4):
                for way in (-1, 1):
                    trial = list(best[1:])
                    trial[axis] += way * step[axis]
                    value = score(*trial)
                    if value > best[0] + 1e-6:
                        best, moved = (value, *trial), True
        step = [value / 2 for value in step]
    value, size, tilt, dx, dy = best
    if value < TURNED:
        # A turned head shares no face to match, so it is placed by its hair; the painter keeps the size of a turned head.
        wide = (own_right - own_left) / width
        closer = abs(wide - 1) > 0.18 or (abs(wide - 1) > 0.1 and abs(gy) > 20)
        size, tilt = (wide if closer else 1), 0
        dx, dy = gx, gy + tall / 2 * (size - 1)
    return [round((cx + dx) * 2, 1), round((cy + dy) * 2, 1), round(size, 3), round(tilt, 1), round(value, 2)]


if __name__ == '__main__':
    work = Path(sys.argv[1])
    plan = json.loads((work / 'assign.json').read_text())
    names = [f'{key}-{pose}@{gesture}' for key, poses in plan['poses'].items() for pose, gesture in poses.items()]
    names += [f'{person}-{angle}-leaving@{gesture}' for person, gesture in plan['exit'].items() for angle in ('front', 'side')]
    names += [f'{key}-listening' for key in plan['poses']]
    names = [name for name in names if (work / f'{name}.webp').exists()]
    pairs = [(work / f"{'-'.join(name.split('-')[:2])}-listening.webp", work / f'{name}.webp') for name in names]
    with ProcessPoolExecutor() as pool:
        found = dict(zip(names, pool.map(match, pairs, chunksize=4)))
    (work / 'heads.json').write_text(json.dumps(found, separators=(',', ':')))
    print(f'{len(found)} heads found; weakest match {min(value[4] for value in found.values())}')

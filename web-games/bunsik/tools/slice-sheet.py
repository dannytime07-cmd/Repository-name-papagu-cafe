"""Finds where each drawing sits on a sprite sheet.

Scans the alpha channel and reports a [x, y, width, height] box per drawing,
trimmed to the art, so the frame table in src/data/sprites.js follows the
sheet instead of an assumed grid.

    python tools/slice-sheet.py assets/sheet-food-2.webp 4

The second argument is how many drawings are in each row. Pass it when two
drawings touch each other: without it they come back as one wide box, and
with it the widest box is split at its thinnest column.
"""
import json, sys
from PIL import Image

TH = 24

def runs(flags, min_gap):
    out, start, gap = [], None, 0
    for i, f in enumerate(flags):
        if f:
            if start is None: start = i
            gap = 0
        else:
            if start is not None:
                gap += 1
                if gap >= min_gap:
                    out.append((start, i - gap + 1)); start = None
    if start is not None: out.append((start, len(flags)))
    return out

def slice_sheet(path, min_gap=6, per_row=None):
    im = Image.open(path).convert('RGBA')
    W, H = im.size
    a = im.getchannel('A').load()
    rows = runs([any(a[x, y] > TH for x in range(0, W, 2)) for y in range(H)], min_gap)
    frames = []
    for (y0, y1) in rows:
        cols = runs([any(a[x, y] > TH for y in range(y0, y1, 2)) for x in range(W)], min_gap)
        # Two drawings that touch come back as one wide run. Split it at its
        # thinnest column rather than guessing a grid.
        if per_row:
            while len(cols) < per_row:
                widest = max(range(len(cols)), key=lambda i: cols[i][1] - cols[i][0])
                x0, x1 = cols[widest]
                mid = (x0 + x1) // 2
                span = (x1 - x0) // 4
                density = [
                    (sum(1 for y in range(y0, y1) if a[x, y] > TH), x)
                    for x in range(mid - span, mid + span)
                ]
                cut = min(density)[1]
                cols[widest:widest + 1] = [(x0, cut), (cut, x1)]
        for (x0, x1) in cols:
            ty0, ty1 = y1, y0
            for y in range(y0, y1):
                if any(a[x, y] > TH for x in range(x0, x1)):
                    ty0 = min(ty0, y); ty1 = max(ty1, y + 1)
            frames.append([x0, ty0, x1 - x0, ty1 - ty0])
    return (W, H), frames

if __name__ == '__main__':
    per_row = int(sys.argv[2]) if len(sys.argv) > 2 else None
    size, frames = slice_sheet(sys.argv[1], per_row=per_row)
    print(json.dumps({"size": size, "count": len(frames), "frames": frames}))

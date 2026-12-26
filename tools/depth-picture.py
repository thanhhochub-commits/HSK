"""Depth maps for the login painting (hsk-canh-dong-v1.js): white is near, black is far.
Ink painting rule: what stands lower and is inked darker is nearer; white mist and the sun lie far back.
Run: python3 tools/depth-picture.py"""
import numpy as np
from PIL import Image
from scipy.ndimage import gaussian_filter as soft, grey_closing, median_filter

def depth(src, out, size, sun=None):
    im = np.asarray(Image.open(src).convert("RGB").resize(size, Image.LANCZOS)).astype(np.float32) / 255
    h, w = im.shape[:2]
    lum, sat = im.mean(2), im.max(2) - im.min(2)
    ink = np.clip((1 - lum) * 1.5, 0, 1)
    ink = grey_closing(ink, size=(int(h * .05), int(h * .05)))          # a tree or a rock is one body, not single strokes
    body = np.clip(soft(ink, h * .012), 0, 1)
    y = np.linspace(0, 1, h, dtype=np.float32)[:, None]
    low = np.clip((y - .22) / .74, 0, 1) ** 1.25
    d = low * (.42 + .58 * body) + .10 * body
    red = soft(((im[..., 0] - im[..., 2] > .28) & (y < .42)).astype(np.float32), h * .01)   # the sun hangs behind everything
    d *= 1 - np.clip(red * 1.6, 0, 1)
    d = median_filter(d, size=5)
    d = soft(d, h * .010)
    d = np.clip((d - d.min()) / (np.percentile(d, 99.7) - d.min()), 0, 1)
    Image.fromarray((d * 255).astype(np.uint8)).convert("RGB").save(out, quality=88, method=6)

if __name__ == "__main__":
    depth("hz-son-dong.webp", "hz-son-sau.webp", (575, 289))
    depth("hz-dien-thoai-dong.webp", "hz-dien-thoai-sau.webp", (550, 345))

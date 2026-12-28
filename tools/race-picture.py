"""Cuts the arena painting (hz-san-dau.webp) into the layers of the race: sun, mountains that repeat, nearer rocks.
Run from the repository root after the painting changed: python3 tools/race-picture.py"""
import numpy as np
from PIL import Image, ImageFilter

SKY = np.array([20, 24, 27], float)  # the dark ground of the arena, as in the game card
src = np.asarray(Image.open("hz-san-dau.webp").convert("RGB")).astype(float)
H, W = src.shape[:2]
yy, xx = np.mgrid[0:H, 0:W]
ramp = lambda a, b, v: np.clip((v - a) / (b - a), 0, 1) ** 2 * (3 - 2 * np.clip((v - a) / (b - a), 0, 1))


def save(name, rgb, alpha):
    out = np.dstack([np.clip(rgb, 0, 255), np.clip(alpha, 0, 1) * 255]).round().astype("uint8")
    Image.fromarray(out).save(name, quality=90, alpha_quality=95, method=6)
    print(name, out.shape)


def glow(rgb):  # black paint is transparent
    a = np.clip(rgb.max(2) / 255, 0, 1)
    return rgb / np.maximum(a, 1e-3)[..., None], a


# the sun with its cloud wisps
box = (slice(66, 326), slice(740, 1056))
sun = src[box]
disc = 1 - ramp(112, 116, np.hypot(xx[box] - 898, yy[box] - 195))
c, a = glow(sun)
alpha = np.maximum(disc, a * ramp(0, 20, np.minimum(xx[box] - 740, 1055 - xx[box])))
rgb = np.where(disc[..., None] > 0, sun * disc[..., None] + c * a[..., None] * (1 - disc[..., None]), c * a[..., None])
save("hz-dua-troi.webp", rgb / np.maximum(alpha, 1e-3)[..., None], alpha)

# mountains: opaque below the ridge, so the sun never shines through the rock
rest = src.copy()
rest[box] *= (1 - np.maximum(disc, (yy[box] < 322) * 1.0))[..., None]
rest[150:230, 670:1080] = 0  # the ends of the wisps
lum = np.asarray(Image.fromarray(np.clip(rest.max(2), 0, 255).astype("uint8")).filter(ImageFilter.GaussianBlur(2))).astype(float)
rock = lum > 20
rock[:215] = False
rock[:330, :290] = False
rock[:345, 480:1040] = False
top = np.where(rock.any(0), rock.argmax(0), H).astype(float)
pad = np.pad(top, 9, mode="edge")
top = np.median(np.stack([pad[i:i + W] for i in range(19)]), 0)
solid = ramp(0, 14, yy - top[None] - 3)
c, a = glow(rest)
alpha = np.maximum(solid, a)
flat = rest + SKY * (1 - a)[..., None]
prem = flat * solid[..., None] + rest * (1 - solid)[..., None]
STEP = 1290  # one repeat; the right edge melts into the left edge of the next one
w = ramp(1420, 1590, np.arange(W, dtype=float))
layer = np.dstack([prem, alpha])
tile = layer[:, :STEP].copy()
over = W - STEP
fade = w[STEP:][None, :, None]
tile[:, :over] = layer[:, STEP:] * (1 - fade) + layer[:, :over] * fade
save("hz-dua-nui.webp", tile[..., :3] / np.maximum(tile[..., 3:], 1e-3), tile[..., 3])


# nearer rocks: the right bank of the painting, without the tree
x0, x1, y0 = 1015, 1485, 672
part = src[y0:, x0:x1]
h, n = part.shape[:2]
l = np.asarray(Image.fromarray(part.max(2).astype("uint8")).filter(ImageFilter.GaussianBlur(1.5))).astype(float)
y, x = np.mgrid[0:h, 0:n]
m = l > 120
m[:8] = False
t = np.where(m.any(0), m.argmax(0), h).astype(float)
p = np.pad(t, 20, mode="edge")
t = np.median(np.stack([p[i:i + n] for i in range(41)]), 0)
low = np.interp(np.arange(n), [0, 70, 130, 175, 235, 330, 400, 470], [133, 130, 92, 48, 12, 24, 60, 133])  # the ridge falls to the water on both sides
s = ramp(0, 5, y - np.maximum(t, low)[None])
near, na = np.zeros((h, 1500, 3)), np.zeros((h, 1500))
for at, flip in ((90, False), (820, True)):
    c, a = (part[:, ::-1], s[:, ::-1]) if flip else (part, s)
    near[:, at:at + n], na[:, at:at + n] = c, a
save("hz-dua-bo.webp", near, na)

"""Night versions of the ink paintings: pale ink on black, so that a `screen` blend sets them on dark paper.
Paintings on white: lightness is turned over, the hue stays (the red sun stays red). Pictures with their own transparency
keep it; only the ink turns pale. Run after changing a hz-* picture: python3 tools/night-pictures.py"""
import numpy as np
from PIL import Image
WHITE = "hz-bai hz-but-long hz-dau-trang hz-dien-thoai-dong hz-dinh hz-hocgia hz-nui-mo hz-nui-nho hz-son-dong hz-son-thuy hz-trang hz-tre hz-truc-dong hz-truc hz-vach".split()
CLEAR = "hz-vien-rong hz-vien-the hz-vien-thuoc hz-vien-tron hz-dien-thoai".split()
def turn(x, top):
    light = x.mean(2, keepdims=True)
    return np.clip(np.clip(x + 1 - 2 * light, 0, 1) * top, 0, 1)
def main():
    for name in WHITE:
        x = np.asarray(Image.open(name + ".webp").convert("RGB")).astype("float32") / 255
        Image.fromarray((turn(x, .8) * 255 + .5).astype("uint8")).save("dem/" + name + ".webp", quality=94, method=6)
    for name in CLEAR:
        im = np.asarray(Image.open(name + ".webp").convert("RGBA")).astype("float32") / 255
        rgb = turn(im[..., :3], .82)
        Image.fromarray((np.dstack([rgb, im[..., 3]]) * 255 + .5).astype("uint8"), "RGBA").save("dem/" + name + ".webp", quality=94, method=6)
if __name__ == "__main__":
    main()

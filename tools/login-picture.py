"""Small masks that cut the home painting into three layers on the login page (dang-nhap.html): sky, mountains, foreground.
The painting itself is used as it is, at full quality; the page cuts it once and then only slides the layers over each other.
hz-vao-gan: the foreground; hz-vao-troi: the sky with the sun; hz-vao-sau(-dem): what the foreground hides, for day and night.
Run: python3 tools/login-picture.py   (after changing hz-son-dong.webp or dem/hz-son-dong.webp)"""
import cv2, numpy as np
from PIL import Image

W, H = 2300, 1157
LEFT = [(0,1157),(0,900),(200,860),(290,840),(262,780),(275,660),(380,612),(520,618),(585,690),(645,740),(655,872),(540,888),(440,866),(410,905),(450,960),(520,1012),(630,982),(680,985),(735,1015),(765,1010),(860,1015),(835,1065),(910,1100),(925,1157)]
RIGHT = [(1430,1157),(1450,1100),(1560,1055),(1610,1040),(1575,1000),(1575,950),(1680,890),(1735,875),(1800,940),(1815,960),(1870,960),(1835,920),(1830,890),(1880,870),(1855,830),(1900,782),(1960,772),(2010,785),(1995,770),(1995,740),(2050,692),(2120,710),(2140,790),(2200,730),(2300,620),(2300,1157)]
SKY = [(0,0),(2300,0),(2300,240),(2110,316),(1800,312),(1660,300),(1590,360),(1490,470),(1080,470),(900,480),(740,400),(690,350),(560,335),(460,335),(380,400),(0,400)]

def area(points, soft):
    m = np.zeros((H, W), np.uint8)
    cv2.fillPoly(m, [np.array(points, np.int32)], 255)
    return cv2.GaussianBlur(m, (0, 0), soft).astype(np.float32) / 255

def alpha(a, name, rgb=None):
    small = cv2.resize(a, (W // 4, H // 4), interpolation=cv2.INTER_AREA)
    rgb = np.zeros((H // 4, W // 4, 3), np.uint8) if rgb is None else rgb
    Image.fromarray(np.dstack([rgb, (small * 255 + .5).astype(np.uint8)]), "RGBA").save(name, quality=92, alpha_quality=100, method=6)

near = np.maximum(area(LEFT, 9), area(RIGHT, 9))
# behind the foreground: the surroundings, painted inwards; only where the foreground covers fully
hole = cv2.erode((near > .985).astype(np.uint8), np.ones((7, 7), np.uint8)) * 255
alpha(near, "hz-vao-gan.webp")
alpha(area(SKY, 7), "hz-vao-troi.webp")
for src, name in (("hz-son-dong.webp", "hz-vao-sau.webp"), ("dem/hz-son-dong.webp", "hz-vao-sau-dem.webp")):
    small = cv2.resize(np.asarray(Image.open(src).convert("RGB")), (W // 4, H // 4), interpolation=cv2.INTER_AREA)
    fill = cv2.inpaint(small, cv2.dilate(cv2.resize(hole, (W // 4, H // 4), interpolation=cv2.INTER_NEAREST), np.ones((3, 3), np.uint8)), 5, cv2.INPAINT_TELEA)
    alpha(cv2.GaussianBlur(hole, (0, 0), 3).astype(np.float32) / 255 * (hole > 0), name, cv2.GaussianBlur(fill, (0, 0), 2))

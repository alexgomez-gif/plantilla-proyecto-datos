"""Figura propia: flujo visual sobre una hoja de café SINTÉTICA con roya."""

import json
import sys

import cv2
import matplotlib
import numpy as np

matplotlib.use("Agg")
import matplotlib.pyplot as plt

OUT = sys.argv[1]
rng = np.random.default_rng(7)
H, W = 420, 640

# ---------- 1. Escena sintética ----------
yy, xx = np.mgrid[0:H, 0:W].astype(np.float32)
# fondo: suelo / hojarasca
bg = np.zeros((H, W, 3), np.float32)
bg[...] = (92, 78, 62)  # RGB tierra
bg += rng.normal(0, 14, (H, W, 1))
bg = cv2.GaussianBlur(bg, (0, 0), 3)

# forma de hoja (elipse con puntas)
cx, cy = W / 2, H / 2
ang = np.deg2rad(-10)
X = (xx - cx) * np.cos(ang) + (yy - cy) * np.sin(ang)
Y = -(xx - cx) * np.sin(ang) + (yy - cy) * np.cos(ang)
ur = X / 275.0
vr = Y / 150.0
t = np.clip((ur + 1) / 2, 0, 1)
width = (np.sin(np.pi * t) ** 0.75) * (1 - 0.25 * t) * 0.95
leaf = (np.abs(vr) < width) & (np.abs(ur) < 1)
leaf_f = leaf.astype(np.float32)

img = bg.copy()
green = np.zeros_like(img)
green[...] = (52, 112, 46)
# textura y nervaduras
tex = cv2.GaussianBlur(rng.normal(0, 1, (H, W)).astype(np.float32), (0, 0), 2.5)
green += tex[..., None] * 10
midrib = np.exp(-((vr / 0.016) ** 2))
veins = np.exp(-(((np.sin((ur * 9 - np.abs(vr) * 5) * np.pi)) / 0.12) ** 2)) * (
    np.abs(vr) < width * 0.92
)
green += (midrib * 55 + veins * 14)[..., None] * np.array([0.9, 1.0, 0.6])
img = img * (1 - leaf_f[..., None]) + green * leaf_f[..., None]

# lesiones de roya: halo clorótico + centro naranja
lesions = [
    (-0.45, 0.25, 22),
    (-0.2, -0.35, 15),
    (0.1, 0.3, 28),
    (0.35, -0.15, 18),
    (0.55, 0.12, 12),
    (-0.6, -0.1, 10),
    (0.2, -0.45, 9),
    (-0.05, 0.05, 11),
    (0.7, -0.05, 8),
]
true_lesion = np.zeros((H, W), bool)
for lu, lv, r in lesions:
    px = cx + lu * 275 * np.cos(ang) - lv * 120 * np.sin(ang)
    py = cy + lu * 275 * np.sin(ang) + lv * 120 * np.cos(ang)
    d = np.sqrt((xx - px) ** 2 + ((yy - py) * 1.15) ** 2)
    th = np.arctan2(yy - py, xx - px)
    ph = rng.uniform(0, 6.3, 4)
    irregular = r * (
        1
        + 0.10 * np.sin(th * 2 + ph[0])
        + 0.07 * np.sin(th * 3 + ph[1])
        + 0.05 * np.sin(th * 5 + ph[2])
        + 0.03 * np.sin(th * 7 + ph[3])
    )
    core = (d < irregular) & leaf
    halo = (d < irregular * 1.55) & leaf & ~core
    img[halo] = img[halo] * 0.35 + np.array([190, 180, 60]) * 0.65
    img[core] = np.array([222, 128, 30]) + rng.normal(0, 12, (core.sum(), 3))
    true_lesion |= core

# iluminación desigual + ruido de sensor
shade = 0.72 + 0.45 * (xx / W) - 0.12 * ((yy - H * 0.3) / H) ** 2
img = img * shade[..., None]
img += rng.normal(0, 13, img.shape)
img = np.clip(img, 0, 255).astype(np.uint8)
cv2.imwrite(f"{OUT}/hoja_original.png", cv2.cvtColor(img, cv2.COLOR_RGB2BGR))

# ---------- 2. Preprocesamiento ----------
f = img.astype(np.float32) / 255.0  # normalización 0-1
# corrección de iluminación: dividir canal V por su versión muy suavizada
hsv0 = cv2.cvtColor(img, cv2.COLOR_RGB2HSV).astype(np.float32)
Vb = cv2.GaussianBlur(hsv0[..., 2], (0, 0), 60)
hsv0[..., 2] = np.clip(hsv0[..., 2] / (Vb + 1e-3) * Vb.mean(), 0, 255)
corr = cv2.cvtColor(hsv0.astype(np.uint8), cv2.COLOR_HSV2RGB)
den = cv2.GaussianBlur(corr, (0, 0), 1.6)  # filtro gaussiano

# ---------- 3. Segmentación de la hoja ----------
d = den.astype(np.float32)
exg = 2 * d[..., 1] - d[..., 0] - d[..., 2]  # índice de verdor ExG
lesion_like = d[..., 0] > d[..., 2] + 60  # amarillo/naranja dentro de la hoja
score = np.where(lesion_like, 255, exg)
score8 = cv2.normalize(score, None, 0, 255, cv2.NORM_MINMAX).astype(np.uint8)
_, leaf_mask = cv2.threshold(score8, 0, 255, cv2.THRESH_BINARY + cv2.THRESH_OTSU)
k = cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (9, 9))
leaf_mask = cv2.morphologyEx(leaf_mask, cv2.MORPH_CLOSE, k, iterations=3)
leaf_mask = cv2.morphologyEx(leaf_mask, cv2.MORPH_OPEN, k, iterations=2)
n, lab, stats, _ = cv2.connectedComponentsWithStats(leaf_mask)
big = 1 + np.argmax(stats[1:, cv2.CC_STAT_AREA])
leaf_mask = np.where(lab == big, 255, 0).astype(np.uint8)
# rellenar huecos
cnts, _ = cv2.findContours(leaf_mask, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_NONE)
leaf_mask = cv2.drawContours(np.zeros_like(leaf_mask), cnts, -1, 255, -1)
gray = cv2.cvtColor(den, cv2.COLOR_RGB2GRAY)
edges = cv2.Canny(cv2.GaussianBlur(score8, (0, 0), 1.2), 30, 90)
edges_leaf = cv2.Canny(leaf_mask, 50, 150)

# ---------- 4. Segmentación de lesiones (color HSV) ----------
hsv = cv2.cvtColor(den, cv2.COLOR_RGB2HSV)
lo, hi = np.array([5, 110, 110]), np.array([22, 255, 255])  # tonos naranja
les = cv2.inRange(hsv, lo, hi)
les = cv2.bitwise_and(les, leaf_mask)
k2 = cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (5, 5))
les = cv2.morphologyEx(les, cv2.MORPH_OPEN, k2)
les = cv2.morphologyEx(les, cv2.MORPH_CLOSE, k2, iterations=2)
n_l, lab_l, st_l, cen = cv2.connectedComponentsWithStats(les)
keep = [i for i in range(1, n_l) if st_l[i, cv2.CC_STAT_AREA] >= 40]
les = np.isin(lab_l, keep).astype(np.uint8) * 255

leaf_px = int((leaf_mask > 0).sum())
les_px = int((les > 0).sum())
sev = 100 * les_px / leaf_px
inter = ((les > 0) & true_lesion).sum()
union = ((les > 0) | true_lesion).sum()
iou = inter / union
dice = 2 * inter / ((les > 0).sum() + true_lesion.sum())
leaf_iou = ((leaf_mask > 0) & leaf).sum() / ((leaf_mask > 0) | leaf).sum()


def sev_class(s):
    if s == 0:
        return "Sana"
    if s <= 5:
        return "Muy baja"
    if s <= 10:
        return "Baja"
    if s <= 20:
        return "Alta"
    return "Muy alta"


# ---------- 5. Superposición de salida ----------
ov = img.copy()
col = np.zeros_like(ov)
col[les > 0] = (255, 40, 90)
ov = np.where((les > 0)[..., None], (0.45 * ov + 0.55 * col).astype(np.uint8), ov)
cnt_l, _ = cv2.findContours(les, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_SIMPLE)
cv2.drawContours(ov, cnt_l, -1, (255, 255, 255), 1)
cv2.drawContours(ov, cnts, -1, (120, 230, 255), 2)
for c in cnt_l:
    x, y, w, h = cv2.boundingRect(c)
    cv2.rectangle(ov, (x - 4, y - 4), (x + w + 4, y + h + 4), (255, 214, 0), 2)

# ---------- Figuras ----------
panels = [
    (img, "① Imagen RGB capturada", "ruido + iluminación desigual"),
    (den, "② Normalización + Gaussiano", "iluminación corregida, σ = 1.6"),
    (edges, "③ Bordes (Canny)", "gradientes sobre el índice de verdor"),
    (leaf_mask, "④ Máscara de hoja", "ExG + Otsu + morfología"),
    (les, "⑤ Máscara de lesiones", "umbral HSV + apertura/cierre"),
    (ov, "⑥ Salida superpuesta", f"severidad ≈ {sev:.1f} % · {len(cnt_l)} lesiones"),
]
plt.rcParams["font.family"] = "Inter"
fig, axes = plt.subplots(2, 3, figsize=(12, 5.9), dpi=200)
for ax, (im, t, s) in zip(axes.ravel(), panels, strict=False):
    ax.imshow(im, cmap="gray" if im.ndim == 2 else None)
    ax.set_xticks([])
    ax.set_yticks([])
    for sp in ax.spines.values():
        sp.set_color("#d0d7de")
        sp.set_linewidth(0.8)
    ax.set_title(
        t, loc="left", fontsize=11.5, fontweight="bold", color="#0f2a3d", pad=16
    )
    ax.text(
        0, 1.015, s, transform=ax.transAxes, fontsize=8.8, color="#5b6b77", va="bottom"
    )
plt.subplots_adjust(
    left=0.01, right=0.99, top=0.9, bottom=0.01, wspace=0.05, hspace=0.32
)
fig.savefig(f"{OUT}/pipeline.png", facecolor="white")

# recorte de matriz de píxeles para la sección "imagen como dato"
x0, y0 = 300, 200
for lu, lv, _r in lesions[2:3]:
    x0 = int(cx + lu * 275 * np.cos(ang) - lv * 120 * np.sin(ang)) - 30
    y0 = int(cy + lu * 275 * np.sin(ang) + lv * 120 * np.cos(ang)) - 4
crop = img[y0 : y0 + 6, x0 : x0 + 8]
big_crop = cv2.resize(
    img[y0 - 60 : y0 + 66, x0 - 70 : x0 + 98],
    None,
    fx=3,
    fy=3,
    interpolation=cv2.INTER_NEAREST,
)
cv2.imwrite(f"{OUT}/zoom.png", cv2.cvtColor(big_crop, cv2.COLOR_RGB2BGR))
# small leaf thumbnail for cover
cv2.imwrite(f"{OUT}/overlay.png", cv2.cvtColor(ov, cv2.COLOR_RGB2BGR))

meta = dict(
    severidad=round(sev, 2),
    clase=sev_class(sev),
    n_lesiones=len(cnt_l),
    iou_lesion=round(float(iou), 3),
    dice_lesion=round(float(dice), 3),
    iou_hoja=round(float(leaf_iou), 3),
    leaf_px=leaf_px,
    les_px=les_px,
    true_sev=round(100 * true_lesion.sum() / leaf.sum(), 2),
    crop=crop.tolist(),
    crop_xy=[x0, y0],
    shape=[H, W, 3],
)
with open(f"{OUT}/meta.json", "w") as fh:
    json.dump(meta, fh, indent=1)
print({k: v for k, v in meta.items() if k != "crop"})

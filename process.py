#!/usr/bin/env python3
"""Cut out background + remove Gemini watermark from product shots, keep the hanger."""
import glob, os, sys
from collections import deque
import numpy as np
from PIL import Image, ImageFilter
from rembg import remove, new_session

SRC = os.path.join(os.path.dirname(__file__), "Products")
OUT = os.path.join(os.path.dirname(__file__), "assets", "products")

session = new_session(os.environ.get("REMBG_MODEL", "u2net"))


def hook_mask(orig: Image.Image) -> np.ndarray:
    """Silhouette of the hanger hook in the top strip (rembg drops thin metal)."""
    a = np.array(orig.convert("RGB")).astype(int)
    h, w, _ = a.shape
    top = int(h * 0.13)
    reg = a[:top]
    med = np.median(reg.reshape(-1, 3), axis=0)
    d = np.sqrt(((reg - med) ** 2).sum(2))
    m = d > 45
    m[:, : int(w * 0.34)] = False          # ignore wall vignetting at the sides
    m[:, int(w * 0.66):] = False
    m = np.array(Image.fromarray((m * 255).astype("uint8"))
                 .filter(ImageFilter.MaxFilter(5))
                 .filter(ImageFilter.MinFilter(5))) > 0

    H, W = m.shape
    seen = np.zeros_like(m, bool)
    best = None
    for y in range(H):
        for x in range(W):
            if m[y, x] and not seen[y, x]:
                q = deque([(y, x)]); seen[y, x] = True; comp = []
                while q:
                    cy, cx = q.popleft(); comp.append((cy, cx))
                    for dy in (-1, 0, 1):
                        for dx in (-1, 0, 1):
                            ny, nx = cy + dy, cx + dx
                            if 0 <= ny < H and 0 <= nx < W and m[ny, nx] and not seen[ny, nx]:
                                seen[ny, nx] = True; q.append((ny, nx))
                if best is None or len(comp) > len(best):
                    best = comp
    mask = np.zeros((h, w), bool)
    for y, x in best:
        mask[y, x] = True
    return mask


def restore_hook(orig: Image.Image, cut: Image.Image) -> Image.Image:
    mask = hook_mask(orig)
    alpha = Image.fromarray((mask * 255).astype("uint8")).filter(ImageFilter.GaussianBlur(0.7))
    hook = Image.composite(orig, Image.new("RGBA", orig.size, (0, 0, 0, 0)), alpha)
    out = cut.copy()
    out.alpha_composite(hook)
    return out


def kill_watermark(arr: np.ndarray) -> np.ndarray:
    """Erase the bright low-sat sparkle in the bottom-right corner via diffusion inpaint."""
    h, w, _ = arr.shape
    region = arr[int(h * 0.78):, int(w * 0.70):]
    mn = region.min(axis=2)
    mx = region.max(axis=2)
    mask = (mn > 175) & ((mx - mn) < 40)          # bright + desaturated = watermark
    if not mask.any():
        return arr
    # dilate so the glow around the sparkle goes too
    m = Image.fromarray((mask * 255).astype(np.uint8)).filter(ImageFilter.MaxFilter(15))
    full = np.zeros((h, w), bool)
    full[int(h * 0.78):, int(w * 0.70):] = np.array(m) > 0
    if not full.any():
        return arr

    img = arr.astype(np.float64).copy()
    known = ~full
    # seed masked pixels with the mean of their neighbourhood, then diffuse
    ys, xs = np.nonzero(full)
    img[full] = img[known].reshape(-1, 3).mean(axis=0)
    for _ in range(260):
        blur = img.copy()
        blur[1:-1, 1:-1] = (
            img[:-2, 1:-1] + img[2:, 1:-1] + img[1:-1, :-2] + img[1:-1, 2:]
        ) * 0.25
        img[full] = blur[full]
    out = arr.copy()
    out[full] = np.clip(img[full], 0, 255).astype(np.uint8)
    return out


def process(path: str) -> str:
    name = os.path.basename(path)                       # 1_front.png
    product = os.path.basename(os.path.dirname(path))   # Evil_Prince
    slug = product.replace("_", "-").lower().rstrip("-")
    im = Image.open(path).convert("RGBA")
    a = np.array(im)
    a[:, :, :3] = kill_watermark(a[:, :, :3])
    cut = remove(Image.fromarray(a), session=session,
                 alpha_matting=False, force_crop=False)
    cut = restore_hook(Image.fromarray(a), cut)
    # trim fully transparent border so the garment fills the frame
    bbox = cut.getbbox()
    if bbox:
        cut = cut.crop(bbox)
    dst = os.path.join(OUT, slug, os.path.splitext(os.path.basename(path))[0] + ".png")
    os.makedirs(os.path.dirname(dst), exist_ok=True)
    cut.save(dst, optimize=True)
    return dst


if __name__ == "__main__":
    files = [f for f in glob.glob(os.path.join(SRC, "*", "*")) if os.path.isfile(f)]
    for f in sorted(files):
        print("→", process(f), flush=True)
    print("done")

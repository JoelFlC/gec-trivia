#!/usr/bin/env python3
"""
Optimiza los assets 3D clay generados con Nano Banana:
1. Remueve el fondo blanco exterior mediante flood-fill desde los bordes
   (preservando zonas blancas/crema internas como las letras "GEC", perlas,
   pergamino, tablas y bloques de piedra).
2. Aplica suavizado anti-halo en el contorno alfa.
3. Recorta al bounding box con margen limpio y guarda WebP optimizados.
4. Deriva los íconos PWA exactos (192, 512, maskable-512, apple-touch-icon, favicon)
   desde el logo GEC previamente verificado visualmente.
"""
from collections import deque
from pathlib import Path
from PIL import Image, ImageFilter

ART_DIR = Path(
    "/home/joel/.gemini/antigravity-cli/brain/e218c2fc-7efc-4b15-ad66-6756c2409176"
)
ROOT = Path("/home/joel/Documentos/waza")
BRAND_OUT = ROOT / "src" / "assets" / "brand"
CHARS_OUT = ROOT / "src" / "assets" / "characters"
ICONS_OUT = ROOT / "public" / "icons"
PUBLIC_OUT = ROOT / "public"

SOURCES = {
    "brand/logo-gec": (ART_DIR / "gec_clay_logo_icon_1798146570139.jpg", 512),
    "brand/crown-3d": (ART_DIR / "golden_clay_crown_badge_v2_1798146584005.jpg", 320),
    "brand/trophy-3d": (ART_DIR / "clay_victory_trophy_icon_1798146568375.jpg", 384),
    "characters/jose": (ART_DIR / "jose_trivia_emblem_v2_1798146606132.jpg", 320),
    "characters/moises": (ART_DIR / "moses_clay_emblem_v2_1798146615698.jpg", 320),
    "characters/josue": (ART_DIR / "joshua_clay_emblem_1798146594221.jpg", 320),
    "characters/elias": (ART_DIR / "elijah_clay_emblem_v2_1798146609306.jpg", 320),
    "characters/eliseo": (ART_DIR / "elisha_emblem_1798146590634.jpg", 320),
    "characters/jeremias": (ART_DIR / "jeremias_clay_emblem_1798146589668.jpg", 320),
}


def is_near_white(r: int, g: int, b: int, threshold: int = 238, chroma_max: int = 22) -> bool:
    if r >= threshold and g >= threshold and b >= threshold:
        return (max(r, g, b) - min(r, g, b)) <= chroma_max
    return False


def remove_outer_white_bg(img: Image.Image) -> Image.Image:
    rgba = img.convert("RGBA")
    w, h = rgba.size
    pixels = rgba.load()

    visited = bytearray(w * h)
    bg_mask = bytearray(w * h)
    q = deque()

    def push_if_bg(x: int, y: int) -> None:
        idx = y * w + x
        if visited[idx]:
            return
        r, g, b, _ = pixels[x, y]
        if is_near_white(r, g, b, threshold=236, chroma_max=22):
            visited[idx] = 1
            bg_mask[idx] = 1
            q.append((x, y))

    for x in range(w):
        push_if_bg(x, 0)
        push_if_bg(x, h - 1)
    for y in range(h):
        push_if_bg(0, y)
        push_if_bg(w - 1, y)

    while q:
        cx, cy = q.popleft()
        if cx > 0:
            push_if_bg(cx - 1, cy)
        if cx + 1 < w:
            push_if_bg(cx + 1, cy)
        if cy > 0:
            push_if_bg(cx, cy - 1)
        if cy + 1 < h:
            push_if_bg(cx, cy + 1)

    # Clear background alpha + soften near-white edge pixels adjacent to background
    for y in range(h):
        row = y * w
        for x in range(w):
            if bg_mask[row + x]:
                r, g, b, _ = pixels[x, y]
                pixels[x, y] = (r, g, b, 0)

    # Smooth 1px boundary halo on non-bg pixels touching bg
    for y in range(1, h - 1):
        row = y * w
        for x in range(1, w - 1):
            idx = row + x
            if bg_mask[idx]:
                continue
            touches_bg = (
                bg_mask[idx - 1]
                or bg_mask[idx + 1]
                or bg_mask[idx - w]
                or bg_mask[idx + w]
            )
            if touches_bg:
                r, g, b, _ = pixels[x, y]
                lum = (r + g + b) / 3.0
                if lum > 220 and (max(r, g, b) - min(r, g, b)) < 35:
                    # Soft ramp between 220..248
                    alpha = int(max(0, min(255, (248 - lum) / 28.0 * 255)))
                    pixels[x, y] = (r, g, b, alpha)

    return rgba


def trim_and_square(img: Image.Image, target_size: int, pad_ratio: float = 0.06) -> Image.Image:
    alpha = img.getchannel("A")
    bbox = alpha.getbbox()
    if bbox:
        img = img.crop(bbox)
    cw, ch = img.size
    side = max(cw, ch)
    pad = int(side * pad_ratio)
    canvas_side = side + pad * 2
    square = Image.new("RGBA", (canvas_side, canvas_side), (0, 0, 0, 0))
    square.paste(img, ((canvas_side - cw) // 2, (canvas_side - ch) // 2), img)
    return square.resize((target_size, target_size), Image.Resampling.LANCZOS)


def make_centered_on_bg(
    fg: Image.Image, size: int, bg_color: tuple[int, int, int, int], scale: float
) -> Image.Image:
    bg = Image.new("RGBA", (size, size), bg_color)
    fg_size = int(size * scale)
    # Trim alpha first
    alpha = fg.getchannel("A")
    bbox = alpha.getbbox()
    trimmed = fg.crop(bbox) if bbox else fg
    cw, ch = trimmed.size
    ratio = min(fg_size / cw, fg_size / ch)
    nw, nh = max(1, int(cw * ratio)), max(1, int(ch * ratio))
    resized = trimmed.resize((nw, nh), Image.Resampling.LANCZOS)
    bg.paste(resized, ((size - nw) // 2, (size - nh) // 2), resized)
    return bg.convert("RGB")


def main() -> None:
    BRAND_OUT.mkdir(parents=True, exist_ok=True)
    CHARS_OUT.mkdir(parents=True, exist_ok=True)
    ICONS_OUT.mkdir(parents=True, exist_ok=True)

    processed_logo: Image.Image | None = None
    total_bytes = 0

    for key, (src_path, target_size) in SOURCES.items():
        if not src_path.exists():
            raise FileNotFoundError(f"Missing source image: {src_path}")
        raw = Image.open(src_path)
        cut = remove_outer_white_bg(raw)
        # Tiny alpha smoothing to avoid jagged edges on downscale
        a = cut.getchannel("A").filter(ImageFilter.GaussianBlur(radius=0.5))
        cut.putalpha(a)
        sq = trim_and_square(cut, target_size=target_size, pad_ratio=0.05)

        if key == "brand/logo-gec":
            processed_logo = cut

        out_path = ROOT / "src" / "assets" / f"{key}.webp"
        sq.save(out_path, "WEBP", quality=86, method=6)
        size_kb = out_path.stat().st_size / 1024
        total_bytes += out_path.stat().st_size
        print(f"OK {out_path.relative_to(ROOT)} ({target_size}x{target_size}) — {size_kb:.1f} KB")

    assert processed_logo is not None

    # PWA Icons derived from verified GEC logo
    warm_cream = (255, 248, 238, 255)
    royal_blue = (29, 78, 216, 255)

    pwa_192 = make_centered_on_bg(processed_logo, 192, warm_cream, scale=0.86)
    pwa_192.save(ICONS_OUT / "pwa-192x192.png", "PNG", optimize=True)

    pwa_512 = make_centered_on_bg(processed_logo, 512, warm_cream, scale=0.86)
    pwa_512.save(ICONS_OUT / "pwa-512x512.png", "PNG", optimize=True)

    # Maskable keeps logo inside Android 72% safe zone on solid royal blue
    maskable_512 = make_centered_on_bg(processed_logo, 512, royal_blue, scale=0.68)
    maskable_512.save(ICONS_OUT / "maskable-512x512.png", "PNG", optimize=True)

    apple_180 = make_centered_on_bg(processed_logo, 180, warm_cream, scale=0.84)
    apple_180.save(ICONS_OUT / "apple-touch-icon.png", "PNG", optimize=True)

    fav_64 = trim_and_square(processed_logo, target_size=64, pad_ratio=0.04)
    fav_64.save(PUBLIC_OUT / "favicon.png", "PNG", optimize=True)

    for p in [
        ICONS_OUT / "pwa-192x192.png",
        ICONS_OUT / "pwa-512x512.png",
        ICONS_OUT / "maskable-512x512.png",
        ICONS_OUT / "apple-touch-icon.png",
        PUBLIC_OUT / "favicon.png",
    ]:
        total_bytes += p.stat().st_size
        print(f"OK {p.relative_to(ROOT)} — {p.stat().st_size / 1024:.1f} KB")

    print(f"TOTAL optimized assets: {total_bytes / 1024:.1f} KB")


if __name__ == "__main__":
    main()

#!/usr/bin/env python3
"""
Genera la vista previa profesional Open Graph / WhatsApp:
`public/og-share.jpg` — exactamente 1200x630 px, JPEG optimizado < 250 KB.
Compone el logo GEC 3D clay, los 6 emblemas de personajes, la corona 3D y
tipografía clara de alto contraste sobre fondo crema/dorado cálido.
"""
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont

ROOT = Path("/home/joel/Documentos/waza")
BRAND_DIR = ROOT / "src" / "assets" / "brand"
CHARS_DIR = ROOT / "src" / "assets" / "characters"
OUT_PATH = ROOT / "public" / "og-share.jpg"

W, H = 1200, 630


def find_font(candidates: list[str], size: int) -> ImageFont.FreeTypeFont:
    for p in candidates:
        fp = Path(p)
        if fp.exists():
            return ImageFont.truetype(str(fp), size=size)
    # Fallback searching /usr/share/fonts
    for p in sorted(Path("/usr/share/fonts").rglob("*.ttf")):
        if "Bold" in p.name or "ExtraBold" in p.name:
            return ImageFont.truetype(str(p), size=size)
    return ImageFont.load_default()


BOLD_FONTS = [
    "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf",
    "/usr/share/fonts/truetype/liberation/LiberationSans-Bold.ttf",
    "/usr/share/fonts/truetype/ubuntu/Ubuntu-B.ttf",
    "/usr/share/fonts/truetype/noto/NotoSans-Bold.ttf",
]

REGULAR_FONTS = [
    "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf",
    "/usr/share/fonts/truetype/liberation/LiberationSans-Regular.ttf",
    "/usr/share/fonts/truetype/ubuntu/Ubuntu-R.ttf",
    "/usr/share/fonts/truetype/noto/NotoSans-Regular.ttf",
]


def paste_scaled(canvas: Image.Image, path: Path, size: int, cx: int, cy: int) -> None:
    im = Image.open(path).convert("RGBA")
    ratio = min(size / im.width, size / im.height)
    nw, nh = max(1, int(im.width * ratio)), max(1, int(im.height * ratio))
    resized = im.resize((nw, nh), Image.Resampling.LANCZOS)
    canvas.paste(resized, (cx - nw // 2, cy - nh // 2), resized)


def main() -> None:
    # Base cálida crema + acentos geométricos suaves dorado y azul real
    canvas = Image.new("RGBA", (W, H), (255, 248, 238, 255))
    draw = ImageDraw.Draw(canvas, "RGBA")

    # Soft decorative clay arcs in background (low contrast, clean editorial look)
    draw.ellipse((-160, -180, 620, 600), fill=(254, 243, 199, 255))
    draw.ellipse((780, -200, 1420, 440), fill=(219, 234, 254, 210))
    draw.ellipse((720, 380, 1340, 860), fill=(237, 233, 254, 185))
    draw.ellipse((-90, 440, 360, 820), fill=(255, 237, 213, 220))

    # Subtle golden bottom accent stripe
    draw.rectangle((0, H - 18, W, H), fill=(245, 158, 11, 255))
    draw.rectangle((0, H - 10, W, H), fill=(37, 99, 235, 255))

    # Soft halo disc behind main logo cluster on the left
    cluster_cx, cluster_cy = 310, 315
    draw.ellipse(
        (cluster_cx - 215, cluster_cy - 215, cluster_cx + 215, cluster_cy + 215),
        fill=(255, 253, 249, 245),
        outline=(239, 228, 211, 255),
        width=6,
    )

    # 6 Character emblems arranged gracefully in a ring around the GEC logo
    ring_items = [
        (CHARS_DIR / "jose.webp", 170, 165, 108),
        (CHARS_DIR / "moises.webp", 450, 165, 108),
        (CHARS_DIR / "josue.webp", 510, 315, 104),
        (CHARS_DIR / "elias.webp", 450, 465, 108),
        (CHARS_DIR / "eliseo.webp", 170, 465, 108),
        (CHARS_DIR / "jeremias.webp", 110, 315, 104),
    ]
    for path, cx, cy, size in ring_items:
        # Soft backing disc for crisp silhouette separation
        r = size // 2 + 5
        draw.ellipse((cx - r, cy - r, cx + r, cy + r), fill=(255, 253, 249, 255))
        paste_scaled(canvas, path, size, cx, cy)

    # Main GEC Shield Logo centered in the ring
    paste_scaled(canvas, BRAND_DIR / "logo-gec.webp", 268, cluster_cx, cluster_cy)

    # Right column: High-contrast crisp title & summary badges
    tx = 582
    font_badge = find_font(BOLD_FONTS, 21)
    font_title = find_font(BOLD_FONTS, 64)
    font_sub = find_font(BOLD_FONTS, 33)
    font_desc = find_font(REGULAR_FONTS, 24)
    font_chip = find_font(BOLD_FONTS, 19)

    # Top pill badge sized dynamically from text width
    badge_label = "TRIVIA BÍBLICA PWA"
    b_box = draw.textbbox((0, 0), badge_label, font=font_badge)
    b_w = b_box[2] - b_box[0]
    pill_box = (tx, 102, tx + 52 + b_w + 24, 150)
    draw.rounded_rectangle(pill_box, radius=24, fill=(37, 99, 235, 255))
    paste_scaled(canvas, BRAND_DIR / "crown-3d.webp", 30, tx + 28, 126)
    draw.text((tx + 50, 113), badge_label, font=font_badge, fill=(255, 248, 238, 255))

    # Main headline
    draw.text((tx, 174), "GEC", font=font_title, fill=(30, 58, 138, 255))
    draw.text((tx, 250), "Guerreros Escogidos", font=font_sub, fill=(30, 41, 59, 255))
    draw.text((tx, 294), "por Cristo", font=font_sub, fill=(180, 83, 9, 255))

    # Supporting copy
    draw.text(
        (tx, 362),
        "Aprende y compite con 6 grandes",
        font=font_desc,
        fill=(71, 85, 105, 255),
    )
    draw.text(
        (tx, 396),
        "personajes de la Biblia. ¡Sin internet!",
        font=font_desc,
        fill=(71, 85, 105, 255),
    )

    # 3 clean info chips
    chips = [
        ("263 preguntas", (254, 243, 199, 255), (120, 53, 15, 255), (245, 158, 11, 255)),
        ("Modo Carrera", (255, 237, 213, 255), (154, 52, 18, 255), (249, 115, 22, 255)),
        ("Versus Local", (209, 250, 229, 255), (6, 95, 70, 255), (16, 185, 129, 255)),
    ]
    cx = tx
    cy = 468
    for label, bg, fg, border in chips:
        bbox = draw.textbbox((0, 0), label, font=font_chip)
        tw = bbox[2] - bbox[0]
        pw = tw + 26
        draw.rounded_rectangle(
            (cx, cy, cx + pw, cy + 44),
            radius=22,
            fill=bg,
            outline=border,
            width=2,
        )
        draw.text((cx + 13, cy + 11), label, font=font_chip, fill=fg)
        cx += pw + 12

    OUT_PATH.parent.mkdir(parents=True, exist_ok=True)
    rgb = canvas.convert("RGB")
    rgb.save(OUT_PATH, "JPEG", quality=86, optimize=True, progressive=True)
    size_kb = OUT_PATH.stat().st_size / 1024
    print(f"OK {OUT_PATH.relative_to(ROOT)} — {rgb.size[0]}x{rgb.size[1]} px — {size_kb:.1f} KB")


if __name__ == "__main__":
    main()

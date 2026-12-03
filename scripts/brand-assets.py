from pathlib import Path

from PIL import Image, ImageDraw, ImageFont

ROOT = Path(__file__).resolve().parents[1]
SOURCE = ROOT / "assets" / "logo.png"
OUT = ROOT / "assets" / "brand"

PRIMARY = "#0066EE"
DARK_PRIMARY_TEXT = "#4D94FF"
BLACK = "#000000"
WHITE = "#FFFFFF"
FONT_PATH = "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf"


def trimmed_mark() -> Image.Image:
    image = Image.open(SOURCE).convert("RGBA")
    alpha = image.getchannel("A").point(lambda value: 255 if value > 8 else 0)
    bbox = alpha.getbbox()
    if bbox is None:
        raise SystemExit("logo.png has no visible pixels")
    return image.crop(bbox)


def solid_mark(mark: Image.Image, color: str) -> Image.Image:
    solid = Image.new("RGBA", mark.size, color)
    solid.putalpha(mark.getchannel("A"))
    return solid


def fit(image: Image.Image, max_width: int, max_height: int) -> Image.Image:
    scale = min(max_width / image.width, max_height / image.height)
    return image.resize(
        (max(1, round(image.width * scale)), max(1, round(image.height * scale))),
        Image.Resampling.LANCZOS,
    )


def centered(canvas: Image.Image, image: Image.Image) -> None:
    x = (canvas.width - image.width) // 2
    y = (canvas.height - image.height) // 2
    canvas.alpha_composite(image, (x, y))


def lockup(mark: Image.Image, word_color: str, accent: str) -> Image.Image:
    font = ImageFont.truetype(FONT_PATH, 140)
    probe = ImageDraw.Draw(Image.new("RGBA", (1, 1)))
    ravika = "RAVIKA"
    pos = "POS"
    gap_text = 28
    ravika_box = probe.textbbox((0, 0), ravika, font=font)
    pos_box = probe.textbbox((0, 0), pos, font=font)
    ravika_width = ravika_box[2] - ravika_box[0]
    pos_width = pos_box[2] - pos_box[0]
    text_height = max(ravika_box[3] - ravika_box[1], pos_box[3] - pos_box[1])

    mark_image = fit(mark, 260, 260)
    gap_mark = 48
    padding_x = 24
    padding_y = 24
    width = padding_x * 2 + mark_image.width + gap_mark + ravika_width + gap_text + pos_width
    height = max(mark_image.height, text_height) + padding_y * 2

    canvas = Image.new("RGBA", (width, height), (0, 0, 0, 0))
    mark_y = (height - mark_image.height) // 2
    canvas.alpha_composite(mark_image, (padding_x, mark_y))

    draw = ImageDraw.Draw(canvas)
    text_x = padding_x + mark_image.width + gap_mark
    text_y = height // 2
    draw.text((text_x, text_y), ravika, font=font, fill=word_color, anchor="lm")
    draw.text((text_x + ravika_width + gap_text, text_y), pos, font=font, fill=accent, anchor="lm")
    return canvas


def main() -> None:
    OUT.mkdir(parents=True, exist_ok=True)
    mark = trimmed_mark()
    mark.save(OUT / "logo-mark-color.png")

    white_mark = solid_mark(mark, WHITE)
    black_mark = solid_mark(mark, BLACK)
    white_mark.save(OUT / "logo-mark-white.png")
    black_mark.save(OUT / "logo-mark-black.png")

    light_lockup = lockup(mark, BLACK, PRIMARY)
    dark_lockup = lockup(white_mark, WHITE, DARK_PRIMARY_TEXT)
    light_lockup.save(OUT / "logo-lockup-light.png")
    dark_lockup.save(OUT / "logo-lockup-dark.png")

    icon = Image.new("RGBA", (1024, 1024), PRIMARY)
    centered(icon, fit(white_mark, 716, 716))
    icon.convert("RGB").save(OUT / "app-icon.png")

    foreground = Image.new("RGBA", (1024, 1024), (0, 0, 0, 0))
    centered(foreground, fit(white_mark, 614, 614))
    foreground.save(OUT / "app-icon-foreground.png")
    foreground.save(OUT / "app-icon-monochrome.png")

    splash_light = Image.new("RGBA", (1200, 600), (0, 0, 0, 0))
    centered(splash_light, fit(light_lockup, 900, 300))
    splash_light.save(OUT / "splash-light.png")

    splash_dark = Image.new("RGBA", (1200, 600), (0, 0, 0, 0))
    centered(splash_dark, fit(dark_lockup, 900, 300))
    splash_dark.save(OUT / "splash-dark.png")

    print(f"source: {SOURCE} {Image.open(SOURCE).size}")
    print(f"trimmed mark: {mark.size}")
    for path in sorted(OUT.glob("*.png")):
        with Image.open(path) as image:
            print(f"{path.relative_to(ROOT)} {image.size} {image.mode}")


if __name__ == "__main__":
    main()

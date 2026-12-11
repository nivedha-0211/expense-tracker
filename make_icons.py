from PIL import Image, ImageDraw


def make_icon(size, path):
    img = Image.new("RGB", (size, size), "#4f46e5")
    draw = ImageDraw.Draw(img)
    scale = size / 512
    bars = [(120, 300, 200, 400), (216, 220, 296, 400), (312, 140, 392, 400)]
    for x0, y0, x1, y1 in bars:
        draw.rounded_rectangle(
            (x0 * scale, y0 * scale, x1 * scale, y1 * scale),
            radius=16 * scale,
            fill="white",
        )
    img.save(path)


make_icon(192, "static/icon-192.png")
make_icon(512, "static/icon-512.png")
print("Icons created")

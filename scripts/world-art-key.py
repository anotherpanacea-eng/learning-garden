#!/usr/bin/env python3
"""Prepare a generated image for the world prototype's art pass.

Image models rarely give a clean transparent background, so docs/world-art-pass.md
asks for every sprite on flat magenta (#FF00FF). This script keys that colour
out, removes the pink fringe it leaves on soft edges, trims to the drawing and
scales it to the size the asset list gives. Ground tiles are not keyed: they
are cropped square from the centre and scaled.

    pip install pillow
    python3 scripts/world-art-key.py sprite IN.png OUT.png --width 144
    python3 scripts/world-art-key.py tile IN.png OUT.png --size 96

Sizes are in pixels at 2x (one 48 px map tile = 96 px), so the art stays
sharp on an iPad. Nothing here touches the network.
"""
import argparse
import sys

try:
    from PIL import Image
except ImportError:
    sys.exit("This script needs Pillow: pip install pillow")

KEY = (255, 0, 255)


def key_out(img, tolerance, soft):
    """Make pixels near the key colour transparent, fading across a soft band."""
    img = img.convert("RGBA")
    px = img.load()
    w, h = img.size
    for y in range(h):
        for x in range(w):
            r, g, b, a = px[x, y]
            # Distance from magenta: magenta is high red, high blue, low green.
            d = max(abs(r - KEY[0]), abs(g - KEY[1]), abs(b - KEY[2]))
            if d <= tolerance:
                px[x, y] = (0, 0, 0, 0)
            elif d <= tolerance + soft:
                keep = (d - tolerance) / soft
                # Despill: pull the pink cast out of an edge pixel.
                spill = min(r, b) - g
                if spill > 0:
                    r -= int(spill * (1 - keep))
                    b -= int(spill * (1 - keep))
                px[x, y] = (max(r, 0), g, max(b, 0), int(a * keep))
    return img


def sprite(args):
    img = key_out(Image.open(args.src), args.tolerance, args.soft)
    box = img.getbbox()
    if not box:
        sys.exit(f"{args.src}: nothing left after keying; is the background #FF00FF?")
    img = img.crop(box)
    if args.width:
        h = round(img.height * args.width / img.width)
        img = img.resize((args.width, h), Image.LANCZOS)
    img.save(args.out)
    print(f"{args.out}: {img.width}x{img.height}")


def tile(args):
    img = Image.open(args.src).convert("RGB")
    side = min(img.size)
    left, top = (img.width - side) // 2, (img.height - side) // 2
    img = img.crop((left, top, left + side, top + side)).resize((args.size, args.size), Image.LANCZOS)
    img.save(args.out)
    print(f"{args.out}: {args.size}x{args.size}")


def main():
    p = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    sub = p.add_subparsers(dest="kind", required=True)
    s = sub.add_parser("sprite", help="key out magenta, trim, scale to a width")
    s.add_argument("src")
    s.add_argument("out")
    s.add_argument("--width", type=int, help="output width in px (height keeps the shape)")
    s.add_argument("--tolerance", type=int, default=60, help="how far from #FF00FF still counts as background")
    s.add_argument("--soft", type=int, default=50, help="width of the fade band at the edges")
    s.set_defaults(run=sprite)
    t = sub.add_parser("tile", help="crop square from the centre and scale")
    t.add_argument("src")
    t.add_argument("out")
    t.add_argument("--size", type=int, default=96)
    t.set_defaults(run=tile)
    args = p.parse_args()
    args.run(args)


if __name__ == "__main__":
    main()

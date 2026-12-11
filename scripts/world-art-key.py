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


def _dist(p):
    # Distance from magenta: magenta is high red, high blue, low green.
    return max(abs(p[0] - KEY[0]), abs(p[1] - KEY[1]), abs(p[2] - KEY[2]))


def _unmix(p, f):
    """Split an edge pixel p into foreground f over magenta: (colour, coverage).

    Coverage is p's position on the line from magenta to f; the colour is p with
    the magenta share taken back out, so a dark outline keeps its own colour
    instead of a pink cast."""
    kf = [f[i] - KEY[i] for i in range(3)]
    norm = sum(c * c for c in kf)
    if not norm:
        return None
    cov = sum((p[i] - KEY[i]) * kf[i] for i in range(3)) / norm
    cov = min(max(cov, 0.0), 1.0)
    if cov <= 0:
        return (0, 0, 0), 0.0
    colour = tuple(min(max(round((p[i] - (1 - cov) * KEY[i]) / cov), 0), 255) for i in range(3))
    return colour, cov


def key_out(img, tolerance, soft):
    """Make pixels near the key colour transparent, fading across a soft band."""
    img = img.convert("RGBA")
    src = img.copy().load()
    px = img.load()
    w, h = img.size
    solid = tolerance + soft
    for y in range(h):
        for x in range(w):
            r, g, b, a = px[x, y]
            d = _dist((r, g, b))
            if d <= tolerance:
                px[x, y] = (0, 0, 0, 0)
            elif d <= solid:
                # An opaque neighbour gives the colour this edge pixel was
                # blended from; unmix against it when there is one.
                near = None
                for dy in range(-3, 4):
                    for dx in range(-3, 4):
                        nx, ny = x + dx, y + dy
                        if 0 <= nx < w and 0 <= ny < h and _dist(src[nx, ny]) > solid:
                            gap = dx * dx + dy * dy
                            if near is None or gap < near[0]:
                                near = (gap, src[nx, ny])
                split = _unmix((r, g, b), near[1]) if near else None
                if split:
                    (r2, g2, b2), cov = split
                    px[x, y] = (r2, g2, b2, int(a * cov))
                    continue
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
        h = max(1, round(img.height * args.width / img.width))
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


def positive(text):
    n = int(text)
    if n <= 0:
        raise argparse.ArgumentTypeError("must be a positive number of pixels")
    return n


def non_negative(text):
    n = int(text)
    if n < 0:
        raise argparse.ArgumentTypeError("must be zero or more")
    return n


def main():
    p = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    sub = p.add_subparsers(dest="kind", required=True)
    s = sub.add_parser("sprite", help="key out magenta, trim, scale to a width")
    s.add_argument("src")
    s.add_argument("out")
    s.add_argument("--width", type=positive, help="output width in px (height keeps the shape)")
    s.add_argument("--tolerance", type=non_negative, default=60, help="how far from #FF00FF still counts as background")
    s.add_argument("--soft", type=positive, default=50, help="width of the fade band at the edges")
    s.set_defaults(run=sprite)
    t = sub.add_parser("tile", help="crop square from the centre and scale")
    t.add_argument("src")
    t.add_argument("out")
    t.add_argument("--size", type=positive, default=96)
    t.set_defaults(run=tile)
    args = p.parse_args()
    args.run(args)


if __name__ == "__main__":
    main()

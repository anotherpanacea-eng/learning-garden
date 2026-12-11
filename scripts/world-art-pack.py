#!/usr/bin/env python3
"""Pack approved, keyed 2× world art for Phaser sprites or Tiled ground."""
import argparse
import json
from pathlib import Path
import re
import sys

try:
    from PIL import Image
except ImportError:
    sys.exit('This script needs Pillow: python3 -m pip install pillow')

LIMIT = 2048
GUTTER = 2
TILE = 96
GROUND = ('grass', 'path', 'plaza', 'sand', 'soil', 'water', 'dock')


def read_png(path):
    with Image.open(path) as image:
        if image.format != 'PNG':
            raise ValueError(f'{path.name} must be a PNG.')
        if max(image.size) > LIMIT:
            raise ValueError(f'{path.name} exceeds {LIMIT} pixels per side.')
        return image.convert('RGBA')


def paste_with_gutter(sheet, image, x, y):
    width, height = image.size
    sheet.paste(image, (x, y))
    # Extend the edge pixels into the gutter for texture filtering.
    for source, column in ((0, x - GUTTER), (width - 1, x + width)):
        edge = image.crop((source, 0, source + 1, height)).resize((GUTTER, height), Image.Resampling.NEAREST)
        sheet.paste(edge, (column, y))
    for source, row in ((y, y - GUTTER), (y + height - 1, y + height)):
        edge = sheet.crop((x - GUTTER, source, x + width + GUTTER, source + 1))
        sheet.paste(edge.resize((edge.width, GUTTER), Image.Resampling.NEAREST), (x - GUTTER, row))


def frame_sources(keyed, manifest):
    raw = json.loads(manifest.read_text(encoding='utf-8'))
    if not isinstance(raw, dict) or not raw:
        raise ValueError('The anchor file needs an object of sprite names and pixel [x, y] pairs.')
    frames = []
    for name, anchor in raw.items():
        if not re.fullmatch(r'[a-z][a-z0-9-]*', name):
            raise ValueError(f'Invalid sprite name {name!r}.')
        if not isinstance(anchor, list) or len(anchor) != 2 or any(type(value) is not int for value in anchor):
            raise ValueError(f'{name} needs two whole-number anchor coordinates.')
        image = read_png(keyed / f'{name}.png')
        x, y = anchor
        if not 0 <= x <= image.width or not 0 <= y <= image.height:
            raise ValueError(f'{name} has an anchor outside its keyed image.')
        if image.getchannel('A').getbbox() is None:
            raise ValueError(f'{name} is completely transparent.')
        pivot = {'x': x / image.width, 'y': y / image.height}
        frames.append((name, image, pivot))
    return sorted(frames, key=lambda frame: (-frame[1].height, -frame[1].width, frame[0]))


def pack_atlas(keyed, manifest):
    sources = frame_sources(keyed, manifest)
    placements = []
    frames = {}
    x = y = GUTTER
    next_row = GUTTER
    right = bottom = 0
    for name, image, pivot in sources:
        width, height = image.size
        if x + width + GUTTER > LIMIT:
            x, y = GUTTER, next_row
        if x + width + GUTTER > LIMIT or y + height + GUTTER > LIMIT:
            raise ValueError(f'The atlas cannot fit {name} within {LIMIT} × {LIMIT}. Pack a smaller group.')
        placements.append((image, x, y))
        frames[name] = {'frame': {'x': x, 'y': y, 'w': width, 'h': height}, 'pivot': pivot}
        right = max(right, x + width + GUTTER)
        bottom = max(bottom, y + height + GUTTER)
        next_row = max(next_row, y + height + 2 * GUTTER)
        x += width + 2 * GUTTER
    sheet = Image.new('RGBA', (right, bottom))
    for image, x, y in placements:
        paste_with_gutter(sheet, image, x, y)
    return sheet, {'frames': frames, 'meta': {'image': 'sprites.png', 'size': {'w': right, 'h': bottom}}}


def pack_ground(keyed):
    spacing = 2 * GUTTER
    sheet = Image.new('RGBA', ((TILE + spacing) * len(GROUND), TILE + spacing))
    properties = []
    for index, name in enumerate(GROUND):
        image = read_png(keyed / f'ground-{name}.png')
        if image.size != (TILE, TILE) or image.getchannel('A').getextrema() != (255, 255):
            raise ValueError(f'ground-{name}.png must be an opaque {TILE} × {TILE} tile.')
        paste_with_gutter(sheet, image, GUTTER + index * (TILE + spacing), GUTTER)
        properties.append({'id': index, 'properties': [{'name': 'material', 'type': 'string', 'value': name}]})
    tileset = {'type': 'tileset', 'name': 'World ground', 'version': '1.10',
               'tilewidth': TILE, 'tileheight': TILE, 'tilecount': len(GROUND), 'columns': len(GROUND),
               'margin': GUTTER, 'spacing': spacing, 'image': 'ground.png',
               'imagewidth': sheet.width, 'imageheight': sheet.height, 'tiles': properties}
    return sheet, tileset


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    groups = parser.add_subparsers(dest='command', required=True)
    atlas = groups.add_parser('atlas', help='pack named sprites in one Phaser atlas')
    atlas.add_argument('keyed', type=Path)
    atlas.add_argument('anchors', type=Path)
    atlas.add_argument('out', type=Path)
    ground = groups.add_parser('ground', help='pack the seven ground tiles and Tiled definition')
    ground.add_argument('keyed', type=Path)
    ground.add_argument('out', type=Path)
    args = parser.parse_args()
    try:
        if args.command == 'atlas':
            png, data = pack_atlas(args.keyed, args.anchors)
            image_name, json_name = 'sprites.png', 'sprites.json'
        else:
            png, data = pack_ground(args.keyed)
            image_name, json_name = 'ground.png', 'ground.tsj'
        if args.out.resolve() == args.keyed.resolve():
            raise ValueError('Choose a separate output directory for the packed files.')
        args.out.mkdir(parents=True, exist_ok=True)
        png.save(args.out / image_name)
        (args.out / json_name).write_text(json.dumps(data, indent=2) + '\n', encoding='utf-8', newline='\n')
    except (OSError, ValueError, Image.DecompressionBombError) as error:
        parser.exit(1, f'{error}\n')
    print(f'{image_name} and {json_name}, {png.width} × {png.height}, in {args.out}')


if __name__ == '__main__':
    main()

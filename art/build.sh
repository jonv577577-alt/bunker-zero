#!/bin/bash
set -eu
cd "$(dirname "$0")/.."
mkdir -p build
for name in scout raider; do
  blender -b -t 8 --python-exit-code 1 -P art/nordwald.py -- "$name"
  magick montage build/"$name"??.png -background none -geometry +0+0 -tile 10x8 -quality 92 "$name.webp"
done
blender -b -t 8 --python-exit-code 1 -P art/nordwald.py -- landscape
magick build/station.png -quality 94 station.webp
magick montage build/prop?.png -background none -geometry +0+0 -tile 3x2 -quality 92 field.webp

#!/bin/bash
set -eu
cd "$(dirname "$0")/.."
mkdir -p build
blender -b -t 6 --python-exit-code 1 -P art/expedition.py -- expedition
magick montage build/exp[0-8].png -background none -geometry +0+0 -tile 3x3 -quality 91 expedition.webp
magick montage build/weapon[0-4].png -background none -geometry +0+0 -tile 5x1 -quality 92 weapons.webp

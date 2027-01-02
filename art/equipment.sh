#!/bin/bash
set -eu
cd "$(dirname "$0")/.."
mkdir -p build
blender -b -t 6 --python-exit-code 1 -P art/equipment.py -- kits
magick montage build/kit[0-4].png -background none -geometry +0+0 -tile 5x1 -quality 92 equipment.webp

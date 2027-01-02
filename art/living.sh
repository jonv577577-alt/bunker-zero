#!/bin/bash
set -eu
cd "$(dirname "$0")/.."
mkdir -p build
blender -b -t 6 --python-exit-code 1 -P art/living.py -- living
magick montage build/life[0-3].png -background none -geometry +0+0 -tile 2x2 -quality 91 living.webp
magick montage build/traveler[0-5].png -background none -geometry +0+0 -tile 3x2 -quality 92 travelers.webp

#!/bin/bash
set -eu
cd "$(dirname "$0")/.."
mkdir -p build
blender -b -t 6 --python-exit-code 1 -P art/fortify.py -- fortify
magick montage build/fort[0-5].png -background none -geometry +0+0 -tile 3x2 -quality 91 fortify.webp

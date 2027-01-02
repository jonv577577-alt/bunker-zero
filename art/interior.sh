#!/bin/bash
set -eu
cd "$(dirname "$0")/.."
mkdir -p build
blender -b -t 6 --python-exit-code 1 -P art/interior.py -- interior
magick montage build/interior[0-5].png -background none -geometry +0+0 -tile 3x2 -quality 91 interior.webp
magick montage build/resident[0-5].png -background none -geometry +0+0 -tile 3x2 -quality 91 residents.webp

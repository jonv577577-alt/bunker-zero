#!/bin/bash
set -eu
cd "$(dirname "$0")/.."
mkdir -p build
for n in spread carbine needle ion; do
 blender -b -t 6 --python-exit-code 1 -P art/loadouts.py -- "$n"
 magick montage build/loadout_"$n"_??.png -background none -geometry +0+0 -tile 10x8 -quality 91 "$n.webp"
done

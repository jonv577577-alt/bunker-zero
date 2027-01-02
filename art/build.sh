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
blender -b -t 8 --python-exit-code 1 -P art/nordwald.py -- modules
magick montage build/stage?.png -background none -geometry +0+0 -tile 3x2 -quality 90 modules.webp
magick montage build/mica?.png -background none -geometry +0+0 -tile 4x2 -quality 94 drone.webp
blender -b -t 8 --python-exit-code 1 -P art/nordwald.py -- cover
magick build/cover.png -quality 89 cover.webp
blender -b -t 8 --python-exit-code 1 -P art/nordwald.py -- supply
magick montage build/stash?.png -background none -geometry +0+0 -tile 3x2 -quality 92 supply.webp

bash art/interior.sh

bash art/expedition.sh
bash art/loadouts.sh

bash art/living.sh

bash art/terrain.sh
bash art/equipment.sh

bash art/items.sh

#!/bin/bash
set -eu
cd "$(dirname "$0")/.."
mkdir -p build
blender -b -t 6 --python-exit-code 1 -P art/terrain.py
magick build/ground_north.png build/ground_ash.png build/ground_rift.png +append -quality 90 terrain.webp

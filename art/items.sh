#!/bin/bash
set -eu
cd "$(dirname "$0")/.."
mkdir -p build items
blender -b -t 6 --python-exit-code 1 -P art/items.py -- items
for id in metal food fiber parts data cell extraShield extraSpeed extraAmmo extraKit recycler; do
  magick "build/item-$id.png" -quality 92 "items/$id.webp"
done

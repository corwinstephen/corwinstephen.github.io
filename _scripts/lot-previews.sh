#!/bin/sh
# Run from the repository root after adding lot photos. Requires ImageMagick.
set -eu
mkdir -p assets/lot-previews
for photo in assets/img/lot/*.jpg; do
  name=$(basename "$photo" .jpg)
  for width in 156 312; do
    preview="assets/lot-previews/$name-$width.webp"
    if [ ! -f "$preview" ] || [ "$photo" -nt "$preview" ]; then
      magick "$photo" -auto-orient -resize "${width}x>" -strip -quality 82 "$preview"
    fi
  done
done

#!/bin/sh
# Run from the repository root after adding photos. Requires ImageMagick.
set -eu
mkdir -p assets/texture-previews
for photo in assets/img/textures/*.jpg; do
  name=$(basename "$photo" .jpg)
  for width in 360 720; do
    preview="assets/texture-previews/$name-$width.webp"
    if [ ! -f "$preview" ] || [ "$photo" -nt "$preview" ]; then
      magick "$photo" -auto-orient -resize "${width}x>" -strip -quality 82 "$preview"
    fi
  done
  magick identify -ping -format "$name: [%w, %h]\n" "$preview"
done > _data/texture_sizes.yml

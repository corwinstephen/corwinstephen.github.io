---
layout: page
image: /assets/og/lot.jpg
title: An empty lot
---
{% assign photos = site.static_files | where_exp: "file", "file.path contains '/assets/img/lot/'" %}
{% assign paths = site.static_files | map: "path" %}
<div class="lot-grid">
  {% for photo in photos %}
    {% assign preview = '/assets/lot-previews/' | append: photo.basename %}
    {% assign small = preview | append: '-156.webp' %}
    {% assign large = preview | append: '-312.webp' %}
    {% assign meta = site.data.lot_photos[photo.basename] %}
    <figure>
      <a href="{{ photo.path | relative_url }}">
        <img width="156" height="117" decoding="async"
             {% if forloop.index > 10 %}loading="lazy"{% endif %}
             {% if paths contains small and paths contains large %}
               src="{{ small | relative_url }}" srcset="{{ large | relative_url }} 2x"
             {% else %}
               src="{{ photo.path | relative_url }}"
             {% endif %}
             alt="An empty lot, photograph {{ forloop.index }} of {{ photos.size }}">
      </a>
      {% if meta %}
        <figcaption>
          <time datetime="{{ meta.date }}T{{ meta.time }}{{ meta.offset }}">{{ meta.date }} {{ meta.time }}{{ meta.offset }}</time>
          <div>{{ meta.latitude }} {{ meta.longitude }}</div>
          <div>Alt {{ meta.altitude }} m · {{ meta.heading }}° true</div>
          <div>{{ meta.camera }}</div>
          <div>{{ meta.lens | capitalize }} · {{ meta.focal_length }}mm ƒ/{{ meta.aperture }}</div>
          <div>{{ meta.shutter }} s · ISO {{ meta.iso }}</div>
        </figcaption>
      {% endif %}
    </figure>
  {% endfor %}
</div>

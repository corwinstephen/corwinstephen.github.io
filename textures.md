---
layout: page
image: /assets/og/textures.jpg
title: Textures
---
{% assign photos = site.static_files | where_exp: "file", "file.path contains '/assets/img/textures/'" %}
{% assign midpoint = photos.size | plus: 1 | divided_by: 2 %}
<div class="textures">
  {% for column in (0..1) %}
    {% assign start = column | times: midpoint %}
    <div>
      {% for photo in photos offset:start limit:midpoint %}
        {% assign name = photo.basename %}
        {% assign size = site.data.texture_sizes[name] %}
        {% assign preview = '/assets/texture-previews/' | append: name | relative_url %}
        <a href="{{ photo.path | relative_url }}">
          <img loading="lazy" decoding="async"
            {% if size %}
              width="{{ size[0] }}" height="{{ size[1] }}"
              src="{{ preview }}-720.webp"
              srcset="{{ preview }}-360.webp 360w, {{ preview }}-720.webp {{ size[0] }}w"
              sizes="(max-width: 50rem) calc(50vw - 2.5rem), 22.5rem"
            {% else %}
              src="{{ photo.path | relative_url }}"
            {% endif %}
            alt="{{ site.data.textures[name] | default: name | escape }}">
        </a>
      {% endfor %}
    </div>
  {% endfor %}
</div>

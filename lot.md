---
layout: page
title: An empty lot
---
{% assign photos = site.static_files | where_exp: "file", "file.path contains '/assets/img/lot/'" %}
<div class="lot-grid">
  {% for photo in photos %}
    <a href="{{ photo.path | relative_url }}">
      <img src="{{ photo.path | relative_url }}" width="640" height="480"
           alt="An empty lot, photograph {{ forloop.index }} of {{ photos.size }}">
    </a>
  {% endfor %}
</div>

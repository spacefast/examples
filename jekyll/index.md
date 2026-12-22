---
layout: default
title: Notes
description: Short notes on software design and defaults.
---

<div class="intro">
  <h1>Notes on software defaults</h1>
  <p>Short essays on static architecture and reversible design choices.</p>
</div>

<div class="notes">
  {% for post in site.posts %}
  <article>
    <h2><a href="{{ post.url | relative_url }}">{{ post.title }}</a></h2>
    <time datetime="{{ post.date | date_to_xmlschema }}">{{ post.date | date: "%d %b %Y" }}</time>
    {{ post.content }}
  </article>
  {% endfor %}
</div>

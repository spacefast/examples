---
layout: default
title: Notes
description: Short notes on software design and defaults.
---

<section class="hero">
  <h1>Notes on software defaults</h1>
  <p class="lede">Short essays on static architecture and reversible design choices.</p>
</section>

<section aria-labelledby="latest" class="notes">
  <div class="section-heading">
    <h2 id="latest">Latest notes</h2>
    <span>{{ site.posts | size }} entries</span>
  </div>
  {% for post in site.posts %}
  <article>
    <time datetime="{{ post.date | date_to_xmlschema }}">{{ post.date | date: "%d %b %Y" }}</time>
    <div>
      <h3><a href="{{ post.url | relative_url }}">{{ post.title }}</a></h3>
      <p>{{ post.excerpt | strip_html | truncatewords: 28 }}</p>
    </div>
  </article>
  {% endfor %}
</section>

import assert from 'node:assert/strict';
import test from 'node:test';
import { POST_LIMIT } from '../src/config.ts';

test('the index and articles share one snapshot with embedded WordPress metadata', async (t) => {
  const story = {
    id: 1,
    slug: 'first',
    date: '2026-03-26T14:00:00',
    title: { rendered: 'Space<em>fast</em> &amp; WordPress' },
    excerpt: { rendered: '<p>Read on</p><script>hidden</script>' },
    content: { rendered: '<p onclick="hidden()">A <strong>story</strong>.</p>' },
    jetpack_featured_media_url: 'https://example.space.fast/mirror.jpg',
  };
  t.mock.method(globalThis, 'fetch', async (url) => {
    const source = new URL(url);
    assert.match(source.pathname, /\/wp-json\/wp\/v2\/posts$/);
    assert.equal(source.searchParams.get('per_page'), String(POST_LIMIT));
    assert.equal(source.searchParams.get('_embed'), '1');
    return Response.json([
      {
        ...story,
        _embedded: {
          author: [{ name: 'Sam', avatar_urls: { 48: '/avatar.png' } }],
          'wp:featuredmedia': [{ source_url: '/cover.jpg', alt_text: 'On the shore' }],
          'wp:term': [[{ taxonomy: 'category', name: 'News &amp; updates' }], [{ taxonomy: 'post_tag', name: 'Other' }]],
        },
      },
      { ...story, id: 2, slug: 'second' },
      { ...story, id: 3, slug: 'third', jetpack_featured_media_url: '' },
    ]);
  });

  const { getPosts } = await import('../src/lib/wp.ts');
  const [index, articles] = await Promise.all([getPosts(), getPosts()]);
  assert.equal(index, articles);
  const [post, mirror, plain] = index;
  assert.equal(post.title, 'Spacefast & WordPress');
  assert.equal(post.excerptHtml, '<p>Read on</p>');
  assert.equal(post.contentHtml, '<p>A <strong>story</strong>.</p>');
  assert.deepEqual(post.author, { name: 'Sam', avatar: '/avatar.png' });
  assert.deepEqual(post.categories, ['News & updates']);
  assert.deepEqual(post.image, { url: '/cover.jpg', alt: 'On the shore' });
  assert.equal(mirror.image.url, story.jetpack_featured_media_url);
  assert.equal(plain.image, undefined);
});

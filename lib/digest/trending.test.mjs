// Trending-strip parsers. Run: npm test.
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { parseGoogleTrendsRss, parseHnItem, parseGdeltArticles } from './trending.ts';

const RSS = `<?xml version="1.0"?><rss><channel>
<item><title>ukraine vs england</title><ht:approx_traffic>500+</ht:approx_traffic><link>https://trends.google.com/x</link></item>
<item><title>Tom &amp; Jerry</title><ht:approx_traffic>2000+</ht:approx_traffic><link>https://trends.google.com/y</link></item>
</channel></rss>`;

describe('parseGoogleTrendsRss', () => {
  it('extracts titles, traffic and unescapes entities', () => {
    const items = parseGoogleTrendsRss(RSS, 5);
    assert.equal(items.length, 2);
    assert.equal(items[0].title, 'ukraine vs england');
    assert.equal(items[0].meta, '500+ searches');
    assert.equal(items[1].title, 'Tom & Jerry');
  });

  it('returns nothing for garbage', () => {
    assert.deepEqual(parseGoogleTrendsRss('<html>nope</html>', 5), []);
  });
});

describe('parseHnItem', () => {
  it('shapes a story, rejects deleted/text posts', () => {
    assert.deepEqual(parseHnItem({ title: 'Big release', score: 412, url: 'https://example.com' }), {
      title: 'Big release', meta: '412 pts', url: 'https://example.com',
    });
    assert.equal(parseHnItem({ title: 'Ask HN: hi', score: 3 }), null);
    assert.equal(parseHnItem({ deleted: true, title: 'x', score: 9 }), null);
    assert.equal(parseHnItem(null), null);
  });
});

describe('parseGdeltArticles', () => {
  it('shapes articles and tolerates non-JSON payloads', () => {
    const body = JSON.stringify({ articles: [{ title: 'AI news', url: 'https://n.example/a', domain: 'n.example' }] });
    assert.deepEqual(parseGdeltArticles(body, 3), [{ title: 'AI news', meta: 'n.example', url: 'https://n.example/a' }]);
    assert.deepEqual(parseGdeltArticles('Please limit requests', 3), []);
  });
});

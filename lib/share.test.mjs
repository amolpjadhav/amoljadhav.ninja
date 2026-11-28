// Per-share OG cache-buster tokens. Run: npm test.
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { appendShareToken, mintShareToken, parseShareToken } from './share.ts';

describe('share tokens', () => {
  it('mints a short base36 token that passes validation', () => {
    assert.equal(mintShareToken(0), '0');
    assert.match(mintShareToken(1781390400000), /^[0-9a-z]{1,16}$/);
    assert.notEqual(mintShareToken(1000), mintShareToken(2000));
  });

  it('accepts only clean tokens from untrusted query strings', () => {
    assert.equal(parseShareToken('abc123'), 'abc123');
    assert.equal(parseShareToken(''), null);
    assert.equal(parseShareToken(null), null);
    assert.equal(parseShareToken(undefined), null);
    assert.equal(parseShareToken('a b'), null);
    assert.equal(parseShareToken('a/b'), null);
    assert.equal(parseShareToken('x'.repeat(17)), null);
  });

  it('appends the token, preserving existing params and fragments', () => {
    assert.equal(
      appendShareToken('https://amoljadhav.ai/blog/post', 't1'),
      'https://amoljadhav.ai/blog/post?v=t1'
    );
    assert.equal(
      appendShareToken('https://amoljadhav.ai/blog/post?quiz=1', 't1'),
      'https://amoljadhav.ai/blog/post?quiz=1&v=t1'
    );
    assert.equal(
      appendShareToken('https://amoljadhav.ai/blog/w?game=3#game-3', 't1'),
      'https://amoljadhav.ai/blog/w?game=3&v=t1#game-3'
    );
  });

  it('replaces a stale token instead of stacking a second one', () => {
    assert.equal(
      appendShareToken('https://amoljadhav.ai/blog/post?v=old', 'new'),
      'https://amoljadhav.ai/blog/post?v=new'
    );
  });

  it('leaves the URL untouched without a valid token', () => {
    const url = 'https://amoljadhav.ai/blog/post';
    assert.equal(appendShareToken(url, null), url);
    assert.equal(appendShareToken(url, ''), url);
    assert.equal(appendShareToken(url, 'bad token'), url);
  });
});

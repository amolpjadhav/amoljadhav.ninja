// Focused checks for the hero "New:" link destinations. Run: npm test.
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { INTERACTIVE_VERSIONS, heroNewHref } from './hero-new.ts';

describe('heroNewHref', () => {
  it('sends the TFT guide to the interactive version', () => {
    assert.equal(heroNewHref('tft-set-18-champion-guide'), '/tft/set-18');
  });

  it('falls back to the article page for ordinary posts', () => {
    assert.equal(heroNewHref('how-sleep-works'), '/blog/how-sleep-works');
    assert.equal(heroNewHref(''), '/blog/');
  });

  it('only maps to site-local paths', () => {
    for (const target of Object.values(INTERACTIVE_VERSIONS)) {
      assert.match(target, /^\//);
    }
  });
});

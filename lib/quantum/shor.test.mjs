// Shor toy demo (BigInt-verified). Run: npm test.
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { shorDemo, SHOR_DEMOS } from './shor.ts';

describe('shorDemo', () => {
  it('breaks 15 with a=7 exactly as the article shows', () => {
    const d = shorDemo(15, 7);
    assert.deepEqual(d.powers, [7, 4, 13, 1]);
    assert.equal(d.period, 4);
    assert.equal(d.halfPower, 4); // 7^2 mod 15
    assert.deepEqual([d.factorA, d.factorB].sort((x, y) => x - y), [3, 5]);
    assert.equal(d.works, true);
    assert.match(d.check, /3 x 5 = 15/);
  });

  it('every offered choice of a splits its N', () => {
    for (const demo of SHOR_DEMOS) {
      for (const a of demo.choices) {
        const d = shorDemo(demo.n, a);
        assert.equal(d.works, true, `N=${demo.n} a=${a}: ${d.check}`);
        assert.equal(d.factorA * d.factorB, demo.n);
      }
    }
  });
});

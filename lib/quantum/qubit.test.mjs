// Bit-vs-qubit widget logic. Run: npm test.
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { measureCoin, spinLifetimeMs } from './qubit.ts';

describe('measureCoin', () => {
  it('respects the mix and clamps out-of-range input', () => {
    assert.equal(measureCoin(50, 0.49), 'heads');
    assert.equal(measureCoin(50, 0.51), 'tails');
    assert.equal(measureCoin(100, 0.99), 'heads');
    assert.equal(measureCoin(0, 0.01), 'tails');
    assert.equal(measureCoin(150, 0.99), 'heads');
  });

  it('checking friends keep the spin alive much longer', () => {
    assert.ok(spinLifetimeMs(true) > spinLifetimeMs(false) * 5);
  });
});

// Multiply-vs-factor logic. Run: npm test.
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { SEMIPRIME, SEMIPRIME_FACTORS, isFactorGuess, dividesSemiprime } from './factor.ts';

describe('factor toy', () => {
  it('the semiprime really is the product of the two primes', () => {
    assert.equal(SEMIPRIME_FACTORS[0] * SEMIPRIME_FACTORS[1], SEMIPRIME);
    assert.equal(String(SEMIPRIME).length, 12);
  });

  it('accepts either factor and rejects everything else', () => {
    assert.equal(isFactorGuess(999_979), true);
    assert.equal(isFactorGuess(999_983), true);
    assert.equal(isFactorGuess(999_962_000_357), false);
    assert.equal(isFactorGuess(7), false);
    assert.equal(dividesSemiprime(SEMIPRIME), true);
    assert.equal(dividesSemiprime(1000), false);
  });
});

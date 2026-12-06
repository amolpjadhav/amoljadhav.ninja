// Riemann widget math. Run: npm test.
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { primesUpTo, primePi, gaussGuess, liIntegral, psiTrue, psiApprox, ZERO_GAMMAS } from './math.ts';

const primes100 = primesUpTo(100);
const primes1m = primesUpTo(1_000_000);

describe('primes and pi', () => {
  it('sieves and counts', () => {
    assert.deepEqual(primesUpTo(10), [2, 3, 5, 7]);
    assert.equal(primePi(primes1m, 100), 25);
    assert.equal(primePi(primes1m, 1_000_000), 78498);
  });

  it("Gauss's guesses bracket the truth the known way", () => {
    const pi = primePi(primes1m, 1_000_000);
    assert.ok(gaussGuess(1_000_000) < pi, 'x/ln x underestimates');
    assert.ok(liIntegral(1_000_000) > pi, 'Li overestimates at 1e6');
    assert.ok(Math.abs(liIntegral(100) - 30) < 2, `Li(100)=${liIntegral(100)}`);
  });
});

describe('psi: true vs built-from-zeros', () => {
  it('true psi tracks x (psi(100) near 94)', () => {
    const v = psiTrue(primes100, 100);
    assert.ok(v > 90 && v < 100, `psi(100)=${v}`);
  });

  it('more zeros get closer to the true staircase', () => {
    const truth = psiTrue(primes100, 60);
    const err = (k) => Math.abs(psiApprox(60, k) - truth);
    assert.ok(err(100) < err(10), `err100=${err(100)} err10=${err(10)}`);
    assert.ok(err(100) < err(1));
  });

  it('moving a zero off the line (pretend mode) makes it worse', () => {
    const truth = psiTrue(primes100, 60);
    const on = Math.abs(psiApprox(60, 50) - truth);
    const off = Math.abs(
      psiApprox(60, 50, { movedIndex: 0, movedRe: 0.85, exaggerate: 3 }) - truth
    );
    assert.ok(off > on, `off=${off} on=${on}`);
  });

  it('ships the first 100 published gammas', () => {
    assert.equal(ZERO_GAMMAS.length, 100);
    assert.ok(Math.abs(ZERO_GAMMAS[0] - 14.134725142) < 1e-9);
    assert.ok(ZERO_GAMMAS.every((g, i) => i === 0 || g > ZERO_GAMMAS[i - 1]));
  });
});

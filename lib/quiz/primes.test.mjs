// Primes bank integrity. Run: npm test.
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { primes } from './primes.ts';

describe('primes bank', () => {
  it('has 4 topics and 10 questions, all well-formed', () => {
    assert.equal(Object.keys(primes.topics).length, 4);
    assert.equal(primes.questions.length, 10);
    for (const q of primes.questions) {
      assert.ok(primes.topics[q.topic], `unknown topic ${q.topic}`);
      assert.ok(q.a.length >= 3, `needs 3+ options: ${q.q}`);
      assert.ok(q.ex.length > 20, `needs an explanation: ${q.q}`);
    }
  });
});

// Mosca-rule risk calculator. Run: npm test.
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { assessRisk } from './risk.ts';

describe('assessRisk (Mosca rule)', () => {
  it('flags the medical-records example as already late', () => {
    const r = assessRisk(25, 5, 15);
    assert.equal(r.total, 30);
    assert.equal(r.verdict, 'late');
    assert.match(r.headline, /Already late by 15 years/);
  });

  it('calls a small margin tight and a large one ok', () => {
    assert.equal(assessRisk(5, 2, 10).verdict, 'tight');
    assert.equal(assessRisk(2, 1, 25).verdict, 'ok');
    assert.equal(assessRisk(0, 0, 5).margin, 5);
  });
});

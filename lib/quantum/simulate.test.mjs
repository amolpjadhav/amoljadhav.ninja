// Break-year simulator. Run: npm test.
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { simulate, SIM_TARGETS } from './simulate.ts';

const ecc = SIM_TARGETS[0];

describe('simulate', () => {
  it('breaks ECC around 2034-2035 on yearly doublings with no math help', () => {
    const { breakYear } = simulate({ target: ecc, physicalDoublingMonths: 12, logicalDoublingMonths: 12, requirementDropPctPerYear: 0 });
    assert.ok(breakYear !== null && breakYear > 2034 && breakYear < 2035.5, `got ${breakYear}`);
  });

  it('faster math (requirement drop) and faster hardware both pull the date earlier', () => {
    const base = simulate({ target: ecc, physicalDoublingMonths: 12, logicalDoublingMonths: 12, requirementDropPctPerYear: 0 }).breakYear;
    const mathHelp = simulate({ target: ecc, physicalDoublingMonths: 12, logicalDoublingMonths: 12, requirementDropPctPerYear: 10 }).breakYear;
    const fastHw = simulate({ target: ecc, physicalDoublingMonths: 6, logicalDoublingMonths: 6, requirementDropPctPerYear: 0 }).breakYear;
    assert.ok(mathHelp !== null && base !== null && mathHelp < base);
    assert.ok(fastHw !== null && fastHw < mathHelp);
  });

  it('never breaks on a stopped clock', () => {
    const { breakYear } = simulate({ target: ecc, physicalDoublingMonths: 100000, logicalDoublingMonths: 100000, requirementDropPctPerYear: 0 });
    assert.equal(breakYear, null);
  });

  it('the logical requirement can be the binding one', () => {
    // Physical races ahead; logical crawls -> break waits for logical.
    const { breakYear, points } = simulate({ target: ecc, physicalDoublingMonths: 6, logicalDoublingMonths: 36, requirementDropPctPerYear: 0 });
    assert.ok(breakYear !== null && breakYear > 2045, `got ${breakYear}`);
    assert.ok(points[points.length - 1].physical > 500_000);
  });
});

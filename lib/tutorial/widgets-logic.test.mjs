// Tutorial widget logic. Run: npm test.
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { needAgentLevel, multiAgentCost, MEMORY_FACTS } from './widgets-logic.ts';

describe('needAgentLevel', () => {
  it('routes fixed, tool-less tasks to a single prompt', () => {
    assert.equal(needAgentLevel([true, false, false, false, false]).level, 'single prompt');
  });

  it('routes fixed steps with tools to a pipeline', () => {
    assert.equal(needAgentLevel([true, true, false, false, true]).level, 'pipeline');
  });

  it('routes full model judgment to an agent, but caps it when errors are costly', () => {
    assert.equal(needAgentLevel([false, true, true, true, false]).level, 'agent');
    assert.equal(needAgentLevel([false, true, true, true, true]).level, 'workflow');
  });
});

describe('multiAgentCost', () => {
  it('scales tokens, cost and failure with agent count', () => {
    const one = multiAgentCost({ agents: 1, stepsPerAgent: 10, tokensPerStep: 2000, pricePerMillion: 5 });
    assert.equal(one.totalTokens, 20000);
    assert.equal(one.costUsd, 0.1);
    const four = multiAgentCost({ agents: 4, stepsPerAgent: 10, tokensPerStep: 2000, pricePerMillion: 5 });
    assert.ok(four.totalTokens > one.totalTokens * 4); // overhead
    assert.ok(four.allSucceedPct < one.allSucceedPct);
  });

  it('has 8 memory facts, two of each kind', () => {
    assert.equal(MEMORY_FACTS.length, 8);
    const kinds = MEMORY_FACTS.map((f) => f[1]).sort();
    assert.deepEqual(kinds, ['episodic', 'episodic', 'procedural', 'procedural', 'semantic', 'semantic', 'working', 'working']);
  });
});

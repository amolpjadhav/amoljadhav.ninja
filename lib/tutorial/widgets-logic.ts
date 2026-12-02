// Pure logic for the tutorial widgets (kept out of the components so
// node --test can exercise it).

export type AutonomyLevel = 'single prompt' | 'pipeline' | 'workflow' | 'agent';

/**
 * "Do you need an agent?" — five yes/no answers mapped to the least
 * autonomy that solves the problem. Each answer scores 0 (fixed is fine)
 * or 1 (needs model judgment); two safety answers can cap the result.
 * answers: [stepsKnownInAdvance, needsTools, stepsDependOnResults,
 *           openEndedStopping, wrongActionIsCostly]
 */
export function needAgentLevel(answers: boolean[]): { level: AutonomyLevel; score: number; reason: string } {
  const [stepsKnown, needsTools, dependent, openEnded, costly] = answers;
  let score = 0;
  if (!stepsKnown) score += 1;
  if (needsTools) score += 1;
  if (dependent) score += 1;
  if (openEnded) score += 1;
  // Costly wrong actions argue against free-running autonomy no matter what.
  if (score >= 3 && !costly) return { level: 'agent', score, reason: 'Steps, tools and stopping are all model decisions — build the loop, with limits.' };
  if (score >= 3 && costly) return { level: 'workflow', score, reason: 'The shape begs for an agent, but a wrong autonomous action is expensive — use a workflow with human approval at the risky step.' };
  if (score === 2) return { level: 'workflow', score, reason: 'Some judgment is needed, but the overall shape is fixed — a workflow pattern (routing, chaining, orchestrator-workers) fits.' };
  if (score === 1) return { level: needsTools ? 'pipeline' : 'single prompt', score, reason: needsTools ? 'Fixed steps with one tool call: a small pipeline you can test end to end.' : 'One well-built prompt with structured output. Anything more is machinery without a job.' };
  return { level: 'single prompt', score, reason: 'Fixed steps, no tools, clear stop: a single prompt. Spend the effort on the prompt and an eval.' };
}

/** Memory sorter facts: [text, correct kind]. */
export const MEMORY_FACTS: [string, 'working' | 'episodic' | 'semantic' | 'procedural'][] = [
  ['The user\'s question from two minutes ago, still in the prompt', 'working'],
  ['Yesterday the user asked for a summary and preferred it shorter', 'episodic'],
  ['The company\'s fiscal year ends in March', 'semantic'],
  ['How to file an expense: open the form, attach receipts, submit', 'procedural'],
  ['The tool result the agent is about to act on right now', 'working'],
  ['Last week a search with different keywords found the right document', 'episodic'],
  ['Paris is the capital of France', 'semantic'],
  ['The steps this agent uses to triage a support inbox', 'procedural'],
];

/**
 * Multi-agent cost sketch. Every agent-step is assumed to succeed with
 * probability stepSuccess (default 0.95); coordination overhead grows
 * 15% per extra agent. All assumptions are stated in the widget caption.
 */
export function multiAgentCost(opts: {
  agents: number;
  stepsPerAgent: number;
  tokensPerStep: number;
  pricePerMillion: number;
  stepSuccess?: number;
}): { totalTokens: number; costUsd: number; allSucceedPct: number; overheadFactor: number } {
  const stepSuccess = opts.stepSuccess ?? 0.95;
  const overheadFactor = 1 + 0.15 * Math.max(0, opts.agents - 1);
  const totalTokens = Math.round(opts.agents * opts.stepsPerAgent * opts.tokensPerStep * overheadFactor);
  const costUsd = (totalTokens / 1_000_000) * opts.pricePerMillion;
  const allSucceedPct = Math.pow(stepSuccess, opts.agents * opts.stepsPerAgent) * 100;
  return { totalTokens, costUsd, allSucceedPct, overheadFactor };
}

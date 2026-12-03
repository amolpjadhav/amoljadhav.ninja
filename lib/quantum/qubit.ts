// Toy model behind the bit-vs-qubit explainer widget. Pure so the
// measurement outcome can be tested with a seeded random source.

/** Look at a spinning coin: heads with probability headsPct (0..100). */
export function measureCoin(headsPct: number, rand: number): 'heads' | 'tails' {
  const p = Math.min(100, Math.max(0, headsPct)) / 100;
  return rand < p ? 'heads' : 'tails';
}

/**
 * How long one spinning coin keeps spinning before it falls over, in ms.
 * Alone it falls fast; with checking friends (error correction) the
 * group keeps each other spinning far longer.
 */
export function spinLifetimeMs(withFriends: boolean): number {
  return withFriends ? 30_000 : 2_500;
}

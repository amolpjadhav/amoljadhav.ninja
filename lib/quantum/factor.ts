// Multiply-vs-factor toy for the post-quantum article. Multiplying two
// primes is instant; finding them again from the product is the RSA
// puzzle. The 12-digit semiprime below is small enough for a browser to
// verify a guess, big enough that guessing feels hopeless.

export const SEMIPRIME = 999_962_000_357; // 999983 x 999979
export const SEMIPRIME_FACTORS: [number, number] = [999_979, 999_983];

/** True when `guess` is one of the two prime factors. */
export function isFactorGuess(guess: number): boolean {
  return guess === SEMIPRIME_FACTORS[0] || guess === SEMIPRIME_FACTORS[1];
}

/** Divisibility check for any guess (so near misses get honest feedback). */
export function dividesSemiprime(guess: number): boolean {
  return Number.isInteger(guess) && guess > 1 && SEMIPRIME % guess === 0;
}

// "Break 15 like Shor" — the honest toy version of Shor's factoring
// trick, computed with BigInt so every step can be verified on screen:
//   1. Pick a (not sharing a factor with N). List a^1, a^2, ... mod N.
//   2. The list repeats with some period r. A quantum computer finds r
//      fast, even when N has 617 digits; normal computers cannot.
//   3. If r is even and a^(r/2) is not -1 mod N, then
//      gcd(a^(r/2) - 1, N) and gcd(a^(r/2) + 1, N) split N.

function bgcd(a: bigint, b: bigint): bigint {
  let x = a < BigInt(0) ? -a : a;
  let y = b < BigInt(0) ? -b : b;
  while (y !== BigInt(0)) {
    const t = x % y;
    x = y;
    y = t;
  }
  return x;
}

export interface ShorDemo {
  n: number;
  a: number;
  powers: number[]; // a^1..a^period mod N, ending back at 1
  period: number;
  halfPower: number; // a^(r/2) mod N
  halfExact: string; // a^(r/2) as an exact integer (small in this toy)
  factorA: number; // gcd(halfPower - 1, N)
  factorB: number; // gcd(halfPower + 1, N)
  works: boolean; // true when two nontrivial factors fall out
  check: string; // one-line verification, e.g. "3 x 5 = 15, and 7^4 mod 15 = 1"
}

/** Demo numbers with small, guaranteed-friendly periods. */
export const SHOR_DEMOS: { n: number; defaultA: number; choices: number[] }[] = [
  { n: 15, defaultA: 7, choices: [2, 4, 7, 8, 11, 13] },
  { n: 21, defaultA: 2, choices: [2, 8, 10, 11, 13, 19] },
  { n: 35, defaultA: 2, choices: [2, 3, 4, 6, 8, 9] },
];

export function shorDemo(n: number, a: number): ShorDemo {
  const N = BigInt(n);
  const A = BigInt(a);
  const powers: number[] = [];
  let cur = BigInt(1);
  // Walk a^1, a^2, ... until we are back at 1 (the period) or give up.
  for (let i = 0; i < 200; i++) {
    cur = (cur * A) % N;
    powers.push(Number(cur));
    if (cur === BigInt(1)) break;
  }
  const period = powers.length;
  const foundOne = powers[powers.length - 1] === 1;
  let halfPower = 0;
  let halfExact = '0';
  let factorA = 1;
  let factorB = 1;
  let works = false;
  if (foundOne && period % 2 === 0) {
    let half = BigInt(1);
    for (let i = 0; i < period / 2; i++) half = (half * A) % N;
    halfPower = Number(half);
    halfExact = (A ** BigInt(period / 2)).toString();
    if (half !== N - BigInt(1)) {
      factorA = Number(bgcd(half - BigInt(1), N));
      factorB = Number(bgcd(half + BigInt(1), N));
      works = factorA > 1 && factorB > 1 && factorA * factorB === n && factorA !== n && factorB !== n;
    }
  }
  const check = works
    ? `${factorA} x ${factorB} = ${n}, and ${a}^${period} mod ${n} = 1 (the pattern repeats every ${period})`
    : `pattern length ${period} does not split ${n} — pick another starting number`;
  return { n, a, powers, period, halfPower, halfExact, factorA, factorB, works, check };
}

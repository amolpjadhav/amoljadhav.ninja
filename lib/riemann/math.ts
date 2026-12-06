// Prime and zeta math for the Riemann article widgets. Everything here
// is computed honestly in the browser: pi(x) by sieve, Li(x) by numeric
// integration, psi(x) exactly from primes, and the explicit-formula
// approximation from Odlyzko's published zero table (gammas.ts).

// First 100 zero heights (gammas), Odlyzko's published table — see Sources.
export const ZERO_GAMMAS: number[] = [
  14.134725142, 21.022039639, 25.010857580, 30.424876126, 32.935061588,
  37.586178159, 40.918719012, 43.327073281, 48.005150881, 49.773832478,
  52.970321478, 56.446247697, 59.347044003, 60.831778525, 65.112544048,
  67.079810529, 69.546401711, 72.067157674, 75.704690699, 77.144840069,
  79.337375020, 82.910380854, 84.735492981, 87.425274613, 88.809111208,
  92.491899271, 94.651344041, 95.870634228, 98.831194218, 101.317851006,
  103.725538040, 105.446623052, 107.168611184, 111.029535543, 111.874659177,
  114.320220915, 116.226680321, 118.790782866, 121.370125002, 122.946829294,
  124.256818554, 127.516683880, 129.578704200, 131.087688531, 133.497737203,
  134.756509753, 138.116042055, 139.736208952, 141.123707404, 143.111845808,
  146.000982487, 147.422765343, 150.053520421, 150.925257612, 153.024693811,
  156.112909294, 157.597591818, 158.849988171, 161.188964138, 163.030709687,
  165.537069188, 167.184439978, 169.094515416, 169.911976479, 173.411536520,
  174.754191523, 176.441434298, 178.377407776, 179.916484020, 182.207078484,
  184.874467848, 185.598783678, 187.228922584, 189.416158656, 192.026656361,
  193.079726604, 195.265396680, 196.876481841, 198.015309676, 201.264751944,
  202.493594514, 204.189671803, 205.394697202, 207.906258888, 209.576509717,
  211.690862595, 213.347919360, 214.547044783, 216.169538508, 219.067596349,
  220.714918839, 221.430705555, 224.007000255, 224.983324670, 227.421444280,
  229.337413306, 231.250188700, 231.987235253, 233.693404179, 236.524229666,
];

/** Sieve of Eratosthenes: all primes <= n. */
export function primesUpTo(n: number): number[] {
  if (n < 2) return [];
  const sieve = new Uint8Array(n + 1).fill(1);
  sieve[0] = 0;
  sieve[1] = 0;
  for (let p = 2; p * p <= n; p++) {
    if (sieve[p]) for (let m = p * p; m <= n; m += p) sieve[m] = 0;
  }
  const out: number[] = [];
  for (let i = 2; i <= n; i++) if (sieve[i]) out.push(i);
  return out;
}

/** pi(x): how many primes are <= x (primes precomputed to cover x). */
export function primePi(primes: number[], x: number): number {
  let lo = 0;
  let hi = primes.length;
  while (lo < hi) {
    const mid = (lo + hi) >> 1;
    if (primes[mid] <= x) lo = mid + 1;
    else hi = mid;
  }
  return lo;
}

/** Gauss's smooth guess N / ln N. */
export function gaussGuess(x: number): number {
  return x <= 1 ? 0 : x / Math.log(x);
}

/**
 * Li(x) = integral from 2 to x of dt / ln t, by Simpson's rule on a
 * log-spaced grid. Accurate to well under 1 for x up to 10^6.
 */
export function liIntegral(x: number): number {
  if (x <= 2) return 0;
  const steps = 4000;
  const a = Math.log(2);
  const b = Math.log(x);
  const h = (b - a) / steps;
  let sum = 0;
  for (let i = 0; i <= steps; i++) {
    const t = Math.exp(a + i * h);
    const f = t / Math.log(t); // dt integrand after substitution t=e^u: e^u/u du
    const w = i === 0 || i === steps ? 1 : i % 2 === 0 ? 2 : 4;
    sum += w * f;
  }
  return (h / 3) * sum;
}

/** True Chebyshev psi(x): sum of ln p over prime powers p^k <= x. */
export function psiTrue(primes: number[], x: number): number {
  let sum = 0;
  for (const p of primes) {
    if (p > x) break;
    let pk = p;
    while (pk <= x) {
      sum += Math.log(p);
      if (pk > x / p) break;
      pk *= p;
    }
  }
  return sum;
}

/**
 * Explicit-formula approximation with the first `zeroCount` zeros, all on
 * the critical line (rho = 1/2 + i*gamma):
 *   psi0(x) ~= x - sum_rho x^rho / rho - ln(2pi) - (1/2) ln(1 - x^-2)
 * Each conjugate pair contributes 2*Re(x^rho / rho).
 * `movedGamma`/`movedRe`/`exaggerate` power Widget D's "pretend" mode:
 * one zero dragged off the line, its wave amplified — illustration only.
 */
export function psiApprox(
  x: number,
  zeroCount: number,
  opts?: { movedIndex?: number; movedRe?: number; exaggerate?: number }
): number {
  let sum = 0;
  const count = Math.min(zeroCount, ZERO_GAMMAS.length);
  for (let i = 0; i < count; i++) {
    const gamma = ZERO_GAMMAS[i];
    const re = opts?.movedIndex === i ? (opts.movedRe ?? 0.5) : 0.5;
    const amp = opts?.movedIndex === i ? (opts.exaggerate ?? 1) : 1;
    // x^rho / rho with rho = re + i*gamma:
    // x^rho = x^re * (cos(gamma ln x) + i sin(gamma ln x)); divide by rho.
    const lnx = Math.log(x);
    const mag = Math.pow(x, re);
    const cos = Math.cos(gamma * lnx);
    const sin = Math.sin(gamma * lnx);
    const denom = re * re + gamma * gamma;
    const realPart = (mag * (cos * re + sin * gamma)) / denom;
    sum += amp * 2 * realPart;
  }
  return x - sum - Math.log(2 * Math.PI) - 0.5 * Math.log(1 - Math.pow(x, -2));
}

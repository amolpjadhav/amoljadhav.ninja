import type { QuizCategory } from './types';

// Primes deck — drills "The Riemann Hypothesis, Explained Like You're 10".
// First option in "a" is always the correct one (shuffled at display).
export const primes: QuizCategory = {
  id: 'primes',
  title: 'Primes',
  emoji: '🧱',
  accent: '#FF9F0A',
  description: 'Prime bricks, the prime staircase, and Riemann\'s secret song.',
  source: 'The Riemann Hypothesis, Explained Like You\'re 10',
  topicLabel: 'idea',
  legacyStorageKey: 'primes-quiz.v1',
  topics: {
    bricks: { name: 'Prime bricks', short: 'Primes are the LEGO bricks every number is built from.' },
    pattern: { name: 'The pattern', short: 'From far away primes follow a smooth guess — up close, never exactly.' },
    song: { name: 'The secret song', short: 'Riemann built the prime staircase out of hidden notes (zeros).' },
    prize: { name: 'The prize', short: 'A million dollars, 160+ years, and trillions of checked notes.' },
  },
  questions: [
    {
      topic: 'bricks',
      q: 'Which of these is prime?',
      a: ['7', '9', '15', '21'],
      ex: '7 cannot be split into smaller whole-number bricks. 9 = 3×3, 15 = 3×5, 21 = 3×7.',
    },
    {
      topic: 'bricks',
      q: 'Why is 1 not prime?',
      a: [
        'Because then every number would have many LEGO recipes (12 = 1×2×2×3, or 1×1×2×2×3, …)',
        'Because 1 is too small to count',
        'Because mathematicians voted against it',
        'Because 1 is an odd number',
      ],
      ex: 'If 1 were a brick, you could add it forever — every number would have endless recipes instead of one.',
    },
    {
      topic: 'bricks',
      q: '12 as LEGO bricks is…',
      a: ['2 × 2 × 3', '3 × 4', '2 × 6', '12 × 1'],
      ex: 'Break 12 down until every piece is prime: 12 = 2×6 = 2×2×3. Every number has exactly one such recipe.',
    },
    {
      topic: 'pattern',
      q: 'Near 1,000,000, about how common are primes?',
      a: ['About 1 in 14 numbers', 'About 1 in 2 numbers', 'About 1 in 100 numbers', 'Nobody has counted them'],
      ex: 'Roughly 1 in (2.3 × number of digits). A million has 6 digits… times 2.3 is about 14. Gauss spotted this as a teenager.',
    },
    {
      topic: 'pattern',
      q: 'Can anyone predict exactly where the next prime is?',
      a: ['No — the pattern is only smooth from far away', 'Yes — just add 2 each time', 'Yes — primes follow the times tables', 'Yes, with a big enough calculator'],
      ex: 'Gaps jump around: 89 to 97 is a gap of 8 with no warning. The smooth guess is close but always a little off.',
    },
    {
      topic: 'song',
      q: 'In the song picture, what is a "zero"?',
      a: [
        'One hidden note; adding enough notes rebuilds the prime staircase',
        'A prime that equals zero',
        'A gap with no primes in it',
        'The sound a computer makes when it finishes',
      ],
      ex: 'Riemann found the "off by" part of the prime guess is built from waves — each wave comes from a number called a zero.',
    },
    {
      topic: 'song',
      q: 'The Riemann Hypothesis says every note (zero)…',
      a: [
        'sits exactly on one straight line (real part 1/2)',
        'is a prime number',
        'has been found by a computer',
        'sounds the same note',
      ],
      ex: 'All on the same string: if true, the primes are as tidy and predictable-in-pattern as they could possibly be.',
    },
    {
      topic: 'prize',
      q: 'How many of the first zeros have computers checked, and how many were off the line?',
      a: ['Over 12 trillion checked; zero off the line', 'About a million; three were off', 'Nobody has checked any', 'All of them — the proof is done'],
      ex: 'Platt and Trudgian (2021) rigorously checked the first 12,363,153,437,138 zeros. All on the line — but infinitely many remain, so it is still not a proof.',
    },
    {
      topic: 'prize',
      q: 'If someone proved the Riemann Hypothesis tomorrow, what happens to internet security?',
      a: [
        'Nothing breaks — tidy primes do not reveal the two primes inside a lock',
        'Every password stops working',
        'Bitcoin becomes worthless overnight',
        'All encrypted messages open at once',
      ],
      ex: 'The hypothesis is about the pattern of all primes, not about finding the specific two inside one 617-digit lock. That stays hard.',
    },
    {
      topic: 'prize',
      q: 'The one Millennium Prize problem that has been solved was…',
      a: [
        'The Poincaré conjecture — and Perelman turned down the $1 million',
        'The Riemann Hypothesis, in 2003',
        'P vs NP, last year',
        'None of them, ever',
      ],
      ex: 'Grigori Perelman solved the Poincaré conjecture and declined both the prize money and the Fields Medal.',
    },
  ],
};

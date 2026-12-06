# The Riemann Hypothesis, Explained Like You're 10

Category: Curiosity

---

> **TL;DR** — Primes are the building blocks of numbers. They seem to appear randomly. Riemann found hidden "notes" behind them — and guessed they all line up perfectly. Nobody has proved it yet.

### What is a prime?

**A prime is a number that cannot be split into smaller whole-number pieces.**

Think of numbers as LEGO creations. The number 12 is built from bricks: 12 = 2 × 2 × 3. Break it down far enough and every number is made of primes — the bricks themselves. 7 is a brick: nothing smaller builds it.

1 is not a brick. If 1 counted, every number would have endless recipes (12 = 1 × 2 × 2 × 3, or 1 × 1 × 2 × 2 × 3, or…) — and the one-recipe-per-number magic would break.

<div data-widget="prime-sieve"></div>

### Primes look random

**From up close, nobody can say where the next prime will land.**

The primes start friendly: 2, 3, 5, 7, 11, 13. Then the gaps jump around. After 89, the next prime is 97 — a gap of 8, with no warning. Some primes arrive as twins, like 11 and 13, holding hands. Others leave long empty stretches.

There is no rule that tells you the exact next prime. You have to go and look.

### But from far away, there's a pattern

**Zoom out, and the random-looking primes follow a smooth guess — almost.**

Count the primes up to a number and a pattern shows itself. Near 10, about 1 in 2 or 3 numbers is prime (the formula's estimate is 1 in 2.3). Near a million, only about 1 in every 14. The bigger the numbers, the rarer primes get — by a rule of thumb, about 1 in (2.3 × the number of digits).

A teenager noticed this in the 1790s: Carl Friedrich Gauss, who grew up to be one of the greatest mathematicians ever. He counted primes in tables as a kid, for fun.

<div data-widget="prime-staircase"></div>

The guess is always close but never exact — and how far off it is turns out to be the whole mystery.

### Riemann's secret song

**In 1859, one man found music hiding inside the primes.**

Bernhard Riemann wrote a short paper — just 8 pages — with a long German title that means "On the Number of Primes Less Than a Given Magnitude." Inside it was an idea nobody had seen before.

The "off by" part of Gauss's guess, Riemann showed, can be built out of waves — like a song built from notes. Each note is a special number (grown-ups call it a **zero** — in this article, just a note). Add enough notes, in the right mix, and the waves trace the real prime staircase step for step.

<div data-widget="build-primes-music"></div>

### The hypothesis

**Riemann guessed every note sits on one straight line. That guess is the hypothesis.**

Picture a guitar with one string. Every note Riemann found is played on that same string — in math terms, every zero has real part exactly 1/2, on a line called the critical line.

<div data-widget="off-the-line"></div>

If Riemann is right, the primes are as tidy as they could possibly be. If one note is off the line, the primes are messier than we think.

### How do we know it's probably true?

**Computers have checked trillions of notes, and every single one is on the line.**

In 2021, two mathematicians, Dave Platt and Tim Trudgian, used computers to check more than 12 trillion notes — every one sat exactly on the line.

*The exact count, for the grown-ups: the first 12,363,153,437,138 notes, checked up to height 3 × 10^12. ([paper](https://doi.org/10.1112/blms.12460))*

But checking is not proving. There are infinitely many notes. Checking that every swan you have ever seen is white does not prove all swans are white — it only takes one black swan, far away, to break the guess.

### Why does it matter?

**Hundreds of other results in math begin with the words "If the Riemann Hypothesis is true…"**

That makes the hypothesis a foundation under a whole house of mathematics — a foundation nobody has finished inspecting. If it cracked, many results would need re-checking, even though most mathematicians expect it to hold.

It also matters closer to home: primes are the bricks inside the locks that keep your messages safe online (see [The Post-Quantum Era](/blog/post-quantum-era-explained) for those locks, and what could threaten them).

> **Misconception check — would solving it break internet security? No.** Knowing that primes are tidy in general does not tell anyone the two specific primes hiding inside one specific lock. The pattern of all primes and the secret inside your padlock are different problems. Nothing about a proof would make locks easier to pick.

### The prize

**The banner at the top has the headline version; here is the short recap.**

In 2000, the Clay Mathematics Institute put $1,000,000 on each of seven famous unsolved problems. Only one has ever been solved: the Poincaré problem, by Grigori Perelman — who then turned down the money (and the Fields Medal, math's biggest medal). This one is still on the board, unsolved as of December 2026. ([Clay Mathematics Institute](https://www.claymath.org/millennium-problems/))

<details id="grown-up-corner">
<summary>Grown-up corner — the real math</summary>

Grown-ups: here's the same story in real math. Kids — skip to the quiz.

The **zeta function** is ζ(s) = 1 + 1/2^s + 1/3^s + 1/4^s + …, first for values of s where the sum settles down. In plain English: it is a machine that adds up a shrinking list of fractions, and primes are hidden inside it. Euler showed it secretly contains the primes: ζ(s) equals the product over all primes p of 1/(1 − p^(−s)) — every prime is a factor, which is why a function about adding can know about multiplication's bricks.

Riemann's leap was **analytic continuation**: the formula above only converges for Re(s) > 1, but the function it defines can be extended — uniquely and smoothly — to every s except s = 1. The extended function has easy zeros at −2, −4, −6, … (the *trivial* zeros) and mysterious ones inside the **critical strip**, 0 < Re(s) < 1. The **critical line** is Re(s) = 1/2, through the strip's middle.

**The Riemann Hypothesis, precisely:** every non-trivial zero of ζ(s) has real part exactly 1/2.

Why it controls the primes: through the explicit formula (Widget C is its Chebyshev ψ form), each zero contributes a wave to the prime-counting error. Zeros on the line keep those waves as small and orderly as possible; equivalently, RH holds if and only if the prime counting error π(x) − Li(x) stays within about √x · log x — the tidiest error the primes could have. In plain English: the guess in the staircase widget is never off by more than about the square root of the number you counted to. A zero off the line would force a proportionally larger error term, which is what Widget D exaggerates.

The banner's picture, in grown-up terms: the left-right position of a zero is its real part, and that sets how fast its wave grows — roughly like x raised to the real part. On the line every wave grows like √x, the smallest possible error. Zeros come in mirror pairs around ½, so leaving the line always makes one of the pair louder.

</details>

### Sources

- Riemann, B. (1859). "Ueber die Anzahl der Primzahlen unter einer gegebenen Grösse." Monatsberichte der Berliner Akademie, November 1859. The 8-page paper that started it.
- [Clay Mathematics Institute — Millennium Prize Problems](https://www.claymath.org/millennium-problems/): the $1,000,000 prize (2000); six of seven still unsolved, including this one.
- Platt, D. & Trudgian, T. (2021). "The Riemann hypothesis is true up to 3 × 10^12." Bulletin of the London Mathematical Society 53(3), 792–797. [doi:10.1112/blms.12460](https://doi.org/10.1112/blms.12460) — first 12,363,153,437,138 zeros verified on the line.
- Zero heights used in Widget C: [Andrew Odlyzko's zeta zero tables (zeros1)](https://www-users.cse.umn.edu/~odlyzko/zeta_tables/zeros1), University of Minnesota — the first 100 non-trivial zero heights, as published.
- Prime Number Theorem background (Gauss's teenage prime counts and the 1/(2.3 × digits) rule of thumb, i.e. 1/ln x density): standard history, e.g. Gauss's 1849 letter to Encke describing his 1790s counts.
- Related on this site: [The Post-Quantum Era](/blog/post-quantum-era-explained) (the locks primes protect), [Hashing 101](/blog/hashing-101-from-passwords-to-blockchain), and the [Primes quiz deck](/quiz/primes).

Maybe the person who finally proves it is reading this right now.

*This is a mathematics explainer. Widget D is an exaggerated illustration, labeled as such in the widget; every other number on this page is computed or cited.*

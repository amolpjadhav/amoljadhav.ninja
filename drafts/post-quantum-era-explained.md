# The Post-Quantum Era: What It Would Really Take to Break Today's Encryption

Category: AI

---

**What it would take to break today's internet locks**

A normal computer thinks with light switches: on or off. A quantum computer thinks with spinning coins — a bit of heads and a bit of tails at the same time, until you look. One coin falls over almost at once, so the machine groups thousands together to keep checking each other. Those coins are qubits.

- **RSA-2048** (older HTTPS, signatures). Puzzle: find the 2 hidden primes inside a 617-digit number. Normal computers: ~630,000 years with a billion processors. Quantum needs: ~1,400 error-corrected qubits (Gidney, 2025). Breaking it gets you: read recorded traffic, forge signatures.
- **ECC-256** (most HTTPS, Bitcoin). Puzzle: find the secret multiplier on a curve. Normal computers: ~700x the age of the universe. Quantum needs: ~1,200 error-corrected qubits (Google, 2026). Breaking it gets you: read recorded HTTPS, spend coins from exposed Bitcoin addresses.

**How far along are we?** Physical qubits: 2,310 of ~500,000 (0.5%). Error-corrected qubits: 8 of ~1,200 (0.7%). If machines doubled every 1–2 years: ~8–18 years — a scenario, not a forecast. Or: find a shortcut in the math — no new machine needed; this week an AI found one for the new locks, but only at key sizes nobody uses. The new locks (ML-KEM) are built to survive even that machine: ~10^29 years for a normal computer, still out of reach for a quantum one.

### What is a lock?

Two kinds of lock protect almost everything online:

- **Shared-key (AES):** you and a friend hold the same key. It scrambles the actual data, fast.
- **Public-key (RSA, ECC):** anyone can snap the padlock shut, but only you can open it. It delivers the AES key to a stranger safely, and proves who sent a message (a signature).

<svg viewBox="0 0 640 120" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="How one HTTPS visit works in three steps" style="width:100%;height:auto;background:rgba(0,0,0,0.3);border:1px solid rgba(255,255,255,0.12);border-radius:8px">
  <rect x="10" y="30" width="180" height="60" rx="8" fill="none" stroke="#5b9bf5" stroke-width="1.5"/>
  <text x="100" y="55" text-anchor="middle" fill="#f5f2ea" font-size="13" font-family="monospace">1 · Agree a key</text>
  <text x="100" y="75" text-anchor="middle" fill="#9aa0a3" font-size="11" font-family="monospace">ECC today · ML-KEM newer</text>
  <text x="205" y="65" fill="#e5c07b" font-size="16">→</text>
  <rect x="230" y="30" width="180" height="60" rx="8" fill="none" stroke="#9ec49a" stroke-width="1.5"/>
  <text x="320" y="55" text-anchor="middle" fill="#f5f2ea" font-size="13" font-family="monospace">2 · AES scrambles</text>
  <text x="320" y="75" text-anchor="middle" fill="#9aa0a3" font-size="11" font-family="monospace">everything after that</text>
  <text x="425" y="65" fill="#e5c07b" font-size="16">→</text>
  <rect x="450" y="30" width="180" height="60" rx="8" fill="none" stroke="#e5c07b" stroke-width="1.5"/>
  <text x="540" y="55" text-anchor="middle" fill="#f5f2ea" font-size="13" font-family="monospace">3 · Signatures</text>
  <text x="540" y="75" text-anchor="middle" fill="#9aa0a3" font-size="11" font-family="monospace">prove the site is real</text>
</svg>

Break step 1 later, and you get the AES key it delivered. Then step 2 opens too. That is why attackers aim at step 1.

### Lock #1: RSA

Multiplying is easy: 7 × 13 = 91. Going backward is hard: given 91, find the two numbers. At 91 you can guess. At 617 digits, guessing is hopeless.

RSA is that trick, used as a lock. The world record for undoing it is a 250-digit number, broken in 2020 with about 2,700 core-years (one processor running one year, times 2,700). Your bank's version, RSA-2048, has 617 digits. The math for how fast the difficulty grows says it would take about 630,000 years even with a billion processors. Our calculation, from that record:

<details>
<summary>Show the math</summary>

The factoring method is called the number field sieve. Its cost grows as L = exp( (64/9)^(1/3) · (ln n)^(1/3) · (ln ln n)^(2/3) ). Compare that cost at 250 digits and at 617 digits: the big one is about 2.3 × 10^11 times harder. Then 2,700 core-years × 2.3 × 10^11 ≈ 6.3 × 10^14 core-years. Split across a billion processors: about 630,000 years.

</details>

### Lock #2: ECC

ECC is the same idea with a different puzzle: instead of factoring, you must undo a walk along a twisted curve (the technical name is the elliptic-curve discrete log problem).

Most websites and Bitcoin use it because its keys are short. For normal computers it is even harder than RSA: undoing it takes about 700× the age of the universe. For normal computers, this lock simply holds.

### What a quantum computer does differently

A quantum computer stores information in qubits, which can be set up so wrong answers cancel each other out and the right pattern stands out. That works for a few special puzzles — including the two locks above.

- **Physical qubits** are the raw hardware units. They are noisy and forget quickly.
- **Error-corrected (logical) qubits** are reliable ones, made by grouping many physical qubits so they correct each other's mistakes.

<div data-widget="qubit-explainer"></div>

In 1994, Peter Shor showed that such a machine can find a hidden repeating pattern in a giant number very fast — and that pattern is the skeleton key for both RSA and ECC. Try the small version yourself:

<div data-widget="shor-demo"></div>

### How far along are we?

Breaking the locks above needs machines far bigger than any that exist. In 2019, the best published estimate said about 20 million physical qubits for RSA. By 2026, better math cut the Bitcoin lock's requirement to under 500,000. The biggest machine shown so far has about 2,310 physical qubits, and only 8 error-corrected ones working at once.

<div data-widget="quantum-gap-chart"></div>

<details>
<summary>Full numbers</summary>

| Target | Estimate (year) | Logical qubits | Physical qubits | Runtime |
|---|---|---:|---:|---|
| RSA-2048 | Gidney & Ekerå (2019) | ~6,000 | ~20 million | ~8 hours |
| RSA-2048 | Gidney (2025) | ~1,400 | under 1 million | under 1 week |
| ECC-256 (Bitcoin) | Google Quantum AI (Mar 2026) | ~1,200–1,450 | under 500,000 | ~minutes–hours |
| ECC P-256 | Chevignard et al., EUROCRYPT 2026 | ~1,100–1,200 | — | — |

| Lock | Used for | Puzzle | Best classical attack | Best known quantum attack | Status |
|---|---|---|---|---|---|
| RSA-2048 | older HTTPS, signatures | factoring | ~630,000 yrs with 1B cores (our calc) | Shor: ~1,400 logical qubits, under 1 week | broken by a big enough quantum computer |
| ECC-256 | most HTTPS, Bitcoin | elliptic-curve discrete log | ~2^128 steps ≈ 10^13 yrs at 10^18/s (our calc) | Shor: ~1,200 logical qubits, minutes–hours | same |
| AES-256 | the data itself | none (brute force) | 2^256 | Grover: 2^128 ≈ 10^22 yrs at 10^9/s (our calc) | safe |
| ML-KEM-768 (new) | post-quantum key exchange | Module-LWE (lattices) | ~2^182 operations (core-SVP, Kyber spec) | ~2^165 (core-SVP quantum estimate); this week's result is faster only at far larger sizes | no known practical quantum attack; FIPS 203 standard since 2024, NIST security category 3 |

Sources for the ML-KEM row: FIPS 203 standardizes ML-KEM; the ~2^182 classical / ~2^165 quantum figures are the Kyber team's core-SVP estimates for the 768 parameter set ([Kyber specification analysis](https://www.lattices.io/dev/parameter-selection)). Core-SVP counts one lattice-sieving call and ignores memory costs, so treat it as a conservative yardstick, not a stopwatch.

</details>

### The other way in: a math shortcut

You do not need a bigger machine if you find a faster method. That is what made this week's news:

- **Nov 30–Dec 1:** Anthropic said an unreleased Claude model found a theoretical quantum attack on the lattice math behind the new locks, ML-KEM and ML-DSA. It only beats older methods at key sizes far larger than any in use, and Anthropic calls it not a practical threat. ([CNBC](https://www.cnbc.com/2026/12/01/anthropic-ai-math-security-shortcut.html), [MIT Technology Review](https://www.technologyreview.com/2026/12/01/1150237/))
- **Dec 2:** The NSA, CISA, and the White House's ONCD said AI companies had shared discoveries affecting some cryptography in use, called it "not an immediate and widespread threat," and told government networks to switch locks now. ([The Record](https://therecord.media/cisa-oncd-nsa-cryptography-warnings-quantum-resistance-guidance))
- **Dec 3:** Amazon, Anthropic, Apple, Cloudflare, Google, Microsoft, OpenAI, and Oracle backed faster switching in a joint statement. ([CNBC](https://www.cnbc.com/2026/12/03/tech-microsoft-anthropic-quantum-crypto-nsa-warning.html))

The key point: this path needs no new machine at all. It is also, today, only a path on paper.

### The new locks, and why AES is fine

The replacement locks (ML-KEM for secrecy, ML-DSA for signatures, US standards since 2024) are built on lattice math — hiding information inside a grid with thousands of dimensions — chosen because no known quantum method, Shor's included, picks them.

AES needs no replacement. A quantum computer's best known trick against it (called Grover's algorithm) cuts the tries from 2^256 to 2^128 for AES-256. At a billion tries per second that is about 10^22 years. The lock on your actual data was never the weak point; the key delivery in step 1 was. Use AES-256 and that part of the story ends.

### Why switch now: copy now, unlock later

Thieves can copy your locked data today and open the copy years from now, when a machine exists. That is the whole risk, and it has a one-line test (Mosca's rule): if the years a secret must stay safe, plus the years you need to switch locks, is more than the years until a quantum computer can break them, you are already late.

Medical records make it concrete: they must stay private about 25 years, switching takes about 5, and even a cautious 15-year quantum guess makes 30 > 15 — late today.

<div data-widget="quantum-risk-calculator"></div>

### Bitcoin

- The risk sits with coins whose public key is already visible: very old coins, and addresses reused after spending. Fresh addresses keep the key hidden until you spend.
- Bitcoin can switch to post-quantum signatures, but changing its rules needs community agreement, so it will be slow.
- Solana's developers set March 31, 2027 as their target for post-quantum asset protection ([Solana Foundation](https://solana.com/news/solana-is-going-post-quantum)).

### What to do

- Keep software updated: browsers and messengers are already rolling in the new locks.
- Use AES-256 for secrets you encrypt yourself.
- If a secret must stay secret for decades, start its switch now — not when a machine appears.

### What we don't know

- The details of the AI discoveries: the agencies named no companies and published no math.
- Whether the lattice shortcut grows from unused key sizes to real ones.
- When error-corrected machines actually reach four digits of reliable qubits — roadmaps are promises, not machines.

### My take

The danger is real but distant, and it is shrinking from both sides at once, which is exactly why the switch has started now rather than later. Keep your software current, save the panic for things that can hurt you this year, and watch the error-corrected qubit count — that single number tells you how much time is left.

### Sources

- Anthropic's lattice result: [CNBC, Dec 1 2026](https://www.cnbc.com/2026/12/01/anthropic-ai-math-security-shortcut.html) · [MIT Technology Review, Dec 1 2026](https://www.technologyreview.com/2026/12/01/1150237/) · [Unchained summary](https://unchainedcrypto.com/anthropic-calls-its-claude-found-quantum-attack-on-lattice-math-galactic-in-cost/)
- Agency guidance: [The Record, Dec 2 2026](https://therecord.media/cisa-oncd-nsa-cryptography-warnings-quantum-resistance-guidance) · Joint statement coverage: [CNBC, Dec 3 2026](https://www.cnbc.com/2026/12/03/tech-microsoft-anthropic-quantum-crypto-nsa-warning.html) · [Fortune, Dec 3 2026](https://fortune.com/2026/12/03/)
- Resource estimates: [postquantum.com resource-estimates collection](https://postquantum.com/quantum-threat-crypto/resource-estimates-blockchain-cryptography/) (Gidney & Ekerå 2019; Gidney 2025; Google Quantum AI, Mar 2026; Chevignard et al., EUROCRYPT 2026; [arXiv 2603.28846](https://arxiv.org/abs/2603.28846))
- Classical record: [RSA-250 factorization announcement (Boudot et al., 2020)](https://caramba.inria.fr/rsa250.txt) · [Schneier summary](https://www.schneier.com/blog/archives/2020/04/rsa-250_factore.html/)
- Hardware records: [physical-qubit record (2,310, MatriQ)](https://entangledfuture.com/stack/physical-qubit-record/) · [logical-qubit record (8, Quantinuum, Sep 2026)](https://entangledfuture.com/stack/logical-qubit-record/)
- Solana's target: [Solana Foundation](https://solana.com/news/solana-is-going-post-quantum)
- Related reading on this site: [the Situational Awareness Q3 letter](/blog/situational-awareness-q3-letter) on how fast "impossible" timelines move, [the Birthday Paradox and hashing](/blog/the-birthday-paradox-23-strangers-one-shared-birthday-and-the-math-behind-digital-fingerprints), and [Hashing 101](/blog/hashing-101-from-passwords-to-blockchain).

*This article is education, not investment or security advice. Do your own research, and consult a qualified security professional before changing production systems.*


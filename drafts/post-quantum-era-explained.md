# The Locks That Protect the Internet — and the Quantum Key That Could Open Them

Category: AI

---

<div data-widget="quantum-banner"></div>

Eight of the biggest tech companies on Earth just told everyone to switch to new encryption "as soon as possible" ([CNBC](https://www.cnbc.com/2026/12/03/tech-microsoft-anthropic-quantum-crypto-nsa-warning.html)). Governments are moving too. Here is what that actually means, in plain words — starting with the padlock in your browser.

This week, in short:

- **Nov 30–Dec 1:** Anthropic said an unreleased Claude model found a theoretical shortcut in the math behind the *new* locks. It works only at key sizes nobody uses, and Anthropic calls it not a practical threat. ([MIT Technology Review](https://www.technologyreview.com/2026/12/01/1150237/))
- **Dec 2:** US security agencies (the NSA, CISA, and the White House's ONCD) told government networks to switch locks now, while calling the risk "not an immediate and widespread threat." ([The Record](https://therecord.media/cisa-oncd-nsa-cryptography-warnings-quantum-resistance-guidance))
- **Dec 3:** Amazon, Anthropic, Apple, Cloudflare, Google, Microsoft, OpenAI, and Oracle backed faster switching together.

> **TL;DR** — Today: your data is fine. Tomorrow: some data copied today could be opened. The fix: new locks already exist and are rolling out.

### The lock map

Every term in this article, in one picture language:

| Term | Picture | What it means |
|---|---|---|
| AES | A combination lock | One shared key scrambles the actual data. Fast. |
| RSA, ECC | A mailbox | Anyone can drop a letter in; only the owner opens it. Delivers keys and proves who sent what. |
| Shor | A master key | A quantum method that opens mailboxes (RSA, ECC) — only mailboxes. |
| Grover | A faster lock-picker | Speeds up guessing a combination, so we use a longer one (AES-256). |
| ML-KEM, ML-DSA | New mailboxes, different puzzle | The replacement locks, built to resist the master key. |
| Harvest now, decrypt later | A thief photographing mailboxes | Copy the locked mail today, open the photos when the master key exists. |
| Physical vs logical qubits | ~1,000 shaky key cuts for one clean tooth | Many noisy units, grouped and checked, make one reliable unit. |

### Lock #1: RSA

Multiplying is easy: 7 × 13 = 91. Going backward is hard: given 91, find the two numbers. At 91 you can guess. At 617 digits, guessing is hopeless.

<div data-widget="multiply-vs-factor"></div>

RSA (named for Rivest, Shamir, and Adleman) is that trick used as the mailbox lock. The world record for undoing it is a 250-digit number, broken in 2020 with about 2,700 core-years (one processor running one year, times 2,700). Your bank's version, RSA-2048, has 617 digits. The math for how fast the difficulty grows says it would take about 630,000 years even with a billion processors. Our calculation, from that record:

<details>
<summary>Show the math</summary>

The factoring method is called the number field sieve. Its cost grows as L = exp( (64/9)^(1/3) · (ln n)^(1/3) · (ln ln n)^(2/3) ). Compare that cost at 250 digits and at 617 digits: the big one is about 2.3 × 10^11 times harder. Then 2,700 core-years × 2.3 × 10^11 ≈ 6.3 × 10^14 core-years. Split across a billion processors: about 630,000 years.

</details>

### Lock #2: ECC

ECC (elliptic-curve cryptography) is the same mailbox idea with a different puzzle: instead of factoring, you must undo a walk along a twisted curve (the technical name is the elliptic-curve discrete log problem).

Most websites and Bitcoin use it because its keys are short. For normal computers it is even harder than RSA: undoing it takes about 700× the age of the universe. For normal computers, this lock simply holds.

### The master key (quantum)

A quantum computer stores information in <abbr title="Qubit: the basic unit of a quantum computer — like a bit, but able to hold a mix of answers until you look">qubits</abbr>, which can be set up so wrong answers cancel each other out and the right pattern stands out. That works for a few special puzzles — including both mailboxes above.

- **Physical qubits** are the raw hardware units. They are noisy and forget quickly.
- **Error-corrected (<abbr title="Logical qubit: a reliable qubit built from many physical qubits that keep correcting each other's mistakes">logical</abbr>) qubits** are reliable ones, made by grouping many physical qubits so they correct each other's mistakes.

In 1994, Peter Shor showed that such a machine can find a hidden repeating pattern in a giant number very fast — and that pattern is the skeleton key for both RSA and ECC. Try the small version yourself:

<div data-widget="shor-demo"></div>

<div data-widget="qubit-explainer"></div>

### How far along are we?

Breaking the locks above needs machines far bigger than any that exist. In 2019, the best published estimate said about 20 million physical qubits for RSA. By 2026, better math cut the Bitcoin lock's requirement to under 500,000. The biggest machine shown so far has about 2,310 physical qubits, and only 8 error-corrected ones working at once.

<div data-widget="how-close-meter"></div>

<div data-widget="quantum-gap-chart"></div>

<div data-widget="quantum-break-simulator"></div>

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

### The new locks, and why AES is fine

The replacement mailboxes are **ML-KEM** (for secrecy) and **ML-DSA** (for signatures) — standards from <abbr title="NIST: the US National Institute of Standards and Technology, which sets the country's encryption standards">NIST</abbr> (the US standards body) since 2024. ML-KEM stands for Module-Lattice Key Encapsulation: it hides the key inside a <abbr title="Lattice: a regular grid of points in many dimensions; the new locks hide secrets in its structure">lattice</abbr>, a grid with thousands of dimensions. No known quantum method — <abbr title="Shor's algorithm: the 1994 quantum method that finds hidden repeating patterns, unlocking factoring and elliptic-curve puzzles">Shor's</abbr> included — picks them.

AES needs no replacement. A quantum computer's best known trick against it (<abbr title="Grover's algorithm: a quantum search that tries keys with a square-root speedup">Grover's</abbr> algorithm) turns 2^256 tries into 2^128. At a billion tries per second that is about 10^22 years. The combination lock was never the weak point; the mailbox that delivers its key was. Use AES-256 and that part of the story ends.

### Why switch now: copy now, unlock later

Thieves can copy your locked data today and open the copy years from now, when a machine exists. That is the whole risk, and it has a one-line test (Mosca's rule): if the years a secret must stay safe, plus the years you need to switch locks, is more than the years until a quantum computer can break them, you are already late.

Medical records make it concrete: they must stay private about 25 years, switching takes about 5, and even a cautious 15-year quantum guess makes 30 > 15 — late today.

<div data-widget="quantum-risk-calculator"></div>

### What to do

**Everyone**

- Keep software updated: browsers and messengers are already rolling in the new mailboxes.
- For secrets you encrypt yourself, use AES-256.

**Developers**

- Use your platform's post-quantum key exchange where it is offered (most TLS libraries ship it now); do not invent your own.
- Keep an inventory of where RSA and ECC live in your systems — you cannot switch what you cannot find.

**Companies**

- Rank secrets by how long they must stay secret; migrate the longest-lived first (health, legal, state, archives).
- Ask vendors for their post-quantum roadmap in writing; put it in renewal contracts.

> **Side story: Bitcoin.** The risk sits with coins whose public key is already visible: very old coins, and addresses reused after spending. Fresh addresses keep the key hidden until you spend. Bitcoin can switch to post-quantum signatures, but changing its rules needs community agreement, so it will be slow. Solana's developers set March 31, 2027 as their target for post-quantum asset protection ([Solana Foundation](https://solana.com/news/solana-is-going-post-quantum)).

### What we don't know

- The details of the AI discoveries: the agencies named no companies and published no math.
- Whether the lattice shortcut grows from unused key sizes to real ones.
- When error-corrected machines actually reach four digits of reliable qubits — roadmaps are promises, not machines.

### My take

The danger is real but distant, and it is shrinking from both sides at once, which is exactly why the switch has started now rather than later. Keep your software current, save the panic for things that can hurt you this year, and watch the error-corrected qubit count — that single number tells you how much time is left.

<div data-widget="how-close-meter-compact"></div>

### Sources

- Anthropic's lattice result: [CNBC, Dec 1 2026](https://www.cnbc.com/2026/12/01/anthropic-ai-math-security-shortcut.html) · [MIT Technology Review, Dec 1 2026](https://www.technologyreview.com/2026/12/01/1150237/) · [Unchained summary](https://unchainedcrypto.com/anthropic-calls-its-claude-found-quantum-attack-on-lattice-math-galactic-in-cost/)
- Agency guidance: [The Record, Dec 2 2026](https://therecord.media/cisa-oncd-nsa-cryptography-warnings-quantum-resistance-guidance) · Joint statement coverage: [CNBC, Dec 3 2026](https://www.cnbc.com/2026/12/03/tech-microsoft-anthropic-quantum-crypto-nsa-warning.html) · [Fortune, Dec 3 2026](https://fortune.com/2026/12/03/)
- Resource estimates: [postquantum.com resource-estimates collection](https://postquantum.com/quantum-threat-crypto/resource-estimates-blockchain-cryptography/) (Gidney & Ekerå 2019; Gidney 2025; Google Quantum AI, Mar 2026; Chevignard et al., EUROCRYPT 2026; [arXiv 2603.28846](https://arxiv.org/abs/2603.28846))
- Classical record: [RSA-250 factorization announcement (Boudot et al., 2020)](https://caramba.inria.fr/rsa250.txt) · [Schneier summary](https://www.schneier.com/blog/archives/2020/04/rsa-250_factore.html/)
- Hardware records: [physical-qubit record (2,310, MatriQ)](https://entangledfuture.com/stack/physical-qubit-record/) · [logical-qubit record (8, Quantinuum, Sep 2026)](https://entangledfuture.com/stack/logical-qubit-record/)
- Solana's target: [Solana Foundation](https://solana.com/news/solana-is-going-post-quantum)
- Related reading on this site: [the Situational Awareness Q3 letter](/blog/situational-awareness-q3-letter) on how fast "impossible" timelines move, [the Birthday Paradox and hashing](/blog/the-birthday-paradox-23-strangers-one-shared-birthday-and-the-math-behind-digital-fingerprints), and [Hashing 101](/blog/hashing-101-from-passwords-to-blockchain).

*This article is education, not investment or security advice. Do your own research, and consult a qualified security professional before changing production systems.*


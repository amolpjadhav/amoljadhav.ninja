import Header from '@/components/layout/Header';
import SubscribeForm from '@/components/blog/SubscribeForm';
import { fetchTrending } from '@/lib/digest/trending';

import type { Metadata } from 'next';

export const metadata: Metadata = { robots: { index: false, follow: false } };

// LOCAL-ONLY PREVIEW of the weekly digest ("The Random Walk Weekly").
// Not linked from the site. Delete once the format is approved and the
// real /digest routes are built.

export const revalidate = 900;

const WEEK = 'Week 48 · Nov 24–29, 2026';

const IN_30_SECONDS = [
  'First blood at the World Chess Championship: Sindarov beat Gukesh in Game 5 to lead 3–2.',
  'The AI fund that quintupled by June, then lost 65% in Q3, says now is the best buying opportunity of its life.',
  'Anthropic is a public company now — and its biggest outside backer nearly blew up holding it.',
  'The SEC is asking Wall Street\'s biggest banks how they financed the AI trade.',
  'Next week: Gukesh must chase a point, with White in Game 6 on Monday.',
];

const KEY_NUMBERS = [
  { value: '3–2', label: 'Match score, Sindarov leads' },
  { value: '+88.5%', label: 'Situational Awareness YTD (after −65% Q3)' },
  { value: '~87%', label: 'Model odds: Sindarov takes the title' },
  { value: '$83', label: 'Anthropic IPO price (Nov 19)' },
];

interface Story {
  theme: 'AI' | 'Markets' | 'Wildcard';
  title: string;
  what: string;
  number: string;
  why: string;
  deeper: { label: string; href: string };
}

const STORIES: Story[] = [
  {
    theme: 'AI',
    title: 'Anthropic, the $2 trillion debut',
    what: 'Anthropic priced its IPO at $83 on Nov 18 and opened +34% the next day, briefly valuing Claude\'s maker near $2 trillion — the sixth-largest US company on day one.',
    number: '$81.3B raised; ~$81B annualized revenue in October (per Aschenbrenner\'s letter)',
    why: 'Every AI valuation argument now has a public price to point at — including the claim that the labs reach a $1T revenue run rate by end-2027.',
    deeper: { label: 'Prediction tracker: labs to $1T by 2027', href: '/blog/situational-awareness-q3-letter' },
  },
  {
    theme: 'Markets',
    title: 'The fund that lost 65% in a quarter and is still up 88%',
    what: 'Situational Awareness told investors it lost 65% in Q3 after a July margin spiral forced a block sale to Citadel — yet remains +88.5% for 2026, and its rebuilt book is two-thirds call options.',
    number: '13F: $20.24B (Jun 30) → $1.58B (Sep 30)',
    why: '"No leverage" via margin loans became leverage via delta and theta instead. How a position is financed matters as much as what it owns.',
    deeper: { label: 'Full breakdown: the Q3 letter, fact-checked', href: '/blog/situational-awareness-q3-letter' },
  },
  {
    theme: 'Markets',
    title: 'The SEC asks who financed the AI trade',
    what: 'The SEC subpoenaed Goldman Sachs, JPMorgan, Citigroup and Bank of America for records on the leveraged trades they financed for Situational Awareness; JPMorgan has since cut the fund off, which picked up Clear Street as a broker.',
    number: '4 banks subpoenaed (NYT, Aug 24)',
    why: 'Regulators are mapping how much borrowed money sits under the AI rally — the same plumbing that decides how violent the next selloff gets.',
    deeper: { label: 'Risk section: regulators and brokers', href: '/blog/situational-awareness-q3-letter' },
  },
  {
    theme: 'Wildcard',
    title: 'First blood in Geneva',
    what: 'After four draws, Sindarov won Game 5 in 47 moves when Gukesh\'s 31...Qd2 walked into a lost rook ending. The challenger leads the World Championship 3–2.',
    number: '31...Qd2?? — eval swung ~4.5 pawns in one move',
    why: 'The champion now chases for nine games. Our model moved Sindarov to ~87% to take the title.',
    deeper: { label: 'Replay Game 5 move by move', href: '/blog/world-championship-2026#game-5' },
  },
];

const TIMELINE = [
  { day: 'Mon 24', event: 'WCC Game 1: Berlin draw, 38 moves' },
  { day: 'Tue 25', event: 'WCC Game 2: 20-move London draw · Situational Awareness Q3 letter reported (WSJ)' },
  { day: 'Wed 26', event: 'WCC Game 3: the 60-move Rio de Janeiro fight, drawn' },
  { day: 'Thu 27', event: 'Rest day in Geneva' },
  { day: 'Fri 28', event: 'WCC Game 4: Petrov holds, 34-move draw' },
  { day: 'Sat 29', event: 'WCC Game 5: Sindarov wins in 47 — first decisive game, 3–2' },
];

const NEXT_WEEK = [
  'Mon 30 Nov — WCC Game 6: Gukesh White, a point down',
  'Tue 1 Dec — Rest day in Geneva',
  'Wed 2 Dec — WCC Game 7: Sindarov White',
  'Thu 3 Dec — WCC Game 8 · Fri 4 Dec — Game 9',
  'All week — first full week of Anthropic (ANT) trading after the holiday-shortened debut',
];

const THEME_COLOR: Record<Story['theme'], string> = {
  AI: '#5b9bf5',
  Markets: '#0aee3c',
  Wildcard: '#e5c07b',
};

export default async function PreviewDigest() {
  const trending = await fetchTrending();

  return (
    <>
      <Header />
      <main className="min-h-screen pt-24 pb-16 px-4">
        <div className="container mx-auto max-w-3xl lg:w-[80vw] lg:max-w-5xl">
          <div className="mb-8">
            <span className="inline-block text-xs font-bold uppercase tracking-wide px-2.5 py-1 rounded mb-3 bg-[#0aee3c]/10 text-[#0aee3c]">
              Digest · Preview
            </span>
            <h1 className="font-serif text-3xl md:text-4xl font-bold text-white/95 leading-tight">
              The Random Walk Weekly
            </h1>
            <p className="mt-2 font-mono text-sm text-white/50">{WEEK} · AI, markets, and one wildcard — written down</p>
          </div>

          <section className="bg-[#1c1d20] border border-white/10 rounded-xl p-6 mb-6">
            <h2 className="font-mono text-xs uppercase tracking-[0.18em] text-[#0aee3c] mb-4">This week in 30 seconds</h2>
            <ul className="space-y-2.5">
              {IN_30_SECONDS.map((b) => (
                <li key={b} className="flex gap-3 text-[15px] leading-relaxed text-white/80">
                  <span className="text-[#0aee3c] mt-0.5" aria-hidden>▸</span>
                  <span>{b}</span>
                </li>
              ))}
            </ul>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mt-6">
              {KEY_NUMBERS.map((n) => (
                <div key={n.label} className="rounded-lg bg-black/30 border border-white/[0.06] px-4 py-3 text-center">
                  <div className="font-mono text-xl md:text-2xl font-bold text-white/95">{n.value}</div>
                  <div className="text-[11px] text-white/50 mt-1 leading-snug">{n.label}</div>
                </div>
              ))}
            </div>
          </section>

          <section className="bg-[#1c1d20] border border-white/10 rounded-xl p-6 mb-6">
            <h2 className="font-mono text-xs uppercase tracking-[0.18em] text-[#0aee3c] mb-1">Trending across the open web</h2>
            <p className="text-xs text-white/45 mb-4">
              Live from sources that publish trending data. Facebook, Instagram and TikTok don&apos;t — their trending firehoses are closed to everyone but approved researchers.
            </p>
            {trending.length === 0 ? (
              <p className="text-sm text-white/50 font-mono">Trending sources unreachable right now — the strip hides rather than guesses.</p>
            ) : (
              <div className="grid gap-5 md:grid-cols-3">
                {trending.map((s) => (
                  <div key={s.source}>
                    <p className="font-mono text-[11px] uppercase tracking-wide text-white/60">
                      {s.source} <span className="text-white/35 normal-case">· {s.note}</span>
                    </p>
                    <ul className="mt-2 space-y-1.5">
                      {s.items.map((it) => (
                        <li key={it.url + it.title} className="text-[13px] leading-snug">
                          <a href={it.url} target="_blank" rel="noopener noreferrer" className="text-white/80 hover:text-white underline-offset-2 hover:underline">
                            {it.title}
                          </a>{' '}
                          <span className="font-mono text-[11px] text-white/40">{it.meta}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            )}
          </section>

          <section className="space-y-5 mb-6">
            {STORIES.map((s) => (
              <article key={s.title} className="bg-[#1c1d20] border border-white/10 rounded-xl p-6">
                <p className="font-mono text-[11px] uppercase tracking-[0.18em] mb-2" style={{ color: THEME_COLOR[s.theme] }}>
                  {s.theme}
                </p>
                <h3 className="font-serif text-xl font-bold text-white/95 leading-snug">{s.title}</h3>
                <p className="mt-2.5 text-[15px] leading-relaxed text-white/80">{s.what}</p>
                <p className="mt-3 font-mono text-sm text-white/90">
                  The number: <span className="font-bold">{s.number}</span>
                </p>
                <p className="mt-2 text-[15px] leading-relaxed text-white/70">
                  <span className="font-semibold text-white/85">Why it matters: </span>
                  {s.why}
                </p>
                <p className="mt-3 text-sm">
                  <a href={s.deeper.href} className="text-[#0aee3c] underline underline-offset-2 hover:brightness-125">
                    Go deeper: {s.deeper.label} →
                  </a>
                </p>
              </article>
            ))}
          </section>

          <section className="bg-[#1c1d20] border border-white/10 rounded-xl p-6 mb-6">
            <h2 className="font-mono text-xs uppercase tracking-[0.18em] text-[#0aee3c] mb-4">Day by day</h2>
            <ul className="space-y-2">
              {TIMELINE.map((d) => (
                <li key={d.day} className="flex gap-4 text-sm">
                  <span className="font-mono text-white/45 w-16 shrink-0">{d.day}</span>
                  <span className="text-white/75">{d.event}</span>
                </li>
              ))}
            </ul>
          </section>

          <section className="bg-[#1c1d20] border border-white/10 rounded-xl p-6 mb-8">
            <h2 className="font-mono text-xs uppercase tracking-[0.18em] text-[#0aee3c] mb-4">Next week</h2>
            <ul className="space-y-2">
              {NEXT_WEEK.map((n) => (
                <li key={n} className="flex gap-3 text-sm text-white/75">
                  <span className="text-[#0aee3c]" aria-hidden>·</span>
                  <span>{n}</span>
                </li>
              ))}
            </ul>
          </section>

          <SubscribeForm accent="#0aee3c" />
        </div>
      </main>
    </>
  );
}

import Link from 'next/link';
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import Header from '@/components/layout/Header';
import { categoryColor } from '@/lib/categoryColors';
import { CHAMPIONS, type Champion } from '../champions';
import ChampionShare from '../ChampionShare';
import { parseShareToken } from '@/lib/share';

// TFT Set 18 champion detail page.

export const dynamic = 'force-dynamic';

export function generateStaticParams() {
  return CHAMPIONS.map((c) => ({ slug: c.slug }));
}

export async function generateMetadata({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ v?: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const champion = CHAMPIONS.find((c) => c.slug === slug);
  if (!champion) return {};
  const title = `${champion.name} — TFT Set 18 | Amol Jadhav`;
  const description =
    champion.summary ||
    `${champion.name}: ${champion.cost}-cost ${champion.role} (${champion.traits.join(', ')}). ${champion.ability}.`;
  // Per-share token (?v=..., minted by ChampionShare) passes through to
  // the og:image URL so X fetches a fresh card per share.
  const shareV = parseShareToken((await searchParams)?.v);
  const images = shareV
    ? [{ url: `https://amoljadhav.ai/tft/set-18/${slug}/opengraph-image?v=${shareV}`, width: 1200, height: 630, alt: title }]
    : undefined;
  return {
    title,
    description,
    openGraph: {
      title,
      description,
      type: 'article',
      ...(images ? { images } : {}),
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
      ...(images ? { images: images.map((i) => i.url) } : {}),
    },
  };
}

function traitMates(champion: Champion, count = 6): Champion[] {
  const mine = new Set(champion.traits);
  return CHAMPIONS.filter((c) => c.slug !== champion.slug)
    .map((c) => ({
      c,
      shared: c.traits.filter((t) => mine.has(t)).length,
    }))
    .filter((x) => x.shared > 0)
    .sort((a, b) => b.shared - a.shared || a.c.cost - b.c.cost)
    .slice(0, count)
    .map((x) => x.c);
}

function neighborSlug(champions: Champion[], slug: string, dir: 1 | -1) {
  const i = champions.findIndex((c) => c.slug === slug);
  const n = champions[(i + dir + champions.length) % champions.length];
  return n;
}

export default async function ChampionPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const champion = CHAMPIONS.find((c) => c.slug === slug);
  if (!champion) {
    notFound();
  }
  const accent = categoryColor('Gaming');
  const prev = neighborSlug(CHAMPIONS, slug, -1);
  const next = neighborSlug(CHAMPIONS, slug, 1);
  const mates = traitMates(champion);
  const blurb = champion.summary || champion.text;

  return (
    <>
      <Header />
      <main className="min-h-screen pt-24 pb-16 px-4">
        <article className="container mx-auto max-w-3xl lg:w-[80vw] lg:max-w-5xl bg-[#1c1d20] border border-white/10 rounded-lg p-6 md:p-10">
          <div className="flex items-center justify-between mb-8">
            <Link
              href="/tft/set-18"
              className="inline-block text-sm text-white/50 hover:text-white/90"
            >
              ← All champions
            </Link>
            <ChampionShare
              text={`${champion.name} (${champion.cost}g ${champion.role}): ${champion.ability} — TFT Set 18`}
            />
          </div>

          <div className="flex flex-col sm:flex-row sm:items-start gap-6 mb-8">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={champion.portrait}
              alt={champion.name}
              width={128}
              height={128}
              className="rounded-xl border border-white/15 shrink-0"
            />
            <div className="min-w-0">
              <div className="flex flex-wrap gap-2 mb-2">
                <span
                  className="inline-block text-xs font-bold uppercase tracking-wide px-2.5 py-1 rounded"
                  style={{ color: accent, background: `${accent}22` }}
                >
                  {champion.role}
                </span>
                <span className="inline-block text-xs font-bold uppercase tracking-wide px-2.5 py-1 rounded bg-white/10 text-amber-300">
                  {champion.cost} gold
                </span>
                {champion.metaRole && (
                  <span className="inline-block text-xs font-bold uppercase tracking-wide px-2.5 py-1 rounded bg-white/10 text-white/70">
                    {champion.metaRole}
                  </span>
                )}
              </div>
              {champion.avgPlace && (
                <div className="text-sm text-white/45 mb-1">
                  Averages {champion.avgPlace} place
                  {champion.games ? ` across ${champion.games} ranked games` : ''}{' '}
                  · live Patch 18.6
                </div>
              )}
              <h1 className="font-serif text-2xl md:text-3xl font-bold text-white/95 leading-tight">
                {champion.name}
              </h1>
              <p className="text-white/60 mt-2 leading-relaxed">{blurb}</p>
              <div className="flex flex-wrap gap-2 mt-3">
                {champion.traits.map((t) => (
                  <span
                    key={t}
                    className="text-xs text-white/60 border border-white/15 px-2.5 py-1 rounded-full"
                  >
                    {t}
                  </span>
                ))}
              </div>
            </div>
          </div>

          <h2 className="text-xs font-bold uppercase tracking-wide text-white/40 mb-3">
            What {champion.name} does
          </h2>
          <div className="border border-white/10 rounded-lg p-5 md:p-6 mb-8">
            <div className="flex flex-wrap items-center gap-3 mb-3">
              <span className="font-serif text-xl font-bold text-white/95">
                {champion.ability}
              </span>
              <span className="text-xs font-bold uppercase tracking-wide px-2 py-0.5 rounded bg-white/10 text-white/70">
                {champion.kind}
              </span>
              {champion.manaMax ? (
                <span className="text-xs text-white/50">
                  Mana {champion.manaStart} → {champion.manaMax}
                </span>
              ) : null}
            </div>
            <p className="text-white/75 leading-relaxed">{champion.text}</p>
          </div>

          {champion.bestBuild.length > 0 ? (
            <>
              <h2 className="text-xs font-bold uppercase tracking-wide text-white/40 mb-3">
                Best build — live Patch 18.6 stats
              </h2>
              <div className="grid sm:grid-cols-3 gap-3 mb-8">
                {champion.bestBuild.map((item) => (
                  <div
                    key={item.name}
                    className="border border-white/10 rounded-lg p-4"
                  >
                    <div className="flex items-center gap-3 mb-2">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={item.icon}
                        alt={item.name}
                        width={44}
                        height={44}
                        className="rounded-md border border-white/15"
                      />
                      <span className="font-semibold text-white/90 text-sm leading-tight">
                        {item.name}
                      </span>
                    </div>
                    {item.why && (
                      <p className="text-white/55 text-sm leading-relaxed">
                        {item.why}
                      </p>
                    )}
                  </div>
                ))}
              </div>
            </>
          ) : (
            champion.items.length > 0 && (
              <>
                <h2 className="text-xs font-bold uppercase tracking-wide text-white/40 mb-3">
                  Recommended items
                </h2>
                <div className="grid sm:grid-cols-3 gap-3 mb-8">
                  {champion.items.map((item) => (
                    <div
                      key={item.name}
                      className="border border-white/10 rounded-lg p-4"
                    >
                      <div className="flex items-center gap-3 mb-2">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={item.icon}
                          alt={item.name}
                          width={44}
                          height={44}
                          className="rounded-md border border-white/15"
                        />
                        <span className="font-semibold text-white/90 text-sm leading-tight">
                          {item.name}
                        </span>
                      </div>
                      {item.why && (
                        <p className="text-white/55 text-sm leading-relaxed">
                          {item.why}
                        </p>
                      )}
                    </div>
                  ))}
                </div>
              </>
            )
          )}

          {champion.topItems.length > 0 && (
            <>
              <h2 className="text-xs font-bold uppercase tracking-wide text-white/40 mb-3">
                Top items by placement gain
              </h2>
              <div className="border border-white/10 rounded-lg divide-y divide-white/10 mb-8">
                {champion.topItems.map((item) => (
                  <div
                    key={item.name}
                    className="flex items-center gap-3 px-4 py-3"
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={item.icon}
                      alt={item.name}
                      width={40}
                      height={40}
                      className="rounded-md border border-white/15 shrink-0"
                    />
                    <span className="flex-1 min-w-0">
                      <span className="block text-white/90 text-sm font-semibold">
                        {item.name}
                      </span>
                      {item.why && (
                        <span className="block text-white/45 text-sm">
                          {item.why}
                        </span>
                      )}
                    </span>
                    {item.note && (
                      <span className="text-xs text-white/40 whitespace-nowrap">
                        {item.note}
                      </span>
                    )}
                  </div>
                ))}
              </div>
            </>
          )}

          {mates.length > 0 && (
            <>
              <h2 className="text-xs font-bold uppercase tracking-wide text-white/40 mb-3">
                Plays well with
              </h2>
              <div className="flex flex-wrap gap-3 mb-8">
                {mates.map((m) => (
                  <Link
                    key={m.slug}
                    href={`/tft/set-18/${m.slug}`}
                    className="flex items-center gap-2.5 border border-white/10 rounded-lg pl-1.5 pr-4 py-1.5 hover:border-white/30 transition-colors"
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={m.portrait}
                      alt={m.name}
                      width={40}
                      height={40}
                      className="rounded-md border border-white/10"
                    />
                    <span>
                      <span className="block text-white/90 text-sm font-semibold leading-tight">
                        {m.name}
                      </span>
                      <span className="block text-white/40 text-xs">
                        {m.cost}g ·{' '}
                        {m.traits
                          .filter((t) =>
                            champion.traits.includes(t)
                          )
                          .join(' / ')}
                      </span>
                    </span>
                  </Link>
                ))}
              </div>
            </>
          )}

          <div className="flex justify-between border-t border-white/10 pt-6 text-sm">
            <Link
              href={`/tft/set-18/${prev.slug}`}
              className="text-white/50 hover:text-white/90"
            >
              ← {prev.name}
            </Link>
            <Link
              href={`/tft/set-18/${next.slug}`}
              className="text-white/50 hover:text-white/90"
            >
              {next.name} →
            </Link>
          </div>
        </article>
      </main>
    </>
  );
}

'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';

export interface GroupMember {
  slug: string;
  name: string;
  cost: number;
  portrait: string;
  traits: string[];
  metaRole: string;
  avgPlace: string;
  games: string;
}

const COST_COLORS: Record<number, string> = {
  1: '#9AA0A6',
  2: '#3DDC84',
  3: '#58A6FF',
  4: '#BF5AF2',
  5: '#E3B341',
};

function gamesCount(games: string): number {
  return parseInt((games || '0').replace(/[^0-9]/g, ''), 10) || 0;
}

function formatGames(games: string): string {
  const n = gamesCount(games);
  if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(1)}M games`;
  if (n >= 1_000) return `${Math.round(n / 1_000)}K games`;
  return games ? `${games} games` : '';
}

function Tile({ c, stats }: { c: GroupMember; stats?: boolean }) {
  const costColor = COST_COLORS[c.cost] ?? '#9AA0A6';
  return (
    <Link
      href={`/preview-tft/${c.slug}`}
      className="flex items-center gap-3 border border-white/10 rounded-lg p-2.5 hover:border-white/30 transition-colors"
      style={{ borderLeft: `3px solid ${costColor}` }}
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={c.portrait}
        alt={c.name}
        width={48}
        height={48}
        className="rounded-md border border-white/10 shrink-0"
        loading="lazy"
      />
      <span className="min-w-0">
        <span className="block text-white/90 text-sm font-semibold leading-tight truncate">
          {c.name}{' '}
          <span className="font-normal" style={{ color: costColor }}>
            {c.cost}g
          </span>
        </span>
        <span className="block text-white/40 text-xs truncate">
          {c.traits.slice(0, 3).join(' · ')}
        </span>
        {stats && c.avgPlace && (
          <span className="block text-white/45 text-xs">
            {c.avgPlace} avg · {formatGames(c.games)}
          </span>
        )}
      </span>
    </Link>
  );
}

export default function ChampionGroups({
  groups,
  popular,
  lux,
}: {
  groups: { title: string; blurb: string; members: GroupMember[] }[];
  popular: GroupMember[];
  lux: GroupMember[];
}) {
  const [costFilter, setCostFilter] = useState<number | null>(null);

  const visibleGroups = useMemo(
    () =>
      groups.map((g) => ({
        ...g,
        members:
          costFilter === null
            ? g.members
            : g.members.filter((c) => c.cost === costFilter),
      })),
    [groups, costFilter]
  );

  const anchor = (title: string) =>
    title.toLowerCase().replace(/[^a-z0-9]+/g, '-');

  return (
    <>
      <div className="flex flex-wrap items-center gap-2 mb-2">
        {groups.map((g) => (
          <a
            key={g.title}
            href={`#${anchor(g.title)}`}
            className="text-xs px-2.5 py-1 rounded-full border border-white/15 text-white/60 hover:text-white hover:border-white/30 transition-colors"
          >
            {g.title}
          </a>
        ))}
        <a
          href="#lux"
          className="text-xs px-2.5 py-1 rounded-full border border-white/15 text-white/60 hover:text-white hover:border-white/30 transition-colors"
        >
          Lux
        </a>
        <span className="text-white/20 text-xs mx-1" aria-hidden>
          |
        </span>
        {[1, 2, 3, 4, 5].map((cost) => (
          <button
            key={cost}
            onClick={() => setCostFilter(costFilter === cost ? null : cost)}
            aria-pressed={costFilter === cost}
            className="text-xs px-2.5 py-1 rounded-full border transition-colors"
            style={
              costFilter === cost
                ? {
                    borderColor: COST_COLORS[cost],
                    color: COST_COLORS[cost],
                    background: `${COST_COLORS[cost]}18`,
                  }
                : undefined
            }
          >
            {cost}g
          </button>
        ))}
      </div>

      <h2 className="text-xs font-bold uppercase tracking-wide text-white/40 mt-8 mb-3">
        Most played this patch
      </h2>
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3 mb-10">
        {popular.map((c) => (
          <Tile key={c.slug} c={c} stats />
        ))}
      </div>

      {visibleGroups.map((g) => {
        if (g.members.length === 0) return null;
        return (
          <section
            key={g.title}
            id={anchor(g.title)}
            className="mb-10 scroll-mt-24"
          >
            <div className="flex items-baseline gap-3 mb-1">
              <h2 className="font-serif text-xl font-bold text-white/95">
                {g.title}
              </h2>
              <span className="text-xs text-white/35">
                {g.members.length} champions
              </span>
            </div>
            <p className="text-white/45 text-sm mb-4">{g.blurb}</p>
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
              {g.members.map((c) => (
                <Tile key={c.slug} c={c} />
              ))}
            </div>
          </section>
        );
      })}

      {lux.length > 0 &&
        (costFilter === null ||
          lux.some((c) => c.cost === costFilter)) && (
          <section id="lux" className="mb-10 scroll-mt-24">
            <div className="flex items-baseline gap-3 mb-1">
              <h2 className="font-serif text-xl font-bold text-white/95">
                Lux, nine times over
              </h2>
              <span className="text-xs text-white/35">
                one portrait, nine bonuses
              </span>
            </div>
            <p className="text-white/45 text-sm mb-4">
              Same Final Spark, different bonus per origin — pick your trait.
            </p>
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
              {lux
                .filter(
                  (c) => costFilter === null || c.cost === costFilter
                )
                .map((c) => (
                  <Tile key={c.slug} c={c} />
                ))}
            </div>
          </section>
        )}
    </>
  );
}

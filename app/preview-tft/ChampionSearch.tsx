'use client';

import { useMemo, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';

export interface ChampionIndexEntry {
  slug: string;
  name: string;
  cost: number;
  traits: string[];
  portrait: string;
}

export default function ChampionSearch({
  champions,
}: {
  champions: ChampionIndexEntry[];
}) {
  const [query, setQuery] = useState('');
  const [open, setOpen] = useState(false);
  const [highlight, setHighlight] = useState(0);
  const router = useRouter();
  const inputRef = useRef<HTMLInputElement>(null);

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return [];
    return champions
      .filter(
        (c) =>
          c.name.toLowerCase().includes(q) ||
          c.traits.some((t) => t.toLowerCase().includes(q))
      )
      .slice(0, 8);
  }, [query, champions]);

  const go = (slug: string) => {
    router.push(`/preview-tft/${slug}`);
  };

  return (
    <div className="mb-10">
      <div className="text-xs font-bold uppercase tracking-wide text-white/40 mb-2">
        Find a champion
      </div>
      <div className="relative">
        <input
          ref={inputRef}
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            setOpen(true);
            setHighlight(0);
          }}
          onFocus={() => setOpen(true)}
          onBlur={() => setTimeout(() => setOpen(false), 120)}
          onKeyDown={(e) => {
            if (e.key === 'ArrowDown' && results.length > 0) {
              e.preventDefault();
              setHighlight((h) => (h + 1) % results.length);
            } else if (e.key === 'ArrowUp' && results.length > 0) {
              e.preventDefault();
              setHighlight(
                (h) => (h - 1 + results.length) % results.length
              );
            } else if (e.key === 'Enter' && results.length > 0) {
              go(results[highlight] ? results[highlight].slug : results[0].slug);
            } else if (e.key === 'Escape') {
              setQuery('');
              inputRef.current?.blur();
            }
          }}
          placeholder="Type a name or trait — try “lux”, “hunter”, “rengar”…"
          className="w-full bg-white/5 border border-white/15 rounded-lg px-4 py-3 text-white/90 placeholder:text-white/30 outline-none focus:border-white/40"
        />
        {open && query.trim() !== '' && (
          <div className="absolute z-20 mt-2 w-full bg-[#232528] border border-white/15 rounded-lg overflow-hidden shadow-xl">
            {results.length === 0 ? (
              <div className="px-4 py-3 text-white/40 text-sm">
                No champion matches “{query.trim()}”.
              </div>
            ) : (
              results.map((c, i) => (
                <button
                  key={c.slug}
                  onMouseDown={(e) => {
                    e.preventDefault();
                    go(c.slug);
                  }}
                  onMouseEnter={() => setHighlight(i)}
                  className={`w-full flex items-center gap-3 px-4 py-2.5 text-left ${
                    i === highlight ? 'bg-white/10' : ''
                  }`}
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={c.portrait}
                    alt=""
                    width={36}
                    height={36}
                    className="rounded-md border border-white/15"
                  />
                  <span className="flex-1">
                    <span className="block text-white/90 text-sm font-semibold">
                      {c.name}
                    </span>
                    <span className="block text-white/40 text-xs">
                      {c.cost} gold · {c.traits.join(' / ')}
                    </span>
                  </span>
                </button>
              ))
            )}
          </div>
        )}
      </div>
      <div className="mt-2 text-xs text-white/35">
        {champions.length} champions on patch 18.6 — pick one for the full
        detail page.
      </div>
    </div>
  );
}

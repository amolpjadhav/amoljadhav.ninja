'use client';

import { useEffect, useState } from 'react';
import { Chessboard } from 'react-chessboard';

interface LiveData {
  status: 'live' | 'idle' | 'unavailable';
  white?: string;
  black?: string;
  moves?: string[];
  fen?: string;
  moveNumber?: number;
  sideToMove?: 'White' | 'Black';
  lastMove?: string | null;
  material?: number;
}

/**
 * Live board for the article: polls /api/wcc/live every 60s and renders
 * only while a game is actually in progress. Between games it renders
 * nothing, so the article layout never shows an empty live box.
 */
export default function WccLive() {
  const [data, setData] = useState<LiveData | null>(null);

  useEffect(() => {
    let cancelled = false;
    const load = async () => {
      try {
        const res = await fetch('/api/wcc/live');
        const json = (await res.json()) as LiveData;
        if (!cancelled) setData(json);
      } catch {
        if (!cancelled) setData({ status: 'unavailable' });
      }
    };
    load();
    const id = setInterval(load, 60_000);
    return () => {
      cancelled = true;
      clearInterval(id);
    };
  }, []);

  if (!data || data.status !== 'live' || !data.fen) return null;

  const materialLabel =
    data.material === 0 ? 'material level' : data.material && data.material > 0 ? `White +${data.material}` : `Black +${Math.abs(data.material ?? 0)}`;
  const recent = (data.moves ?? []).slice(-8);

  return (
    <div className="not-prose bg-[#1c1d20] border border-[#e2c27f]/40 rounded-xl p-5 md:p-6 my-6 font-mono" aria-live="polite">
      <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
        <p className="flex items-center gap-2 text-xs uppercase tracking-[0.14em] text-[#e2c27f] font-bold">
          <span className="relative flex h-2 w-2" aria-hidden>
            <span className="motion-safe:animate-ping absolute inline-flex h-full w-full rounded-full bg-[#e2c27f] opacity-60" />
            <span className="relative inline-flex rounded-full h-2 w-2 bg-[#e2c27f]" />
          </span>
          Live now
        </p>
        <p className="text-xs text-white/55">
          Move {data.moveNumber} · {data.sideToMove} to move · {materialLabel}
        </p>
      </div>

      <p className="text-sm text-white/85 mb-3">
        {data.white} (White) vs {data.black} (Black)
        {data.lastMove && <span className="text-white/55"> · last move {data.lastMove}</span>}
      </p>

      <div className="flex flex-col sm:flex-row gap-4">
        <div className="shrink-0 mx-auto sm:mx-0" style={{ width: 'min(80vw, 300px)', maxWidth: '100%' }}>
          <div className="rounded-md overflow-hidden border-[3px] border-[#3a3a3a]">
            <Chessboard
              options={{
                position: data.fen,
                allowDragging: false,
                showNotation: true,
                darkSquareStyle: { backgroundColor: '#769656' },
                lightSquareStyle: { backgroundColor: '#eeeed2' },
                id: 'wcc-live-board',
              }}
            />
          </div>
        </div>
        <div className="flex-1 min-w-0">
          <p className="text-[10px] uppercase tracking-wide text-white/45 mb-1.5">Latest moves</p>
          <p className="text-sm text-white/80 leading-relaxed bg-black/30 border border-white/[0.06] rounded-lg px-3 py-2.5">
            {recent.length ? recent.join('  ') : 'Waiting for the first move…'}
          </p>
          <p className="text-[11px] text-white/45 mt-2">
            Auto-updates every minute from the live feed (The Week in Chess). When the game ends, its full board appears below like the others.
          </p>
        </div>
      </div>
    </div>
  );
}

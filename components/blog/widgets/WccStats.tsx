'use client';

import { WCC_GAMES } from '@/lib/chess/wcc2026';

interface ColourLine {
  games: number;
  wins: number;
  draws: number;
  losses: number;
  points: number;
}

function colourLine(player: 'Gukesh' | 'Sindarov', colour: 'white' | 'black'): ColourLine {
  const line: ColourLine = { games: 0, wins: 0, draws: 0, losses: 0, points: 0 };
  for (const g of WCC_GAMES) {
    if (!g.result) continue;
    const mine = colour === 'white' ? g.white === player : g.black === player;
    if (!mine) continue;
    line.games++;
    if (g.result === '1/2-1/2') {
      line.draws++;
      line.points += 0.5;
    } else {
      const winner = g.result === '1-0' ? g.white : g.black;
      if (winner === player) {
        line.wins++;
        line.points += 1;
      } else line.losses++;
    }
  }
  return line;
}

export default function WccStats() {
  const played = WCC_GAMES.filter((g) => g.result !== null);
  const decisive = played.filter((g) => g.result !== '1/2-1/2');
  const lengths = played.map((g) => Math.ceil(g.moves.length / 2));
  const avg = lengths.length ? lengths.reduce((a, b) => a + b, 0) / lengths.length : 0;
  const maxLen = Math.max(1, ...lengths);

  const openings = new Map<string, number[]>();
  for (const g of played) {
    const key = `${g.eco} ${g.opening}`;
    openings.set(key, [...(openings.get(key) ?? []), g.n]);
  }

  const players: ('Gukesh' | 'Sindarov')[] = ['Gukesh', 'Sindarov'];

  return (
    <div className="not-prose bg-[#1c1d20] border border-white/10 rounded-xl p-5 md:p-6 my-6 font-mono">
      <div className="grid sm:grid-cols-4 grid-cols-2 gap-3 mb-5 text-center">
        {[
          [`${played.length}`, 'games played'],
          [`${played.length - decisive.length}–${decisive.length}`, 'drawn–decisive'],
          [`${avg.toFixed(1)}`, 'avg moves / game'],
          [`${lengths.reduce((a, b) => a + b, 0)}`, 'total full moves'],
        ].map(([v, label]) => (
          <div key={label} className="bg-black/30 border border-white/[0.06] rounded-lg py-3">
            <p className="text-xl font-bold text-white/95">{v}</p>
            <p className="text-[10px] uppercase tracking-wide text-white/60 mt-0.5">{label}</p>
          </div>
        ))}
      </div>

      <p className="text-xs uppercase tracking-wide text-white/60 mb-2">Openings so far</p>
      <div className="space-y-1 mb-5">
        {[...openings.entries()].map(([name, games]) => (
          <p key={name} className="text-sm text-white/80">
            {name} <span className="text-white/55">— {games.length}× (Game{games.length > 1 ? 's' : ''} {games.join(', ')})</span>
          </p>
        ))}
      </div>

      <p className="text-xs uppercase tracking-wide text-white/60 mb-2">Game length</p>
      <div className="space-y-1.5 mb-5">
        {played.map((g) => {
          const len = Math.ceil(g.moves.length / 2);
          return (
            <div key={g.n} className="flex items-center gap-3 text-xs">
              <span className="w-10 shrink-0 text-white/60">G{g.n}</span>
              <div className="flex-1 h-2.5 rounded bg-white/[0.06] overflow-hidden">
                <div className="h-full rounded" style={{ width: `${(len / maxLen) * 100}%`, background: '#9ec49a' }} />
              </div>
              <span className="w-16 shrink-0 text-white/70">{len} moves</span>
            </div>
          );
        })}
      </div>

      <p className="text-xs uppercase tracking-wide text-white/60 mb-2">By colour</p>
      <div className="overflow-x-auto">
        <table className="w-full text-sm" style={{ minWidth: 420 }}>
          <thead>
            <tr className="text-left text-[11px] text-white/60 border-b border-white/10">
              <th className="py-1.5 pr-2 font-normal">Player</th>
              <th className="py-1.5 pr-2 font-normal">As White</th>
              <th className="py-1.5 font-normal">As Black</th>
            </tr>
          </thead>
          <tbody>
            {players.map((pl) => {
              const w = colourLine(pl, 'white');
              const b = colourLine(pl, 'black');
              const fmt = (l: ColourLine) => (l.games ? `${l.points} pts in ${l.games} (${l.wins}W ${l.draws}D ${l.losses}L)` : '—');
              return (
                <tr key={pl} className="border-b border-white/[0.05] last:border-0 text-white/85">
                  <td className="py-1.5 pr-2 font-serif">{pl === 'Gukesh' ? 'Gukesh Dommaraju' : 'Javokhir Sindarov'}</td>
                  <td className="py-1.5 pr-2">{fmt(w)}</td>
                  <td className="py-1.5">{fmt(b)}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}

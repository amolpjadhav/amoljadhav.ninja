'use client';

import WidgetShell from '@/components/tutorial/WidgetShell';

// "How close are we?" meter: the error-corrected (logical) qubit record
// against the article's RSA-2048 requirement, on a log scale (a linear
// bar would be invisible). Both values carry their dates and sources.
const CURRENT = 8; // Quantinuum, Sep 2026

export function HowCloseMeterCompact() {
  return <HowCloseMeter compact />;
}

export default function HowCloseMeter({ compact = false }: { compact?: boolean }) {
  const lo = 0;
  const hi = Math.log10(10_000);
  const pct = ((Math.log10(CURRENT) - lo) / (hi - lo)) * 100;
  const inner = (
    <>
      <div className="flex items-baseline justify-between gap-2 text-sm">
        <span className="text-white/80">Error-corrected qubits: best shown so far</span>
        <span className="font-mono text-white/90">
          <strong className="text-[#9ec49a]">8</strong> <span className="text-white/40">(Sep 2026)</span> of{' '}
          <strong className="text-[#e5a13c]">~1,400</strong> <span className="text-white/40">needed (2025 estimate)</span>
        </span>
      </div>
      <div className="relative h-4 rounded bg-white/[0.06] border border-white/12 overflow-hidden mt-2" role="img" aria-label="Progress from 8 error-corrected qubits today toward about 1,400 needed to break RSA-2048, log scale">
        <div className="h-full bg-[#9ec49a]" style={{ width: `${Math.max(2, pct)}%` }} />
        <div className="absolute inset-y-0 right-0 w-0.5 bg-[#e5a13c]" />
      </div>
      <div className="flex justify-between text-[10px] font-mono text-white/40 mt-1">
        <span>0 (log scale)</span>
        <span>RSA-2048 breaks here</span>
      </div>
      {!compact && (
        <p className="text-xs text-white/45 mt-2">
          Sources: Quantinuum&rsquo;s September 2026 record (8 logical qubits, no runs discarded) and Gidney&rsquo;s 2025 RSA-2048
          estimate (~1,400 logical qubits), both cited in the article.
        </p>
      )}
    </>
  );
  if (compact) return <div className="mt-4 rounded-xl bg-black/30 border border-white/[0.08] p-4">{inner}</div>;
  return <WidgetShell title="How close are we?">{inner}</WidgetShell>;
}

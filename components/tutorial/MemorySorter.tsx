'use client';

import { useMemo, useState } from 'react';
import WidgetShell, { WidgetButton } from './WidgetShell';
import { MEMORY_FACTS } from '@/lib/tutorial/widgets-logic';

// Sort 8 facts into the four kinds of memory. Click a fact, then a bucket
// (drag also works on desktop). Check grades against MEMORY_FACTS.
const KINDS = [
  { id: 'working', label: 'Working', hint: 'in the prompt right now' },
  { id: 'episodic', label: 'Episodic', hint: 'what happened before' },
  { id: 'semantic', label: 'Semantic', hint: 'facts about the world' },
  { id: 'procedural', label: 'Procedural', hint: 'skills and how-tos' },
] as const;

type Kind = (typeof KINDS)[number]['id'];

export default function MemorySorter() {
  const [assign, setAssign] = useState<Record<number, Kind | null>>({});
  const [selected, setSelected] = useState<number | null>(null);
  const [checked, setChecked] = useState(false);

  const score = useMemo(
    () => MEMORY_FACTS.filter(([, kind], i) => assign[i] === kind).length,
    [assign]
  );
  const placed = Object.values(assign).filter(Boolean).length;

  const place = (factIdx: number, kind: Kind) => {
    setChecked(false);
    setAssign((prev) => ({ ...prev, [factIdx]: kind }));
    setSelected(null);
  };

  return (
    <WidgetShell
      title="Sort the memory"
      caption="The useful question is not how much to store, but what kind of thing it is — each kind gets recalled, and forgotten, differently."
    >
      <p className="text-xs font-mono text-white/45 mb-2">1 · Pick a fact {selected !== null ? '(selected — now pick a bucket)' : ''}</p>
      <div className="flex flex-wrap gap-1.5" role="listbox" aria-label="Facts to sort">
        {MEMORY_FACTS.map(([fact], i) => {
          const isPlaced = !!assign[i];
          const correct = checked && assign[i] === MEMORY_FACTS[i][1];
          const wrong = checked && isPlaced && !correct;
          return (
            <button
              key={fact}
              draggable
              onDragStart={(e) => e.dataTransfer.setData('text/plain', String(i))}
              onClick={() => setSelected(selected === i ? null : i)}
              aria-pressed={selected === i}
              className={`text-left text-xs px-2.5 py-2 rounded-lg border max-w-full focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#e5c07b] ${
                wrong
                  ? 'border-[#e5484d]/70 bg-[#e5484d]/[0.08] text-white/85'
                  : correct
                    ? 'border-[#9ec49a]/70 bg-[#9ec49a]/[0.08] text-white/85'
                    : selected === i
                      ? 'border-[#e5c07b] bg-[#e5c07b]/[0.1] text-white/90'
                      : isPlaced
                        ? 'border-white/25 bg-white/[0.05] text-white/60'
                        : 'border-white/15 text-white/75 hover:border-white/35'
              }`}
            >
              {fact}
              {isPlaced && <span className="block font-mono text-[10px] text-white/40 mt-1">→ {assign[i]}</span>}
            </button>
          );
        })}
      </div>

      <p className="text-xs font-mono text-white/45 mt-4 mb-2">2 · Drop it in a bucket</p>
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-2">
        {KINDS.map((k) => (
          <button
            key={k.id}
            onClick={() => selected !== null && place(selected, k.id)}
            onDragOver={(e) => e.preventDefault()}
            onDrop={(e) => {
              e.preventDefault();
              const idx = Number(e.dataTransfer.getData('text/plain'));
              if (Number.isInteger(idx)) place(idx, k.id);
            }}
            disabled={selected === null}
            className="rounded-lg border border-dashed border-white/20 px-3 py-3 text-left hover:border-[#e5c07b]/60 disabled:opacity-50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#e5c07b]"
            aria-label={`Assign selected fact to ${k.label} memory`}
          >
            <span className="block font-mono text-sm text-white/90">{k.label}</span>
            <span className="block text-[11px] text-white/40 mt-0.5">{k.hint}</span>
            <span className="block font-mono text-[11px] text-[#e5c07b] mt-1.5">
              {MEMORY_FACTS.filter((_, i) => assign[i] === k.id).length} placed
            </span>
          </button>
        ))}
      </div>

      <div className="flex items-center gap-3 mt-4">
        <WidgetButton primary onClick={() => setChecked(true)} disabled={placed < MEMORY_FACTS.length} label="Check my sorting">
          Check
        </WidgetButton>
        <WidgetButton
          onClick={() => { setAssign({}); setChecked(false); setSelected(null); }}
          label="Reset the sorter"
        >
          Reset
        </WidgetButton>
        <span className="text-sm font-mono text-white/70" aria-live="polite">
          {checked ? `${score} / ${MEMORY_FACTS.length} correct` : `${placed} / ${MEMORY_FACTS.length} placed`}
        </span>
      </div>
    </WidgetShell>
  );
}

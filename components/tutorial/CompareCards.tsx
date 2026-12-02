'use client';

import WidgetShell from './WidgetShell';

// Static side-by-side cards for Modules 6 and 12: the comparison is the
// content, so no widget logic is needed (per the design rule).

function Table({ head, rows }: { head: string[]; rows: string[][] }) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full text-sm">
        <thead>
          <tr className="text-left font-mono text-xs uppercase text-white/45">
            {head.map((h) => (
              <th key={h} className="py-2 pr-3 font-normal">{h}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((r) => (
            <tr key={r[0]} className="border-t border-white/[0.06] text-white/75">
              {r.map((c, i) => (
                <td key={i} className={`py-2 pr-3 align-top ${i === 0 ? 'font-mono text-white/90 whitespace-nowrap' : ''}`}>{c}</td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export function FrameworkCompare() {
  return (
    <WidgetShell
      title="Same agent, two ways"
      caption="Frameworks package the loop you built in Module 5. What they hide is exactly what you reach for when production breaks at 2 a.m."
    >
      <Table
        head={['', 'Hand-built loop (Module 5)', 'LangGraph / DSPy']}
        rows={[
          ['Control flow', 'Your code: a for-loop you can read top to bottom', 'Graph nodes and edges, or declared signatures'],
          ['Debugging', 'Print the messages; every step is visible', 'Trace tooling — good, but one abstraction away'],
          ['Branching & approvals', 'You write the if-statements yourself', 'Built-in: interrupts, retries, human-in-the-loop'],
          ['Prompt tuning', 'Manual: edit, run eval, repeat', 'DSPy optimizers search it for you (Module 9)'],
          ['When it wins', 'Small agents, weird requirements, learning', 'Long-running, branching, multi-actor systems'],
        ]}
      />
    </WidgetShell>
  );
}

export function HarnessCompare() {
  return (
    <WidgetShell
      title="Three harnesses, three bets"
      caption="Same models, different harnesses, measurably different results — the harness is a design decision, not plumbing."
    >
      <Table
        head={['Harness', 'Tools', 'Context', 'Planning']}
        rows={[
          ['SWE-agent', 'Purpose-built commands (open, search, edit a file range)', 'File views, truncated deliberately', 'Mostly reactive: act, observe, repeat'],
          ['OpenHands', 'General shell + browser + editor', 'Event log with condensation', 'Explicit task decomposition'],
          ['Claude Code', 'Shell, file edit, search — tuned to the model', 'Auto-compaction near the limit', 'Plans in prose, then executes; strong at long runs'],
        ]}
      />
    </WidgetShell>
  );
}

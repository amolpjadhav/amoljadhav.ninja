'use client';

import { useState } from 'react';
import WidgetShell, { WidgetButton } from './WidgetShell';
import { needAgentLevel } from '@/lib/tutorial/widgets-logic';

const QUESTIONS: { text: string; hint: string }[] = [
  { text: 'Can you write down the exact steps in advance?', hint: 'Fixed recipe, or does the path depend on what turns up?' },
  { text: 'Does it need external data or tools (search, APIs, files)?', hint: 'Anything beyond the prompt itself.' },
  { text: 'Do later steps depend on results you cannot predict?', hint: 'If step 3 changes based on step 2 in ways you cannot list.' },
  { text: 'Is "done" fuzzy — the model decides when to stop?', hint: 'Versus a fixed final step you can name.' },
  { text: 'Would a wrong autonomous action be expensive or hard to undo?', hint: 'Sending, paying, deleting, publishing.' },
];

export default function NeedAgentQuiz() {
  const [answers, setAnswers] = useState<(boolean | null)[]>(Array(QUESTIONS.length).fill(null));
  const done = answers.every((a) => a !== null);
  const result = done ? needAgentLevel(answers as boolean[]) : null;

  return (
    <WidgetShell
      title="Do you need an agent?"
      caption="The rule from Module 1: use the least autonomy that solves the problem. A pipeline you can test beats an agent you can't."
    >
      <ol className="space-y-3">
        {QUESTIONS.map((q, i) => (
          <li key={q.text} className="flex flex-wrap items-center gap-x-3 gap-y-1.5">
            <div className="flex-1 min-w-[220px]">
              <p className="text-sm text-white/85">{i + 1}. {q.text}</p>
              <p className="text-xs text-white/40">{q.hint}</p>
            </div>
            <div className="flex gap-1.5" role="group" aria-label={`Question ${i + 1}`}>
              {([true, false] as const).map((v) => (
                <button
                  key={String(v)}
                  onClick={() => setAnswers((prev) => prev.map((a, j) => (j === i ? v : a)))}
                  aria-pressed={answers[i] === v}
                  className={`text-xs font-mono px-3 py-1.5 rounded-md border focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#e5c07b] ${
                    answers[i] === v
                      ? 'bg-[#e5c07b] text-black border-[#e5c07b] font-bold'
                      : 'text-white/60 border-white/15 hover:border-white/35'
                  }`}
                >
                  {v ? 'Yes' : 'No'}
                </button>
              ))}
            </div>
          </li>
        ))}
      </ol>

      {result ? (
        <div className="mt-4 rounded-lg border border-[#e5c07b]/40 bg-[#e5c07b]/[0.06] px-4 py-3" aria-live="polite">
          <p className="font-mono text-sm text-white/90">
            Build a: <span className="text-[#e5c07b] font-bold text-base">{result.level}</span>
          </p>
          <p className="text-sm text-white/65 mt-1">{result.reason}</p>
          <div className="mt-2.5">
            <WidgetButton onClick={() => setAnswers(Array(QUESTIONS.length).fill(null))}>Start over</WidgetButton>
          </div>
        </div>
      ) : (
        <p className="mt-3 text-xs font-mono text-white/40" aria-live="polite">
          Answer all five and the verdict appears here.
        </p>
      )}
    </WidgetShell>
  );
}

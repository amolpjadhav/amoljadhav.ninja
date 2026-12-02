'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import Header from '@/components/layout/Header';
import { TUTORIAL_MODULES, type TutorialModule } from '@/lib/tutorial/modules';
import PythonCode from '@/components/tutorial/PythonCode';
import AgentLoopStepper from '@/components/tutorial/AgentLoopStepper';
import PassKCalculator from '@/components/tutorial/PassKCalculator';
import dynamic from 'next/dynamic';

// Widgets load only when their module is opened (they render inside the
// open accordion panel), so collapsed modules cost no widget code.
const NeedAgentQuiz = dynamic(() => import('@/components/tutorial/NeedAgentQuiz'), { ssr: false });
const ContextBudget = dynamic(() => import('@/components/tutorial/ContextBudget'), { ssr: false });
const MemorySorter = dynamic(() => import('@/components/tutorial/MemorySorter'), { ssr: false });
const MultiAgentCost = dynamic(() => import('@/components/tutorial/MultiAgentCost'), { ssr: false });
const InjectionDemo = dynamic(() => import('@/components/tutorial/InjectionDemo'), { ssr: false });
const FrameworkCompare = dynamic(() => import('@/components/tutorial/CompareCards').then((m) => m.FrameworkCompare), { ssr: false });
const HarnessCompare = dynamic(() => import('@/components/tutorial/CompareCards').then((m) => m.HarnessCompare), { ssr: false });

// LOCAL-ONLY PREVIEW — interactive polish pass (accordion, tabs, progress,
// stepper, calculator). Not wired to Supabase, not linked from the site.

const TITLE = 'Engineering AI Agents: A 6-Week Self-Study Path (Based on Stanford CS 329Z)';
const STORAGE_KEY = 'tutorial-build-progress-v1';
const TABS = ['Core ideas', 'Build', 'Read', 'Watch'] as const;
type Tab = (typeof TABS)[number];

/** Minimal **bold** renderer for module text (no raw HTML from data). */
function MdText({ text }: { text: string }) {
  const parts = text.split('**');
  return (
    <>
      {parts.map((part, i) =>
        i % 2 === 1 ? (
          <strong key={i} className="text-white/95 font-semibold">{part}</strong>
        ) : (
          <span key={i}>{part}</span>
        )
      )}
    </>
  );
}

function firstSentence(s: string): string {
  const m = s.match(/^[^.!?]+[.!?]/);
  return m ? m[0] : s;
}

function ModuleItem({
  mod,
  open,
  onToggle,
  done,
  onToggleDone,
}: {
  mod: TutorialModule;
  open: boolean;
  onToggle: () => void;
  done: boolean;
  onToggleDone: () => void;
}) {
  const [tab, setTab] = useState<Tab>('Core ideas');
  const panelId = `${mod.id}-panel`;
  const headerId = `${mod.id}-header`;

  return (
    <section id={mod.id} className="bg-[#1c1d20] border border-white/10 rounded-xl overflow-hidden scroll-mt-28">
      <div className="flex items-stretch">
        <button
          id={headerId}
          aria-expanded={open}
          aria-controls={panelId}
          onClick={onToggle}
          className="flex-1 text-left px-5 py-4 hover:bg-white/[0.03] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#e5c07b]"
        >
          <span className="flex items-baseline gap-3">
            <span className="font-mono text-xs text-[#e5c07b] shrink-0">Module {mod.n}</span>
            <span className="font-serif text-lg font-bold text-white/95 leading-snug">{mod.title}</span>
            <span className="ml-auto text-white/40 shrink-0" aria-hidden>{open ? '−' : '+'}</span>
          </span>
          {!open && (
            <span className="block mt-1.5 pl-0 text-sm text-white/55 leading-relaxed">{firstSentence(mod.lead)}</span>
          )}
        </button>
        <label
          className={`flex items-center gap-2 px-4 border-l border-white/[0.06] cursor-pointer select-none text-xs font-mono shrink-0 ${
            done ? 'text-[#e5c07b]' : 'text-white/50 hover:text-white/75'
          }`}
          title="Mark this module's Build exercise done"
        >
          <input
            type="checkbox"
            checked={done}
            onChange={onToggleDone}
            aria-label={`Module ${mod.n} build exercise done`}
            className="w-4 h-4 accent-[#e5c07b] cursor-pointer"
          />
          <span className="hidden sm:inline">Build done</span>
        </label>
      </div>

      {open && (
        <div id={panelId} role="region" aria-labelledby={headerId} className="border-t border-white/[0.06] px-5 py-4">
          <p className="text-[15px] leading-relaxed text-white/75">{mod.lead}</p>

          <div className="flex flex-wrap gap-1.5 mt-4" role="tablist" aria-label={`Module ${mod.n} sections`}>
            {TABS.map((t) => (
              <button
                key={t}
                role="tab"
                aria-selected={tab === t}
                onClick={() => setTab(t)}
                className={`text-xs font-mono px-3 py-1.5 rounded-full border transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#e5c07b] ${
                  tab === t
                    ? 'bg-[#e5c07b] text-black border-[#e5c07b] font-bold'
                    : 'text-white/60 border-white/15 hover:border-white/35 hover:text-white'
                }`}
              >
                {t}
              </button>
            ))}
          </div>

          <div className="mt-4" role="tabpanel">
            {tab === 'Core ideas' && (
              <ul className="space-y-2.5">
                {mod.core.map((c, i) => (
                  <li key={i} className="flex gap-3 text-[15px] leading-relaxed text-white/75">
                    <span className="text-[#e5c07b] mt-0.5 shrink-0" aria-hidden>•</span>
                    <span><MdText text={c} /></span>
                  </li>
                ))}
              </ul>
            )}
            {tab === 'Build' && (
              <p className="text-[15px] leading-relaxed text-white/75">
                <MdText text={mod.build} />
              </p>
            )}
            {tab === 'Read' && (
              <ul className="space-y-2.5">
                {mod.read.map((r, i) => (
                  <li key={i} className="flex gap-3 text-[15px] leading-relaxed text-white/75">
                    <span className="text-[#e5c07b] mt-0.5 shrink-0" aria-hidden>→</span>
                    <span><MdText text={r} /></span>
                  </li>
                ))}
              </ul>
            )}
            {tab === 'Watch' && (
              <p className="text-[15px] leading-relaxed text-white/75">
                {mod.watch || 'See the course schedule for the lecture video and slides.'}{' '}
                <a href="https://cs329z.stanford.edu/" target="_blank" rel="noopener noreferrer" className="text-[#e5c07b] underline underline-offset-2">
                  CS 329Z course page
                </a>
              </p>
            )}
          </div>

          {mod.n === 1 && <NeedAgentQuiz />}
          {mod.n === 2 && <ContextBudget />}
          {mod.n === 5 && (
            <div className="mt-2">
              <PythonCode />
              <AgentLoopStepper />
            </div>
          )}
          {mod.n === 6 && <FrameworkCompare />}
          {mod.n === 7 && <MemorySorter />}
          {mod.n === 8 && <MultiAgentCost />}
          {mod.n === 10 && <PassKCalculator />}
          {mod.n === 11 && <InjectionDemo />}
          {mod.n === 12 && <HarnessCompare />}
        </div>
      )}
    </section>
  );
}

const CAPSTONE_ROWS: [string, string, string, string][] = [
  ['1', '1–2', 'Choose the capstone task; structured-output extractor', '5'],
  ['2', '3–4', 'RAG with recall@5 measured; 3 working tools', '6'],
  ['3', '5–6', 'Hand-built loop with limits and compaction; framework rewrite', '7'],
  ['4', '7–8', 'Memory across sessions; orchestrator vs single-agent comparison', '6'],
  ['5', '9–10', '30-task eval harness; one optimization run with before/after scores', '7'],
  ['6', '11–12', 'Injection test and defenses; demo video and write-up', '6'],
];

export default function PreviewEngineeringAiAgents() {
  const [openId, setOpenId] = useState<string | null>('module-1');
  const [done, setDone] = useState<Record<number, boolean>>({});

  useEffect(() => {
    // Deferred to a frame callback: localStorage is an external system,
    // and reading it here also keeps SSR HTML identical to first paint.
    const frame = requestAnimationFrame(() => {
      try {
        const raw = localStorage.getItem(STORAGE_KEY);
        if (raw) setDone(JSON.parse(raw) as Record<number, boolean>);
      } catch { /* private mode: progress simply does not persist */ }
      const hash = window.location.hash.replace('#', '');
      if (TUTORIAL_MODULES.some((m) => m.id === hash)) {
        setOpenId(hash);
        document.getElementById(hash)?.scrollIntoView({ block: 'start' });
      }
    });
    return () => cancelAnimationFrame(frame);
  }, []);

  const persist = useCallback((next: Record<number, boolean>) => {
    setDone(next);
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(next)); } catch { /* ignore */ }
  }, []);

  const openModule = useCallback((id: string) => {
    setOpenId(id);
    try { history.replaceState(null, '', `#${id}`); } catch { /* ignore */ }
    requestAnimationFrame(() => document.getElementById(id)?.scrollIntoView({ block: 'start', behavior: 'smooth' }));
  }, []);

  const doneCount = useMemo(() => TUTORIAL_MODULES.filter((m) => done[m.n]).length, [done]);

  return (
    <>
      <Header />
      <main className="min-h-screen pt-24 pb-16 px-4">
        <div className="container mx-auto max-w-3xl lg:w-[80vw] lg:max-w-5xl">
          <div className="mb-8">
            <span className="inline-block text-xs font-bold uppercase tracking-wide px-2.5 py-1 rounded mb-3 bg-[#e5c07b]/10 text-[#e5c07b]">
              AI · Draft preview
            </span>
            <h1 className="font-serif text-3xl md:text-4xl font-bold text-white/95 leading-tight">{TITLE}</h1>
            <p className="mt-3 text-sm text-white/50 font-mono">
              Dec 1, 2026 · Amol Jadhav · 6 weeks · 12 modules · ~37 hours
            </p>
          </div>

          <section className="bg-[#1c1d20] border border-white/10 rounded-xl p-6 mb-6">
            <h2 className="font-serif text-xl font-bold text-white/95">How to use this tutorial</h2>
            <div className="mt-3 space-y-3 text-[15px] leading-relaxed text-white/75">
              <p>
                This is a 6-week, 12-module path to building AI agents from scratch, organized around the public syllabus of
                Stanford&apos;s CS 329Z: Engineering AI Agents (Fall 2026, taught by Diyi Yang, Michael Ryan and John Yang). The
                explanations and exercises here are my own; the readings, slides and lecture videos are the course&apos;s, linked
                in each module.
              </p>
              <p>
                The arc: start with one LLM call, add retrieval and tools, wrap them in an agent loop, then learn to measure,
                optimize and secure what you built. Build each piece by hand first, then see how frameworks like DSPy and
                LangGraph package the same patterns.
              </p>
              <p>
                You need: comfortable Python, an API key for any frontier model, and about 6 hours a week. No ML background is
                required for modules 1–8; modules 9–10 touch on fine-tuning but you can skim the math.
              </p>
            </div>

            <div className="mt-5">
              <div className="flex items-center justify-between text-xs font-mono text-white/55 mb-1.5">
                <span>{doneCount} of 12 done</span>
                <span>{Math.round((doneCount / 12) * 100)}%</span>
              </div>
              <div className="h-2 rounded-full bg-white/10 overflow-hidden" role="progressbar" aria-valuenow={doneCount} aria-valuemin={0} aria-valuemax={12} aria-label="Modules completed">
                <div className="h-full bg-[#e5c07b] transition-all duration-300" style={{ width: `${(doneCount / 12) * 100}%` }} />
              </div>
            </div>

            <nav aria-label="Modules" className="flex flex-wrap gap-1.5 mt-5">
              {TUTORIAL_MODULES.map((m) => (
                <button
                  key={m.id}
                  onClick={() => openModule(m.id)}
                  aria-current={openId === m.id || undefined}
                  className={`text-xs font-mono px-3 py-1.5 rounded-full border transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#e5c07b] ${
                    openId === m.id
                      ? 'bg-[#e5c07b] text-black border-[#e5c07b] font-bold'
                      : done[m.n]
                        ? 'text-[#e5c07b] border-[#e5c07b]/50 hover:border-[#e5c07b]'
                        : 'text-white/60 border-white/15 hover:border-white/35 hover:text-white'
                  }`}
                >
                  {done[m.n] ? '✓ ' : ''}{m.short}
                </button>
              ))}
              <button
                onClick={() => openModule('capstone')}
                className="text-xs font-mono px-3 py-1.5 rounded-full border text-white/60 border-white/15 hover:border-white/35 hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#e5c07b]"
              >
                Capstone
              </button>
            </nav>
          </section>

          <div className="space-y-4">
            {TUTORIAL_MODULES.map((mod) => (
              <ModuleItem
                key={mod.id}
                mod={mod}
                open={openId === mod.id}
                onToggle={() => setOpenId(openId === mod.id ? null : mod.id)}
                done={!!done[mod.n]}
                onToggleDone={() => persist({ ...done, [mod.n]: !done[mod.n] })}
              />
            ))}
          </div>

          <section id="capstone" className="bg-[#1c1d20] border border-white/10 rounded-xl p-6 mt-6 scroll-mt-28">
            <p className="font-mono text-xs text-[#e5c07b]">Capstone</p>
            <h2 className="font-serif text-xl font-bold text-white/95 mt-1">Capstone and 6-week plan</h2>
            <p className="mt-3 text-[15px] leading-relaxed text-white/75">
              The capstone is one agent, built up module by module, that you can demo and measure: pick a real task you care
              about, and every module&apos;s exercise becomes a feature of it. Required pieces: retrieval (Module 3), at least
              3 tools (Module 4), a hand-built loop (Module 5), memory across sessions (Module 7), an eval set of 30+ tasks
              with pass@k and pass^k (Module 10), and one injection test (Module 11). Deliverables: a 3-minute demo video, the
              eval results before and after one optimization, and a one-page write-up of what failed and why.
            </p>
            <div className="overflow-x-auto mt-4">
              <table className="w-full text-sm">
                <thead>
                  <tr className="text-left text-white/45 font-mono text-xs uppercase">
                    <th className="py-2 pr-3">Week</th><th className="py-2 pr-3">Modules</th><th className="py-2 pr-3">Build by the end of the week</th><th className="py-2">Hours</th>
                  </tr>
                </thead>
                <tbody>
                  {CAPSTONE_ROWS.map((r) => (
                    <tr key={r[0]} className="border-t border-white/[0.06] text-white/75">
                      <td className="py-2 pr-3 font-mono">{r[0]}</td>
                      <td className="py-2 pr-3 font-mono">{r[1]}</td>
                      <td className="py-2 pr-3">{r[2]}</td>
                      <td className="py-2 font-mono">{r[3]}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <p className="mt-4 text-sm text-white/55 leading-relaxed">
              Where to go next: the course&apos;s homework harnesses (assignment 1, assignment 2) are public on GitHub and make
              good extra practice. The full schedule, slides and videos are on the{' '}
              <a href="https://cs329z.stanford.edu/" target="_blank" rel="noopener noreferrer" className="text-[#e5c07b] underline underline-offset-2">
                CS 329Z course page
              </a>
              .
            </p>
            <p className="mt-3 text-xs text-white/40 leading-relaxed">
              Sources: everything in the Read and Watch lists comes from the CS 329Z syllabus, as listed on 1 December 2026.
              Explanations, exercises, code and the 6-week plan are original to this tutorial; this guide is not affiliated
              with Stanford.
            </p>
          </section>
        </div>
      </main>
    </>
  );
}

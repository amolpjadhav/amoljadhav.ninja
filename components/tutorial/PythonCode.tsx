'use client';

import { useMemo } from 'react';

// Tiny Python syntax highlighter (keywords, strings, comments, numbers)
// for the tutorial's single code block. Tokenizes per line so a stepper
// can highlight individual lines by index.

const KEYWORDS = new Set([
  'def', 'return', 'for', 'in', 'if', 'not', 'try', 'except', 'as', 'with',
  'import', 'from', 'None', 'True', 'False', 'raise', 'while', 'break',
]);

const TOKEN_RE = /(#.*$)|("(?:[^"\\]|\\.)*"|'(?:[^'\\]|\\.)*')|\b(\d+(?:\.\d+)?)\b|([A-Za-z_][A-Za-z0-9_]*)/g;

export function highlightLine(line: string, keyPrefix: string): React.ReactNode[] {
  const out: React.ReactNode[] = [];
  let last = 0;
  let k = 0;
  for (const m of line.matchAll(TOKEN_RE)) {
    const idx = m.index ?? 0;
    if (idx > last) out.push(line.slice(last, idx));
    const [full, comment, str, num, word] = m;
    const style = comment
      ? { color: '#7d8590', fontStyle: 'italic' as const }
      : str
        ? { color: '#98c379' }
        : num
          ? { color: '#e5a13c' }
          : word && KEYWORDS.has(word)
            ? { color: '#c792ea' }
            : undefined;
    out.push(
      <span key={`${keyPrefix}-${k++}`} style={style}>
        {full}
      </span>
    );
    last = idx + full.length;
  }
  if (last < line.length) out.push(line.slice(last));
  return out;
}

export const AGENT_LOOP_CODE = `def run_agent(task, tools, llm, max_steps=15):
    messages = [
        {"role": "system", "content": "Use the tools to complete the task. "
                                      "When finished, reply with the final answer only."},
        {"role": "user", "content": task},
    ]
    for step in range(max_steps):
        reply = llm(messages, tools=[t.schema for t in tools.values()])
        messages.append(reply.as_message())

        if not reply.tool_calls:            # model chose to stop
            return reply.text

        for call in reply.tool_calls:       # run each requested tool
            try:
                result = tools[call.name].run(**call.arguments)
            except Exception as e:          # errors go back to the model
                result = f"Error: {e}"
            messages.append({"role": "tool", "tool_call_id": call.id,
                             "content": str(result)[:4000]})   # cap long outputs

    return "Stopped: step limit reached"`;

export default function PythonCode({
  highlighted = [],
}: {
  highlighted?: number[];
}) {
  const lines = useMemo(() => AGENT_LOOP_CODE.split('\n'), []);
  const hl = useMemo(() => new Set(highlighted), [highlighted]);
  return (
    <pre
      className="overflow-x-auto rounded-lg bg-black/40 border border-white/[0.08] p-4 text-[12.5px] leading-relaxed font-mono"
      aria-label="The agent loop in Python"
    >
      <code>
        {lines.map((line, i) => (
          <div
            key={i}
            className={hl.has(i) ? 'bg-[#e5c07b]/[0.13] -mx-2 px-2 rounded' : undefined}
          >
            {highlightLine(line, `l${i}`)}
            {'\n'}
          </div>
        ))}
      </code>
    </pre>
  );
}

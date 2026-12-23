// Publishes "Gambits, Traps and Quick Mates: A Field Guide With a Board"
// to the blog.
//
// The HTML is generated from drafts/gambits-traps-and-quick-mates.md, so
// the draft stays the source of truth. Entities are deliberately absent:
// the article HTML is injected with dangerouslySetInnerHTML, and a string
// containing "&mdash;" cannot match the DOM it produces.
//
// Idempotent: upserts on slug, so re-running updates rather than duplicating.
// Usage: node scripts/publish-gambits-traps-and-quick-mates.mjs [--dry-run]

import { createClient } from '@supabase/supabase-js';
import { readFileSync, existsSync } from 'fs';

loadEnvLocal();

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
if (!supabaseUrl || !serviceKey) {
  console.error('Missing NEXT_PUBLIC_SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY in .env.local.');
  process.exit(1);
}
const supabase = createClient(supabaseUrl, serviceKey, {
  auth: { autoRefreshToken: false, persistSession: false },
});

const TITLE = 'Gambits, Traps and Quick Mates: A Field Guide With a Board';
const SLUG = 'gambits-traps-and-quick-mates';
const CATEGORY = 'Gaming';
const READ_TIME = 15;
const EXCERPT =
  'Eighteen famous gambits, opening traps and quick mates, each on a board you can step through past the trap to the mate.';

const QUIZ = [
  {
    question: "In Fool's Mate (1. f3 e5 2. g4 Qh4#), what actually loses the game?",
    options: ['White develops no pieces at all', 'Two pawn moves open the diagonal to White’s own king', 'Black sacrifices the queen', 'White castles too early'],
    correctIndex: 1,
    explanation: 'f3 and g4 both weaken the e1–h4 diagonal. The queen mates down it because nothing can block and the king cannot move.',
  },
  {
    question: 'Black sees Scholar’s Mate coming (Qh5 aiming at f7). A sound way to stop it is:',
    options: ['Take the queen at once', 'Ignore it and castle queenside', 'Block or defend f7, for example with …g6, …Qe7 or …Qf6 ideas, then develop', 'Push the a-pawn'],
    correctIndex: 2,
    explanation: 'Cover f7 and develop. Once f7 is defended, the early queen becomes a target that loses time being chased.',
  },
  {
    question: 'In Légal’s Mate, after Nxe5 Black grabs the queen with …Bxd1 and gets mated. What should Black have played instead?',
    options: ['…dxe5, taking the knight', '…Ke7, running at once', '…Qxd1, taking with the queen', '…gxf6, opening the kingside'],
    correctIndex: 0,
    explanation: 'Take the knight: 5...dxe5 6. Qxg4 leaves Black a pawn down — annoying, but taking the queen allows Bxf7+ and Nd5 mate.',
  },
  {
    question: 'What does White buy in the Evans Gambit (4. b4) when Black takes the pawn?',
    options: ['A pawn majority', 'Tempi against the bishop and a fast c3–d4 center', 'A safer king', 'The bishop pair guaranteed'],
    correctIndex: 1,
    explanation: 'Each bishop move Black spends is a move White spends building the center. Castled with the center owned is the compensation.',
  },
  {
    question: 'In Noah’s Ark Trap, why is White’s bishop on b3 trapped?',
    options: ['It is taken by a knight fork', 'a4 is covered by the b5 pawn, a2 and c2 are blocked by White’s own pawns, and d5 by its own queen', 'White blunders it in one move', 'It is pinned to the king and taken'],
    correctIndex: 1,
    explanation: 'No tactic, just a cage. At best White recovers two pawns for the bishop with Bxc4 bxc4 Qxc4.',
  },
  {
    question: 'The Stafford Gambit keeps winning online. How does White avoid its mate?',
    options: ['Grab every pawn offered at once', 'Run the king from every check', 'Play 6. Be2, develop, and keep the pawn', 'Take on g5 with the bishop'],
    correctIndex: 2,
    explanation: '6. Bg5?? allows 6...Nxe4 7. Bxd8 Bxf2+ 8. Ke2 Bg4#. Develop with Be2 instead and White is simply a pawn up.',
  },
];

function inline(text) {
  const tags = []; const codes = [];
  const out = text
    .replace(/<[A-Za-z/!][^<>]*>/g, (t) => { tags.push(t); return `~T${tags.length - 1}T~`; })
    .replace(/&/g, '&amp;')
    .replace(/`([^`]+?)`/g, (_, c) => { codes.push(c); return `~C${codes.length - 1}C~`; })
    .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
    .replace(/(?<!\*)\*([^*]+?)\*(?!\*)/g, '<em>$1</em>')
    .replace(/\[([^\]]+?)\]\(([^)]+?)\)/g, '<a href="$2">$1</a>')
    .replace(/"([^"]*)"/g, '“$1”')
    .replace(/'/g, '’');
  return out
    .replace(/~C([0-9]+)C~/g, (_, i) => `<code>${codes[Number(i)]}</code>`)
    .replace(/~T([0-9]+)T~/g, (_, i) => tags[Number(i)])
    .replace(/href=“([^”]*)”/g, 'href="$1"');
}

function renderTable(lines) {
  const rows = lines.map((l) => l.trim().replace(/^\||\|$/g, '').split('|').map((c) => c.trim()));
  const isSep = (r) => r.length > 0 && r.every((c) => /^:?-+:?$/.test(c));
  const head = rows[0];
  const data = rows.slice(1).filter((r) => !isSep(r));
  const th = head.map((c) => `<th>${inline(c)}</th>`).join('');
  const trs = data.map((r) => `<tr>${r.map((c) => `<td>${inline(c)}</td>`).join('')}</tr>`).join('\n');
  return `<table>\n<thead><tr>${th}</tr></thead>\n<tbody>\n${trs}\n</tbody>\n</table>`;
}

function renderDraft() {
  const md = readFileSync(new URL('../drafts/gambits-traps-and-quick-mates.md', import.meta.url), 'utf-8');
  const trimmed = md.replace(/\n\*Quiz \(6 questions[^*]*\*\s*$/, '\n');
  return trimmed.trim().split(/\n\s*\n/).filter((b) => b.trim())
    .filter((b) => !b.trim().startsWith('# '))
    .filter((b) => !/^Category:\s/.test(b.trim()))
    .filter((b) => !/^-{3,}\s*$/.test(b.trim()))
    .map((block) => {
      const b = block.trim();
      if (b.startsWith('<div data-widget=')) return b;
      if (/^#{2,3} /.test(b)) return `<h2>${inline(b.replace(/^#{2,3} /, '').trim())}</h2>`;
      const lines = b.split('\n').map((l) => l.trim());
      if (lines.length > 1 && lines.every((l) => l.startsWith('|'))) return renderTable(lines);
      if (lines.every((l) => l.startsWith('- '))) return `<ul>\n${lines.map((l) => `<li>${inline(l.slice(2))}</li>`).join('\n')}\n</ul>`;
      return `<p>${inline(lines.join(' '))}</p>`;
    }).join('\n');
}

const CONTENT = renderDraft();

async function main() {
  const dryRun = process.argv[2] === '--dry-run';
  const widgets = [...CONTENT.matchAll(/data-widget="([^"]+)"/g)].map((m) => m[1]);
  console.log(`  ${CONTENT.length} chars of HTML, widgets: ${widgets.length}, quiz: ${QUIZ.length}`);
  if (widgets.length !== 19 || widgets.some((w) => w !== 'analysis-board')) {
    console.error(`Refusing to publish: expected 19 analysis-board widgets, found ${widgets.length}.`);
    process.exit(1);
  }
  if (!CONTENT.includes('<table>')) {
    console.error('Refusing to publish: the summary table is missing.');
    process.exit(1);
  }
  const text = CONTENT.replace(/<[^>]*>/g, '');
  if (/&(?!amp;|lt;|gt;|nbsp;)[a-zA-Z]+;/.test(text)) {
    console.error('Refusing to publish: the HTML contains entities that will not survive serialisation.');
    process.exit(1);
  }
  // Internal links must resolve to published posts.
  const hrefs = [...CONTENT.matchAll(/href="(\/blog\/[^"]+)"/g)].map((m) => m[1].split('#')[0]);
  if (hrefs.length > 0) {
    const { data } = await supabase.from('blog_posts').select('slug').eq('published', true);
    const known = new Set((data ?? []).map((r) => `/blog/${r.slug}`));
    known.add(`/blog/${SLUG}`);
    const broken = hrefs.filter((h) => !known.has(h));
    if (broken.length > 0) {
      console.error(`Refusing to publish: broken internal links: ${[...new Set(broken)].join(', ')}`);
      process.exit(1);
    }
  }
  if (dryRun) {
    console.log('Dry run — nothing written.');
    return;
  }
  const row = { title: TITLE, slug: SLUG, content: CONTENT, excerpt: EXCERPT, published: true, category: CATEGORY, read_time: READ_TIME, quiz: QUIZ };
  const { data, error } = await supabase.from('blog_posts').upsert(row, { onConflict: 'slug' }).select('title, slug, published, category, read_time').single();
  if (error) {
    console.error('Publish failed:', error.message);
    process.exit(1);
  }
  console.log(`Published: ${data.title}`);
  console.log(`  /blog/${data.slug} — ${data.category}, ${data.read_time} min, published=${data.published}`);
}

function loadEnvLocal() {
  const path = new URL('../.env.local', import.meta.url);
  if (!existsSync(path)) return;
  for (const line of readFileSync(path, 'utf-8').split('\n')) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('#')) continue;
    const eq = trimmed.indexOf('=');
    if (eq === -1) continue;
    const key = trimmed.slice(0, eq).trim();
    if (!(key in process.env)) process.env[key] = trimmed.slice(eq + 1).trim();
  }
}

await main();

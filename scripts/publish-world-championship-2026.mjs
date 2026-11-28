// Publishes "Gukesh vs Sindarov: World Chess Championship 2026, Every Game Move by Move" to the blog.
// Live article: re-run after each finished game (update lib/chess/wcc2026.ts first).
//
// The HTML below is generated from drafts/chess-notation.md, so the draft
// stays the source of truth for the prose. Entities are deliberately absent:
// the article HTML is injected with dangerouslySetInnerHTML, and a string
// containing "&mdash;" cannot match the DOM it produces, which serialises
// the character back raw. lib/blog-content.ts normalises this on read as
// well, but there is no reason to store the version that needs fixing.
//
// Renderer notes (same family as scripts/publish-fc-27-skill-moves.mjs):
// `###` section headings, `---` separators between sections, raw
// `<div data-widget>` lines (passed through unwrapped), GitHub-style pipe
// tables (the cheat sheet), backtick code spans (notation, kept verbatim —
// the curly-quote transform must NOT touch them), `[text](href)` links, and
// a trailing meta note about the quiz column that must not be published.
//
// Idempotent: upserts on slug, so re-running updates rather than duplicating.
//
// Usage:
//   node scripts/publish-chess-notation.mjs [--dry-run]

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

const TITLE = 'Gukesh vs Sindarov: World Chess Championship 2026, Every Game Move by Move';
const SLUG = 'world-championship-2026';
const CATEGORY = 'Gaming';
const READ_TIME = 8;
const EXCERPT =
  'Gukesh vs Sindarov in Geneva: every game of the 2026 title match on an interactive board, updated after each round.';

// Mirrors the QUIZ array in app/preview-chess-notation/page.tsx. The draft
// deliberately does not duplicate it, so keep the two in sync by hand.
const QUIZ = [
  {
    question: 'Who is the defending champion in the 2026 World Chess Championship, and who challenges him?',
    options: [
      'Magnus Carlsen defends against Gukesh Dommaraju',
      'Gukesh Dommaraju defends against Javokhir Sindarov',
      'Ding Liren defends against Javokhir Sindarov',
      'Javokhir Sindarov defends against Gukesh Dommaraju',
    ],
    correctIndex: 1,
    explanation: 'Gukesh won the title in Singapore in December 2024; Sindarov won the Candidates to earn this match in Geneva.',
  },
  {
    question: 'How many classical games are scheduled, and what score wins the match?',
    options: ['12 games, first to 6½', '14 games, first to 7½', '16 games, first to 8½', '14 games, most wins regardless of draws'],
    correctIndex: 1,
    explanation: 'Fourteen classical games; the first player to 7½ points is champion. A 7–7 tie goes to rapid tiebreaks on 12 December.',
  },
  {
    question: 'In Game 1, what happened on move 8, and why does it define the Berlin Defence?',
    options: [
      'Black castled and attacked the centre',
      'The queens were traded (Qxd8+), leaving the Berlin endgame: structure vs bishop pair',
      'White sacrificed a knight on f7',
      'Black won the e4-pawn permanently',
    ],
    correctIndex: 1,
    explanation: '8.Qxd8+ Kxd8 trades queens at once. The whole Berlin debate — White’s pawn structure against Black’s bishops — happens without queens.',
  },
  {
    question: 'What was unusual about Gukesh’s 5...Be7 in Game 3?',
    options: [
      'It loses a pawn by force',
      'It is the Rio de Janeiro Variation — a rare old Berlin line Korchnoi used against Karpov in 1981',
      'It had never been played before in any game',
      'It castles the king into check',
    ],
    correctIndex: 1,
    explanation: 'The Rio de Janeiro Variation is a prepared sideline of the Berlin. Gukesh built a 50-minute clock lead on its strength.',
  },
  {
    question: 'Why did Game 2 end after only 20 moves?',
    options: [
      'A flag fall on time',
      'A threefold repetition (Bg3/Be5 vs ...Nf6/...Nd7) in a level London System position',
      'Both players were ill',
      'Checkmate was unavoidable and White resigned',
    ],
    correctIndex: 1,
    explanation: 'Sindarov’s London preparation flattened the position; the same position repeated three times and the draw was agreed.',
  },
  {
    question: 'If the match is tied 7–7 after Game 14, how is the champion decided?',
    options: [
      'The champion keeps the title automatically',
      'A single classical rematch the next week',
      'Rapid tiebreaks on 12 December (four games at 15+10, then blitz and Armageddon if needed)',
      'The player with more wins with Black takes the title',
    ],
    correctIndex: 2,
    explanation: 'Tiebreak day is 12 December: rapid first, then blitz, then an Armageddon game if it is still level.',
  },
];

function inline(text) {
  // Raw inline tags (e.g. the styled Play-another-round button anchor) are
  // extracted before anything else so the & escape and the curly-quote
  // transform never touch their attributes.
  const tags = [];
  // Code spans are extracted next so bold/quote/link transforms never
  // touch notation like `!?` or `5...Nxd5??`.
  const codes = [];
  const out = text
    .replace(/<[A-Za-z/!][^<>]*>/g, (t) => {
      tags.push(t);
      return `~T${tags.length - 1}T~`;
    })
    .replace(/&/g, '&amp;')
    .replace(/`([^`]+?)`/g, (_, c) => {
      codes.push(c);
      return `~C${codes.length - 1}C~`;
    })
    .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
    .replace(/(?<!\*)\*([^*]+?)\*(?!\*)/g, '<em>$1</em>')
    .replace(/\[([^\]]+?)\]\(([^)]+?)\)/g, '<a href="$2">$1</a>')
    // Curly quotes and apostrophes as characters, never entities — see the
    // note at the top of this file.
    .replace(/"([^"]*)"/g, '“$1”')
    .replace(/'/g, '’');
  return out
    .replace(/~C([0-9]+)C~/g, (_, i) => `<code>${codes[Number(i)]}</code>`)
    .replace(/~T([0-9]+)T~/g, (_, i) => tags[Number(i)]);
}

function renderTable(lines) {
  const rows = lines.map((l) =>
    l
      .trim()
      .replace(/^\||\|$/g, '')
      .split('|')
      .map((c) => c.trim())
  );
  const isSep = (r) => r.length > 0 && r.every((c) => /^:?-+:?$/.test(c));
  const head = rows[0];
  const data = rows.slice(1).filter((r) => !isSep(r));
  const th = head.map((c) => `<th>${inline(c)}</th>`).join('');
  const trs = data
    .map((r) => `<tr>${r.map((c) => `<td>${inline(c)}</td>`).join('')}</tr>`)
    .join('\n');
  return `<table>\n<thead><tr>${th}</tr></thead>\n<tbody>\n${trs}\n</tbody>\n</table>`;
}

// Built from the draft at run time, so the markdown stays the single source of
// truth for the prose and re-running after an edit republishes the real thing.
function renderDraft() {
  const md = readFileSync(new URL('../drafts/world-championship-2026.md', import.meta.url), 'utf-8');
  // Drop the "# title / Category:" front matter up to the first separator.
  const body = md.replace(/^[\s\S]*?^---$/m, '');

  return body
    .trim()
    .split(/\n\s*\n/)
    .filter((block) => block.trim())
    .filter((block) => !/^-{3,}\s*$/.test(block.trim()))
    .filter((block) => !block.trim().startsWith('*Quiz '))
    .map((block) => {
      const b = block.trim();
      if (b.startsWith('<div data-widget=')) return b;
      if (/^#{2,3} /.test(b)) return `<h3>${inline(b.replace(/^#{2,3} /, '').trim())}</h3>`;
      const lines = b.split('\n').map((l) => l.trim());
      if (lines.length > 1 && lines.every((l) => l.startsWith('|'))) return renderTable(lines);
      return `<p>${inline(lines.join(' '))}</p>`;
    })
    .join('\n');
}

const CONTENT = renderDraft();

async function main() {
  const dryRun = process.argv[2] === '--dry-run';
  const widgets = [...CONTENT.matchAll(/data-widget="([^"]+)"/g)].map((m) => m[1]);
  const tables = (CONTENT.match(/<table>/g) ?? []).length;
  console.log(`  ${CONTENT.length} chars of HTML, ${QUIZ.length} quiz questions`);
  console.log(`  widgets: ${widgets.join(', ') || '(none)'}, tables: ${tables}`);

  if (!CONTENT) {
    console.error('Article HTML is empty.');
    process.exit(1);
  }
  const text = CONTENT.replace(/<[^>]*>/g, '');
  if (/&(?!amp;|lt;|gt;|nbsp;)[a-zA-Z]+;/.test(text)) {
    console.error('Refusing to publish: the HTML contains entities that will not survive serialisation.');
    process.exit(1);
  }
  const expected = ['wcc-2026', 'wcc-scoreboard', 'wcc-trend', 'wcc-status', 'wcc-schedule', 'wcc-stats'];
  const missing = expected.filter((w) => !widgets.includes(w));
  if (missing.length > 0) {
    console.error(`Refusing to publish: missing widgets: ${missing.join(', ')}`);
    process.exit(1);
  }
  if (tables < 1) {
    console.error('Refusing to publish: the About-the-match table is missing.');
    process.exit(1);
  }
  if (QUIZ.length !== 6) {
    console.error(`Refusing to publish: expected 6 quiz questions, have ${QUIZ.length}.`);
    process.exit(1);
  }
  if (!CONTENT.includes('Gukesh') || !CONTENT.includes('Sindarov')) {
    console.error('Refusing to publish: player names missing from article body.');
    process.exit(1);
  }

  if (dryRun) {
    console.log('Dry run — nothing written.');
    return;
  }

  const row = {
    title: TITLE,
    slug: SLUG,
    content: CONTENT,
    excerpt: EXCERPT,
    published: true,
    category: CATEGORY,
    read_time: READ_TIME,
    quiz: QUIZ,
  };

  const { data, error } = await supabase
    .from('blog_posts')
    .upsert(row, { onConflict: 'slug' })
    .select('title, slug, published, category, read_time')
    .single();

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
    const val = trimmed.slice(eq + 1).trim();
    if (!(key in process.env)) process.env[key] = val;
  }
}

await main();

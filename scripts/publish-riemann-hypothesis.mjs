// Publishes "The Riemann Hypothesis, Explained Like You're 10" to the blog.
//
// The HTML is generated from drafts/riemann-hypothesis-explained-like-youre-10.md,
// so the draft stays the source of truth. Entities are deliberately
// absent: the article HTML is injected with dangerouslySetInnerHTML, and
// a string containing "&mdash;" cannot match the DOM it produces.
// lib/blog-content.ts normalises this on read as well.
//
// Renderer: `###` headings, pipe tables, `> ` blockquotes, `- ` bullet
// lists, `[text](href)` links, **bold** and *italic*.
//
// Idempotent: upserts on slug, so re-running updates rather than duplicating.
//
// Usage:
//   node scripts/publish-situational-awareness-q3-letter.mjs [--dry-run]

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

const TITLE = "The Riemann Hypothesis, Explained Like You're 10";
const SLUG = 'the-riemann-hypothesis-explained-like-youre-10';
const CATEGORY = 'Curiosity';
const READ_TIME = 7;
const EXCERPT =
  "A $1,000,000 question about the simplest numbers: primes are the LEGO bricks of numbers, Riemann heard a secret song behind them, and nobody in 160 years has proved the notes all line up.";

function inline(text) {
  const tags = [];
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
    .replace(/"([^"]*)"/g, '“$1”')
    .replace(/'/g, '’');
  const restored = out
    .replace(/~C([0-9]+)C~/g, (_, i) => `<code>${codes[Number(i)]}</code>`)
    .replace(/~T([0-9]+)T~/g, (_, i) => tags[Number(i)]);
  // Repair: the curly-quote pass above rewrites the straight quotes
  // around href attributes it just created. Restore them, or every
  // link in the published article is malformed (href=“…”).
  return restored.replace(/href=“([^”]*)”/g, 'href="$1"');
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

function renderDraft() {
  const md = readFileSync(new URL('../drafts/riemann-hypothesis-explained-like-youre-10.md', import.meta.url), 'utf-8');

  return md
    .trim()
    .split(/\n\s*\n/)
    .filter((block) => block.trim())
    .filter((block) => !block.trim().startsWith('# '))
    .filter((block) => !/^Category:\s/.test(block.trim()))
    .filter((block) => !/^-{3,}\s*$/.test(block.trim()))
    .map((block) => {
      const b = block.trim();
      if (b.startsWith('<div data-widget=') || b.startsWith('<svg')) return b;
      if (b.startsWith('<details>')) {
        const summary = b.match(/<summary>(.*?)<\/summary>/)?.[1] ?? 'Details';
        const inner = b.replace(/<\/?details>/g, '').replace(/<summary>.*?<\/summary>/, '').trim();
        const paras = inner.split(/\n\s*\n/).filter(Boolean).map((para) => `<p>${inline(para.trim().replace(/\n/g, ' '))}</p>`).join('\n');
        const idAttr = b.match(/<details[^>]*\sid="([^"]+)"/)?.[1];
        return `<details${idAttr ? ` id="${idAttr}"` : ''}><summary>${summary}</summary>\n${paras}\n</details>`;
      }
      if (/^#{2,3} /.test(b)) return `<h2>${inline(b.replace(/^#{2,3} /, '').trim())}</h2>`;
      const lines = b.split('\n').map((l) => l.trim());
      if (lines.length > 1 && lines.every((l) => l.startsWith('|'))) return renderTable(lines);
      if (lines.every((l) => l.startsWith('>'))) {
        const text = lines.map((l) => l.replace(/^>\s?/, '')).join(' ');
        return `<blockquote><p>${inline(text)}</p></blockquote>`;
      }
      if (lines.every((l) => l.startsWith('- '))) {
        const items = lines.map((l) => `<li>${inline(l.slice(2))}</li>`).join('\n');
        return `<ul>\n${items}\n</ul>`;
      }
      return `<p>${inline(lines.join(' '))}</p>`;
    })
    .join('\n');
}

const CONTENT = renderDraft();

async function main() {
  const dryRun = process.argv[2] === '--dry-run';
  const tables = (CONTENT.match(/<table>/g) ?? []).length;
  const quotes = (CONTENT.match(/<blockquote>/g) ?? []).length;
  console.log(`  ${CONTENT.length} chars of HTML, tables: ${tables}, blockquotes: ${quotes}`);

  if (!CONTENT) {
    console.error('Article HTML is empty.');
    process.exit(1);
  }
  const text = CONTENT.replace(/<[^>]*>/g, '');
  if (/&(?!amp;|lt;|gt;|nbsp;)[a-zA-Z]+;/.test(text)) {
    console.error('Refusing to publish: the HTML contains entities that will not survive serialisation.');
    process.exit(1);
  }
  if (!CONTENT.includes('prime-sieve') || !CONTENT.includes('build-primes-music') || !CONTENT.includes('off-the-line')) {
    console.error('Refusing to publish: key content or widgets missing.');
    process.exit(1);
  }

  // Build-time internal-link check: every /blog/<slug> and /quiz/<id>
  // href in the generated HTML must resolve, or the publish refuses.
  const internalHrefs = [...CONTENT.matchAll(/href="(\/[^"]+)"/g)].map((m) => m[1].split('#')[0].split('?')[0]);
  const blogHrefs = internalHrefs.filter((h) => h.startsWith('/blog/'));
  if (blogHrefs.length > 0) {
    const { data: slugRows } = await supabase.from('blog_posts').select('slug').eq('published', true);
    const known = new Set((slugRows ?? []).map((r) => `/blog/${r.slug}`));
    known.add(`/blog/${SLUG}`);
    const broken = blogHrefs.filter((h) => !known.has(h));
    if (broken.length > 0) {
      console.error(`Refusing to publish: broken internal links: ${[...new Set(broken)].join(', ')}`);
      process.exit(1);
    }
  }
  const QUIZ_IDS = new Set(['primes', 'chess-openings', 'pocket-laws', 'game-theory', 'financial-statements', 'options-basics']);
  const brokenQuiz = internalHrefs.filter((h) => h.startsWith('/quiz/') && !QUIZ_IDS.has(h.replace('/quiz/', '')));
  if (brokenQuiz.length > 0) {
    console.error(`Refusing to publish: broken quiz links: ${brokenQuiz.join(', ')}`);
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
    quiz: [],
    tags: ['primes', 'mathematics', 'riemann'],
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

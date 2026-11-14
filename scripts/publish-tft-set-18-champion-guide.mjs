// One-off: publishes "TFT Set 18 Champion Guide" (drafted in
// drafts/tft-set-18-every-champion-by-role.md, reviewed at /preview-tft)
// into the Supabase blog_posts table.
//
// Usage:
//   node scripts/publish-tft-set-18-champion-guide.mjs

import { createClient } from '@supabase/supabase-js';
import { readFileSync, existsSync } from 'fs';
import { join, dirname } from 'path';
import { fileURLToPath } from 'url';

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

const TITLE = 'TFT Set 18 Champion Guide: Tanks, Fighters, Casters & Carries';
const SLUG = 'tft-set-18-champion-guide';
const CATEGORY = 'Gaming';
const EXCERPT =
  'All 73 Set 18 units grouped by the job they actually do — tanks, fighters, physical carries and magic carries — with live Patch 18.6 items, abilities and stats for every champion.';
const READ_TIME = 16;
const TAGS = ['tft', 'set-18', 'gaming', 'guide'];

function escapeHtml(s) {
  return s
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function inline(s) {
  let out = escapeHtml(s);
  out = out.replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>');
  out = out.replace(/\*(.+?)\*/g, '<em>$1</em>');
  out = out.replace(/`(.+?)`/g, '<code>$1</code>');
  out = out.replace(
    /\[([^\]]+)\]\((\/[^)]+)\)/g,
    '<a href="$2">$1</a>'
  );
  return out;
}

function renderTable(rows) {
  const cells = (l) =>
    l
      .trim()
      .replace(/^\||\|$/g, '')
      .split('|')
      .map((c) => c.trim());
  const head = cells(rows[0]);
  let html =
    '<div style="overflow-x:auto"><table><thead><tr>' +
    head.map((c) => `<th>${inline(c)}</th>`).join('') +
    '</tr></thead><tbody>';
  for (const row of rows.slice(2)) {
    if (!row.trim().startsWith('|')) break;
    html +=
      '<tr>' + cells(row).map((c) => `<td>${inline(c)}</td>`).join('') + '</tr>';
  }
  return html + '</tbody></table></div>';
}

function markdownToHtml(md) {
  const lines = md.split('\n');
  const out = [];
  const para = [];
  const flush = () => {
    if (para.length > 0) {
      out.push('<p>' + para.map(inline).join(' ') + '</p>');
      para.length = 0;
    }
  };
  let skipTitle = true;
  let i = 0;
  while (i < lines.length) {
    const line = lines[i];
    if (skipTitle && line.startsWith('# ')) {
      skipTitle = false;
      i += 1;
      continue;
    }
    skipTitle = false;
    if (line.trim().startsWith('|')) {
      flush();
      const rows = [line];
      i += 1;
      while (i < lines.length && lines[i].trim().startsWith('|')) {
        rows.push(lines[i]);
        i += 1;
      }
      out.push(renderTable(rows));
      continue;
    }
    if (line.startsWith('### ')) {
      flush();
      // Champion cards render as h4 so the article TOC stays at the
      // section level (colorizeArticleSections only splits h1-h3).
      out.push(`<h4>${inline(line.slice(4))}</h4>`);
    } else if (line.startsWith('## ')) {
      flush();
      out.push(`<h2>${inline(line.slice(3))}</h2>`);
    } else if (line.trim() === '---') {
      flush();
      out.push('<hr>');
    } else if (line.trim() === '') {
      flush();
    } else {
      para.push(line.trim());
    }
    i += 1;
  }
  flush();
  return out.join('\n');
}

async function main() {
  const root = join(dirname(fileURLToPath(import.meta.url)), '..');
  const md = readFileSync(
    join(root, 'drafts/tft-set-18-every-champion-by-role.md'),
    'utf-8'
  );
  const row = {
    title: TITLE,
    slug: SLUG,
    content: markdownToHtml(md),
    excerpt: EXCERPT,
    published: true,
    category: CATEGORY,
    read_time: READ_TIME,
    tags: TAGS,
  };

  const { data, error } = await supabase
    .from('blog_posts')
    .upsert(row, { onConflict: 'slug' })
    .select('title, slug, published')
    .single();

  if (error) {
    console.error('Publish failed:', error.message);
    process.exit(1);
  }

  console.log(`Published: ${data.title} -> /blog/${data.slug}`);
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
    const value = trimmed.slice(eq + 1).trim().replace(/^['"]|['"]$/g, '');
    if (!(key in process.env)) process.env[key] = value;
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});

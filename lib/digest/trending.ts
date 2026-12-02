// "Trending across the open web" for the weekly digest. Only sources
// with a legitimate public feed are used — Google Trends (RSS),
// Hacker News (official Firebase API) and GDELT (free news index).
// Closed platforms (Facebook, Instagram, TikTok) publish no trending
// data; X requires a paid API tier. Every fetcher fails soft: a source
// that is down or rate-limited simply drops out of the strip.

export interface TrendingItem {
  title: string;
  meta: string;
  url: string;
}

export interface TrendingSection {
  source: string;
  note: string;
  items: TrendingItem[];
}

function unescapeXml(s: string): string {
  return s
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;|&apos;/g, "'");
}

export function parseGoogleTrendsRss(xml: string, limit: number): TrendingItem[] {
  const items: TrendingItem[] = [];
  for (const m of xml.matchAll(/<item>([\s\S]*?)<\/item>/g)) {
    const block = m[1];
    const title = block.match(/<title>([\s\S]*?)<\/title>/)?.[1]?.trim();
    if (!title) continue;
    const traffic = block.match(/<ht:approx_traffic>([\s\S]*?)<\/ht:approx_traffic>/)?.[1]?.trim();
    const link = block.match(/<link>([\s\S]*?)<\/link>/)?.[1]?.trim() ?? 'https://trends.google.com/trending?geo=US';
    items.push({ title: unescapeXml(title), meta: traffic ? `${traffic} searches` : 'trending', url: link });
    if (items.length >= limit) break;
  }
  return items;
}

export function parseHnItem(raw: unknown): TrendingItem | null {
  if (!raw || typeof raw !== 'object') return null;
  const it = raw as { title?: unknown; score?: unknown; url?: unknown; deleted?: unknown; dead?: unknown; type?: unknown };
  if (it.deleted || it.dead || typeof it.title !== 'string') return null;
  if (typeof it.url !== 'string') return null; // link posts only, no Ask HN
  const score = typeof it.score === 'number' ? it.score : 0;
  return { title: it.title, meta: `${score} pts`, url: it.url };
}

export function parseGdeltArticles(text: string, limit: number): TrendingItem[] {
  try {
    const body = JSON.parse(text) as { articles?: { title?: unknown; url?: unknown; domain?: unknown }[] };
    if (!Array.isArray(body.articles)) return [];
    const out: TrendingItem[] = [];
    for (const a of body.articles) {
      if (typeof a.title !== 'string' || typeof a.url !== 'string') continue;
      out.push({ title: a.title, meta: typeof a.domain === 'string' ? a.domain : 'news', url: a.url });
      if (out.length >= limit) break;
    }
    return out;
  } catch {
    return [];
  }
}

async function fetchGoogleTrends(): Promise<TrendingItem[]> {
  const res = await fetch('https://trends.google.com/trending/rss?geo=US', { next: { revalidate: 1800 } });
  if (!res.ok) return [];
  return parseGoogleTrendsRss(await res.text(), 6);
}

async function fetchHackerNews(): Promise<TrendingItem[]> {
  const idsRes = await fetch('https://hacker-news.firebaseio.com/v0/topstories.json', { next: { revalidate: 900 } });
  if (!idsRes.ok) return [];
  const ids = (await idsRes.json()) as number[];
  const items = await Promise.all(
    ids.slice(0, 14).map(async (id) => {
      try {
        const r = await fetch(`https://hacker-news.firebaseio.com/v0/item/${id}.json`, { next: { revalidate: 900 } });
        return r.ok ? parseHnItem(await r.json()) : null;
      } catch {
        return null;
      }
    })
  );
  return items.filter((x): x is TrendingItem => x !== null).slice(0, 6);
}

async function fetchGdelt(): Promise<TrendingItem[]> {
  const q = encodeURIComponent('"artificial intelligence" OR "stock market"');
  const res = await fetch(
    `https://api.gdeltproject.org/api/v2/doc/doc?query=${q}&mode=ArtList&maxrecords=6&format=json&timespan=1d&sort=DateDesc`,
    { next: { revalidate: 1800 } }
  );
  if (!res.ok) return [];
  return parseGdeltArticles(await res.text(), 6);
}

/** All sections that responded, in display order. Empty when fully offline. */
export async function fetchTrending(): Promise<TrendingSection[]> {
  const [google, hn, gdelt] = await Promise.allSettled([fetchGoogleTrends(), fetchHackerNews(), fetchGdelt()]);
  const sections: TrendingSection[] = [
    { source: 'Google Trends', note: 'top US searches', items: google.status === 'fulfilled' ? google.value : [] },
    { source: 'Hacker News', note: 'front page, by points', items: hn.status === 'fulfilled' ? hn.value : [] },
    { source: 'News · GDELT', note: 'AI & markets, last 24h', items: gdelt.status === 'fulfilled' ? gdelt.value : [] },
  ];
  return sections.filter((s) => s.items.length > 0);
}

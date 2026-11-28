// Per-share OG cache busting: X caches a card (page meta + og:image) per
// URL for days, so a re-shared article keeps showing the first image it
// ever fetched — even after the title, score or card design changes.
// Every share therefore mints a fresh `v` token: the share button puts it
// on the page URL, generateMetadata passes it through to the og:image
// URL, and both layers look new to X. Canonical URLs stay clean.
// Same convention as lib/stocks shareCacheBuster and the earnings cards.

const TOKEN_RE = /^[0-9a-z]{1,16}$/;

/** Fresh per-share token (base36 timestamp, e.g. "m3k9x2"). */
export function mintShareToken(now: number = Date.now()): string {
  return Math.max(0, Math.floor(now)).toString(36);
}

/** Validate a token arriving on an untrusted query string. */
export function parseShareToken(v: unknown): string | null {
  return typeof v === 'string' && TOKEN_RE.test(v) ? v : null;
}

/** Set `?v=<token>` on a URL, keeping other params and any #fragment.
 *  No-op without a valid token, so plain links stay canonical. */
export function appendShareToken(url: string, token: string | null): string {
  const valid = parseShareToken(token);
  if (!valid) return url;
  const hash = url.indexOf('#');
  const base = hash === -1 ? url : url.slice(0, hash);
  const fragment = hash === -1 ? '' : url.slice(hash);
  const q = base.indexOf('?');
  if (q === -1) return `${base}?v=${valid}${fragment}`;
  const params = new URLSearchParams(base.slice(q + 1));
  params.set('v', valid);
  return `${base.slice(0, q)}?${params.toString()}${fragment}`;
}

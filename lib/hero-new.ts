// Hero "New:" link destinations. Self-contained (no imports) so node --test
// can resolve it — see lib/homepage.ts for why.

// Posts with a dedicated interactive experience: the hero "New:" line links
// to the interactive version instead of the article.
export const INTERACTIVE_VERSIONS: Record<string, string> = {
  'tft-set-18-champion-guide': '/tft/set-18',
};

// Hero "New:" destination: the interactive version when one exists,
// otherwise the article page.
export function heroNewHref(slug: string): string {
  return INTERACTIVE_VERSIONS[slug] ?? `/blog/${slug}`;
}

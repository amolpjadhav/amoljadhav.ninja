import { NextResponse, type NextRequest } from 'next/server';

// 301 the old article URLs to their replacements. next.config `redirects`
// only emits 307/308; the spec requires a 301, so the Proxy sets the
// status explicitly. Query strings pass through untouched; browsers keep
// the #fragment across the redirect, and /games bounces legacy anchors
// (#sudoku, #game-2048, …) to their play route client-side.
//
// /preview-* routes are local draft previews: they exist in the build but
// must never be indexed, so every response from them carries noindex.
export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

  if (pathname.startsWith('/preview-')) {
    const res = NextResponse.next();
    res.headers.set('X-Robots-Tag', 'noindex, nofollow');
    return res;
  }

  const url = request.nextUrl.clone();
  if (pathname === '/blog/tft-set-18-comps-all-27-teams-for-enchanted-wilds') {
    url.pathname = '/blog/tft-set-18-comps-all-45-teams-for-enchanted-wilds';
    return NextResponse.redirect(url, 301);
  }

  url.pathname = '/games';
  return NextResponse.redirect(url, 301);
}

export const config = {
  matcher: ['/blog/classic-games-revisited', '/blog/tft-set-18-comps-all-27-teams-for-enchanted-wilds', '/(preview-.*)'],
};

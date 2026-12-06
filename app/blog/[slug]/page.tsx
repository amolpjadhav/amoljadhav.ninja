import { Suspense } from 'react';
import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import Link from 'next/link';
import { QUIZ_BY_ARTICLE_SLUG } from '@/lib/quiz/categories';
import Header from '@/components/layout/Header';
import { supabase } from '@/lib/supabase';
import { formatDate } from '@/lib/utils';
import { colorizeArticleSections } from '@/lib/blog-content';
import { categoryColor } from '@/lib/categoryColors';
import {
  displayCompanyName,
  formatLastTrade,
  formatPct,
  formatPrice,
  getStockCardData,
  normalizeTicker,
  quoteDayParam,
} from '@/lib/stocks';
import { getCoinCard, normalizeCoinId } from '@/lib/crypto';
import {
  beatVerdict,
  etToday,
  fetchEarningsWeek,
  fetchQuarterDetails,
  formatEps,
  formatMoneyShort,
  pickEarningsTarget,
  reportDateLabel,
} from '@/lib/earnings';
import ShareButtons from '@/components/blog/ShareButtons';
import MarketHeadlines from '@/components/stocks/MarketHeadlines';
import LikeButton from '@/components/blog/LikeButton';
import ViewCounter from '@/components/blog/ViewCounter';
import QuizModal from '@/components/blog/QuizModal';
import ArticleContent from '@/components/blog/ArticleContent';
import TableOfContents from '@/components/blog/TableOfContents';
import SubscribeForm from '@/components/blog/SubscribeForm';
import AuthorBox from '@/components/blog/AuthorBox';
import RiemannHero from '@/components/blog/widgets/RiemannHero';
import { parseShareToken } from '@/lib/share';
import { buildLiveShareParams, parseLiveShareParams } from '@/lib/chess/live-share';

export const revalidate = 60;

async function getBlogPost(slug: string) {
  const { data, error } = await supabase
    .from('blog_posts')
    .select('*')
    .eq('slug', slug)
    .eq('published', true)
    .single();

  if (error || !data) {
    return null;
  }

  return data;
}

// www directly: the apex 308-redirects here, and strict crawlers (and their
// image fetches) can't be trusted to follow it for og:image.
const SITE_URL = 'https://www.amoljadhav.ai';
const WCC_SLUG = 'world-championship-2026';
const STOCK_LOOKUP_SLUG = 'look-up-stock-and-company-details';
const PODCAST_SLUG = 'trending-podcasts';

export async function generateMetadata({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ ticker?: string; coin?: string; v?: string; game?: string; live?: string; fen?: string; cp?: string; mate?: string; mv?: string; lm?: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const post = await getBlogPost(slug);

  if (!post) {
    return {};
  }

  // Per-share token (?v=..., minted by ShareButtons): X caches the card
  // per page URL, so it passes through to the og:image URL below and
  // every share fetches a fresh image. Canonical stays clean; without a
  // token the file-convention image URL is used unchanged.
  const shareV = parseShareToken((await searchParams)?.v);
  const fallbackImages = shareV
    ? [{ url: `${SITE_URL}/blog/${slug}/opengraph-image?v=${shareV}`, width: 1200, height: 630, alt: post.title }]
    : undefined;

  const fallback: Metadata = {
    title: `${post.title} | Amol Jadhav`,
    description: post.excerpt,
    alternates: { canonical: `${SITE_URL}/blog/${slug}` },
    openGraph: {
      title: post.title,
      description: post.excerpt,
      type: 'article',
      ...(fallbackImages ? { images: fallbackImages } : {}),
    },
    twitter: {
      card: 'summary_large_image',
      title: post.title,
      description: post.excerpt,
      ...(fallbackImages ? { images: fallbackImages.map((i) => i.url) } : {}),
    },
  };

  // This post was retitled for readability ("The Locks That Protect the
  // Internet…"); keep the original title as the social title, which is
  // how it first spread and how existing shares read.
  if (slug === 'post-quantum-era-explained' && fallback.openGraph && fallback.twitter) {
    const OG_TITLE = "The Post-Quantum Era: What It Would Really Take to Break Today's Encryption";
    fallback.openGraph = { ...fallback.openGraph, title: OG_TITLE };
    fallback.twitter = { ...fallback.twitter, title: OG_TITLE };
  }

  // The championship tracker gets its live score card (see
  // app/api/og/wcc). X caches card images per URL, so the image URL carries
  // the games-played count: each new game mints a fresh card URL instead of
  // serving the previous round's score.
  if (slug === WCC_SLUG) {
    const { WCC_GAMES, gameByNumber } = await import('@/lib/chess/wcc2026');
    const playedCount = WCC_GAMES.filter((g) => g.result !== null).length;
    // Live-position shares (?live=5&fen=…&cp=…, minted by the live
    // widget's Share button) preview the frozen position: board and
    // Stockfish eval as they stood when shared (see /api/og/wcc-live).
    const liveSp = await searchParams;
    if (liveSp?.live) {
      const snap = parseLiveShareParams((k) => liveSp[k as keyof typeof liveSp] ?? null);
      if (snap) {
        const g = gameByNumber(snap.gameNo);
        const whiteShort = g?.white ?? 'Sindarov';
        const blackShort = g?.black ?? 'Gukesh';
        const whiteFull = whiteShort === 'Gukesh' ? 'Gukesh Dommaraju' : 'Javokhir Sindarov';
        const blackFull = blackShort === 'Gukesh' ? 'Gukesh Dommaraju' : 'Javokhir Sindarov';
        const evalText = snap.mate !== null ? (snap.mate > 0 ? `#${snap.mate}` : `-#${-snap.mate}`) : `${(snap.cp ?? 0) >= 0 ? '+' : ''}${((snap.cp ?? 0) / 100).toFixed(2)}`;
        const moveNo = Math.max(1, Math.ceil(snap.halfMoves / 2));
        const liveTitle = `Live · Game ${snap.gameNo}: ${whiteFull} vs ${blackFull} — move ${moveNo}, eval ${evalText} | World Chess Championship 2026`;
        const liveDescription = `Game ${snap.gameNo} in Geneva, shared mid-game at move ${moveNo}${snap.lastMove ? ` (last move ${snap.lastMove})` : ''}. Stockfish eval ${evalText}. Follow every move live on the interactive board.`;
        const cardParams = buildLiveShareParams(snap);
        cardParams.set('w', whiteFull);
        cardParams.set('b', blackFull);
        if (shareV) cardParams.set('v', shareV);
        const liveImages = [{ url: `${SITE_URL}/api/og/wcc-live?${cardParams.toString()}`, width: 1200, height: 630, alt: liveTitle }];
        return {
          ...fallback,
          title: `${liveTitle} | Amol Jadhav`,
          description: liveDescription,
          openGraph: { title: liveTitle, description: liveDescription, type: 'article', images: liveImages },
          twitter: { card: 'summary_large_image', title: liveTitle, description: liveDescription, images: liveImages.map((i) => i.url) },
        };
      }
    }
    // Per-game shares (?game=3, minted by each board's Share on X button)
    // preview that game's own card: result, opening and final position.
    const gameParam = Number.parseInt((await searchParams)?.game ?? '', 10);
    const sharedGame = Number.isInteger(gameParam) ? gameByNumber(gameParam) : null;
    if (sharedGame?.result) {
      const whiteFull = sharedGame.white === 'Gukesh' ? 'Gukesh Dommaraju' : 'Javokhir Sindarov';
      const blackFull = sharedGame.black === 'Gukesh' ? 'Gukesh Dommaraju' : 'Javokhir Sindarov';
      const gameTitle = `Game ${sharedGame.n}: ${whiteFull} vs ${blackFull} (${sharedGame.result}) | World Chess Championship 2026`;
      const gameDescription = `${sharedGame.opening} - ${Math.ceil(sharedGame.moves.length / 2)} moves, ${sharedGame.date} in Geneva. Replay every move on the interactive board.`;
      const gameImages = [{ url: `${SITE_URL}/api/og/wcc?game=${sharedGame.n}${shareV ? `&v=${shareV}` : ''}`, width: 1200, height: 630, alt: gameTitle }];
      return {
        ...fallback,
        title: `${gameTitle} | Amol Jadhav`,
        description: gameDescription,
        openGraph: { title: gameTitle, description: gameDescription, type: 'article', images: gameImages },
        twitter: { card: 'summary_large_image', title: gameTitle, description: gameDescription, images: gameImages.map((i) => i.url) },
      };
    }
    const wccImages = [{ url: `${SITE_URL}/blog/${slug}/opengraph-image?after=${playedCount}${shareV ? `&v=${shareV}` : ''}`, width: 1200, height: 630, alt: post.title }];
    return {
      ...fallback,
      openGraph: { title: post.title, description: post.excerpt, type: 'article', images: wccImages },
      twitter: { card: 'summary_large_image', title: post.title, description: post.excerpt, images: wccImages.map((i) => i.url) },
    };
  }

  // Shared lookups (?ticker=NVDA) get a company-profile preview: a timeless
  // title (never a price — social caches hold cards for days) and the card
  // image, which carries the quote date (?d=...) so each session gets a
  // fresh card instead of last week's price. The share button mints a
  // per-share token (?v=...) that passes through to the image, busting X's
  // per-URL card cache on both layers at once; the canonical stays clean.
  // Tags come from the lean card loader (quote only): full getStockData
  // takes 20s+ cold and crawlers give up before reading og:image.
  if (slug !== STOCK_LOOKUP_SLUG) return fallback;
  const query = await searchParams;
  const ticker = normalizeTicker(query?.ticker ?? '');
  const coin = normalizeCoinId(query?.coin ?? '');
  if (!ticker && !coin) return fallback;
  const rawV = query?.v ?? '';
  const v = /^[0-9a-z]{1,16}$/.test(rawV) ? rawV : null;

  // Shared coin lookups (?coin=bitcoin) get the crypto card: same timeless
  // title rule, dated image (?d= today — crypto has no sessions), and the
  // same per-share token passthrough. Ticker wins when both are present.
  if (coin && !ticker) {
    try {
      const card = await getCoinCard(coin);
      if (!card) return fallback;
      const coinTitle = `${card.name} (${card.symbol}): Price, Tokenomics & Market Data`;
      const coinDescription = `${card.name} (${card.symbol}) — live price, supply, tokenomics, and trend on one page.`;
      const today = new Date().toISOString().slice(0, 10);
      const coinImages = [
        {
          url: `${SITE_URL}/api/og/crypto?coin=${coin}&d=${today}${v ? `&v=${v}` : ''}`,
          width: 1200,
          height: 630,
          alt: `${card.name} (${card.symbol}) coin profile`,
        },
      ];
      return {
        title: `${coinTitle} | Amol Jadhav`,
        description: coinDescription,
        alternates: { canonical: `${SITE_URL}/blog/${slug}?coin=${coin}` },
        openGraph: { title: coinTitle, description: coinDescription, type: 'article', images: coinImages },
        twitter: { card: 'summary_large_image', title: coinTitle, description: coinDescription, images: coinImages.map((i) => i.url) },
      };
    } catch {
      return fallback;
    }
  }

  try {
    const data = await getStockCardData(ticker);
    if (!data) return fallback;
    const name = displayCompanyName(data.companyName);
    const title = `${name} (${ticker}): Business, Financials & Filings`;
    const description = `${name} (${ticker}) — what the company does, financials, and SEC filings on one page.`;
    const day = data.quote ? quoteDayParam(data.quote.lastTrade) : null;
    const images = [
      {
        url: `${SITE_URL}/api/og/stock?ticker=${ticker}${day ? `&d=${day}` : ''}${v ? `&v=${v}` : ''}`,
        width: 1200,
        height: 630,
        alt: `${name} (${ticker}) company profile`,
      },
    ];
    return {
      title: `${title} | Amol Jadhav`,
      description,
      alternates: { canonical: `${SITE_URL}/blog/${slug}?ticker=${ticker}` },
      openGraph: { title, description, type: 'article', images },
      twitter: { card: 'summary_large_image', title, description, images: images.map((i) => i.url) },
    };
  } catch {
    return fallback;
  }
}

// One earnings line for a ticker page: the next scheduled report (or a
// just-reported result) with estimates and beat history, all server-side so
// crawlers and no-JS readers see it in the HTML. Absolute dates only —
// never "tonight". Null when the calendar is unreachable or empty.
async function getEarningsSnippet(symbol: string): Promise<string | null> {
  const week = await fetchEarningsWeek().catch(() => null);
  if (!week || week.events.length === 0) return null;
  const { target } = pickEarningsTarget(week.events, symbol, etToday());
  if (!target) return null;
  const details = await fetchQuarterDetails(symbol).catch(() => []);
  const scored = details.filter((d) => d.beat !== null);
  const beats =
    scored.length > 0 ? ` · Beat ${scored.filter((d) => d.beat).length} of last ${scored.length}` : '';
  if (target.epsActual !== null) {
    const verdict = beatVerdict(target.epsActual, target.epsEstimate);
    const verb = verdict === 'BEAT' ? 'Beat' : verdict === 'MISS' ? 'Miss' : verdict === 'INLINE' ? 'Inline' : 'Reported';
    const a = formatEps(target.epsActual);
    const est = formatEps(target.epsEstimate);
    const line = a && est && verdict !== 'REPORTED' ? `EPS ${a} vs ${est} est` : a ? `EPS ${a} reported` : 'Results announced';
    return `Latest results ${reportDateLabel(target.date, target.hour)}: ${verb} · ${line}${beats}.`;
  }
  const eps = formatEps(target.epsEstimate);
  const rev = formatMoneyShort(target.revenueEstimate);
  const estLine = eps || rev ? ` · ${[eps ? `EPS est ${eps}` : null, rev ? `Revenue est ${rev}` : null].filter(Boolean).join(' · ')}` : '';
  return `Next earnings ${reportDateLabel(target.date, target.hour)}${estLine}${beats}.`;
}

// The lookup article's body is only the interactive widget placeholder —
// the tool itself mounts in the browser — so crawlers and no-JS readers
// saw an empty article. This server block gives them the quoted company
// plus its earnings line when a ?ticker= / ?coin= link is shared; the
// markets grid itself lives in the widget between search and movers
// (client-fetched, skeletoned like movers always were). Prose is serif at
// reading width; monospace is reserved for tickers and numbers, matching
// the rest of the page.
async function LookupSeo({ ticker, coin }: { ticker: string; coin: string }) {
  const [card, coinCard, earn] = await Promise.all([
    ticker ? getStockCardData(ticker).catch(() => null) : Promise.resolve(null),
    !ticker && coin ? getCoinCard(coin).catch(() => null) : Promise.resolve(null),
    ticker ? getEarningsSnippet(ticker).catch(() => null) : Promise.resolve(null),
  ]);

  const cardName = card ? displayCompanyName(card.companyName) : null;

  return (
    <section aria-label="Market snapshot" className="space-y-6 font-sans text-[15px] leading-relaxed text-white/75">
      {card && cardName && (
        <div className="space-y-1 max-w-[70ch]">
          <h2 className="text-lg font-bold text-white/90">
            {cardName} (<span>{card.ticker}</span>)
          </h2>
          <p>
            {card.quote && card.quote.price !== null ? (
              <>
                Last <span className="tabular-nums">{formatPrice(card.quote.price)}</span>
                {card.quote.changePct !== null && (
                  <> (<span className="tabular-nums">{formatPct(card.quote.changePct)}</span>)</>
                )}{' '}
                · {formatLastTrade(card.quote.lastTrade, card.quote.marketStatus)}
              </>
            ) : (
              <>Quote unavailable right now — the live tool below retries automatically.</>
            )}{' '}
            Use the lookup below for {cardName}&rsquo;s business breakdown, financials, and filings.
          </p>
          {earn && <p className="font-sans text-white/60">{earn}</p>}
        </div>
      )}

      {coinCard && (
        <div className="space-y-1">
          <h2 className="text-lg font-bold text-white/90">
            {coinCard.name} (<span>{coinCard.symbol}</span>)
          </h2>
          <p>
            {coinCard.price !== null ? (
              <>
                Last <span className="tabular-nums">{formatPrice(coinCard.price)}</span>
                {coinCard.changePct24h !== null && (
                  <> (<span className="tabular-nums">{formatPct(coinCard.changePct24h, 1)}</span> / 24h)</>
                )}
              </>
            ) : (
              <>Price unavailable right now — the live tool below retries automatically.</>
            )}{' '}
            Use the lookup below for supply, tokenomics, and trend.
          </p>
        </div>
      )}

    </section>
  );
}

export default async function BlogPostPage({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ ticker?: string; coin?: string }>;
}) {
  const { slug } = await params;
  const [post, query] = await Promise.all([getBlogPost(slug), searchParams.catch(() => null)]);

  if (!post) {
    notFound();
  }

  const isWcc = slug === WCC_SLUG;
  const wccLib = isWcc ? await import('@/lib/chess/wcc2026') : null;
  const wccAccents = wccLib?.WCC_SECTION_ACCENTS ?? null;
  const WCC_PLAYED_COUNT = wccLib ? wccLib.WCC_GAMES.filter((g) => g.result !== null).length : 0;
  const { html: contentHtml, headings } = wccAccents
    ? colorizeArticleSections(post.content, wccAccents, { bareLead: true })
    : colorizeArticleSections(post.content);
  const isLookup = slug === STOCK_LOOKUP_SLUG;
  const isPodcast = slug === PODCAST_SLUG;
  const lookupTicker = isLookup ? normalizeTicker(query?.ticker ?? '') : '';
  const lookupCoin = isLookup && !lookupTicker ? normalizeCoinId(query?.coin ?? '') : '';
  // Ticker pages read as an app, not an article: the category tag, tag row
  // and share/like row stay on the lookup home page only. The SEO snapshot
  // below goes visually-hidden (crawlers still read it).
  const isTickerPage = isLookup && (lookupTicker !== '' || lookupCoin !== '');

  return (
    <>
      <Header />

      {/* Edge-to-edge on a phone. The page gutter and the card's own padding
          used to stack up to 40px a side, which is a fifth of a 390px screen
          spent on nothing. Below sm the gutter, the side borders and the
          rounded corners all go, leaving a single 16px reading margin. */}
      <main className="min-h-screen pt-24 pb-16 px-0 sm:px-4">
        <article
          className={`container mx-auto max-w-3xl lg:w-[80vw] lg:max-w-5xl border-y sm:border sm:rounded-lg p-4 sm:p-6 md:p-10 ${
            // Podcast tool page sits on pure black like Apple's apps; every
            // other article — lookup included — keeps the gray panel so the
            // page still reads as part of the site.
            isPodcast ? 'bg-black border-transparent' : 'bg-[#1c1d20] border-white/10'
          }`}
        >
          <div className={`${isTickerPage ? '' : 'mb-10'} animate-fadeIn`}>
            {post.category && !isPodcast && !isTickerPage && !isLookup && (
              <span
                className="inline-block text-xs font-bold uppercase tracking-wide px-2.5 py-1 rounded mb-3"
                style={{
                  color: isWcc ? '#e5c07b' : categoryColor(post.category),
                  background: `${isWcc ? '#e5c07b' : categoryColor(post.category)}22`,
                }}
              >
                {post.category}
              </span>
            )}

            {post.tags.length > 0 && !isTickerPage && !isLookup && (
              <div className="flex flex-wrap gap-2 mb-4">
                {post.tags.map((tag: string) => (
                  <span
                    key={tag}
                    className="text-xs text-white/50 border border-white/15 px-2.5 py-1 rounded-full"
                  >
                    #{tag}
                  </span>
                ))}
              </div>
            )}

            {isLookup || isPodcast ? (
              // No masthead on tool pages — the widget renders its own Apple
              // header. The title survives for screen readers only.
              <h1 className="sr-only">{post.title}</h1>
            ) : (
              <h1 className="font-serif text-2xl md:text-3xl font-bold text-white/95 leading-tight mb-4">
                {post.title}
              </h1>
            )}

            {!isLookup && !isPodcast && (
              <div className="flex gap-3 items-center text-white/45 text-sm">
                {isWcc ? (
                  <>
                    <span>Updated after Game {WCC_PLAYED_COUNT}</span>
                    <span aria-hidden>·</span>
                    <span>{new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}</span>
                    {post.read_time && (
                      <>
                        <span aria-hidden>·</span>
                        <span>{post.read_time} min read</span>
                      </>
                    )}
                  </>
                ) : (
                  <>
                    <span>{formatDate(post.created_at)}</span>
                    {post.read_time && (
                      <>
                        <span aria-hidden>·</span>
                        <span>{post.read_time} min read</span>
                      </>
                    )}
                  </>
                )}
              </div>
            )}

            {!isPodcast && !isTickerPage && !isLookup && (
              <div className="flex items-center gap-3 mt-5">
                <ShareButtons
                  title={post.title}
                  slug={post.slug}
                  hashtags={post.slug === 'post-quantum-era-explained' ? ['QuantumComputing', 'Cryptography', 'Bitcoin'] : undefined}
                />
                <LikeButton slug={post.slug} initialLikes={post.likes} />
                <ViewCounter slug={post.slug} initialViews={post.views ?? 0} />
              </div>
            )}
          </div>

          {post.slug === 'the-riemann-hypothesis-explained-like-youre-10' && <RiemannHero />}

          {!isTickerPage && !isWcc && <TableOfContents headings={headings} accent={categoryColor(post.category)} />}

          {isLookup && (
            <div className={isTickerPage ? 'sr-only' : 'mb-8'}>
              <LookupSeo ticker={lookupTicker} coin={lookupCoin} />
            </div>
          )}

          <ArticleContent html={contentHtml} category={post.category} />

          {isPodcast && (
            <div className="mt-10 flex items-center gap-3 border-t border-white/10 pt-6">
              <ShareButtons title={post.title} slug={post.slug} />
              <LikeButton slug={post.slug} initialLikes={post.likes} />
              <ViewCounter slug={post.slug} initialViews={post.views ?? 0} />
            </div>
          )}

          {isLookup && (
            <Suspense fallback={null}>
              <MarketHeadlines ticker={isTickerPage ? lookupTicker || undefined : undefined} />
            </Suspense>
          )}

          {post.quiz && post.quiz.length > 0 && (
            <QuizModal questions={post.quiz} accent={categoryColor(post.category)} title={post.title} slug={post.slug} />
          )}

          {QUIZ_BY_ARTICLE_SLUG[post.slug] && (
            <Link
              href={`/quiz/${QUIZ_BY_ARTICLE_SLUG[post.slug]}`}
              className="group mt-6 flex items-center gap-3 rounded-xl border border-white/10 bg-white/[0.03] px-5 py-4 no-underline transition-colors hover:border-[#0aee3c]/60"
            >
              <span aria-hidden className="text-xl">
                🧠
              </span>
              <span className="min-w-0">
                <span className="block font-sans font-bold text-white/90">Quiz yourself</span>
                <span className="block font-sans text-sm text-white/50">
                  Spaced repetition on this article&apos;s ideas — progress saves in your browser.
                </span>
              </span>
              <span aria-hidden className="ml-auto shrink-0 font-sans text-sm font-semibold text-[#0aee3c]">
                Start →
              </span>
            </Link>
          )}

          <AuthorBox />

          <div className="mt-10">
            <SubscribeForm accent={categoryColor(post.category)} />
          </div>
        </article>
      </main>
    </>
  );
}

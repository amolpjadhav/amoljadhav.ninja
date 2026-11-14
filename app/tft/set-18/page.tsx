import type { Metadata } from 'next';
import Header from '@/components/layout/Header';
import ViewCounter from '@/components/blog/ViewCounter';
import { categoryColor } from '@/lib/categoryColors';
import { supabase } from '@/lib/supabase';
import ChampionSearch from './ChampionSearch';
import ChampionGroups from './ChampionGroups';
import { CHAMPIONS } from './champions';

// TFT Set 18 champion guide index.

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'TFT Set 18 Champion Guide: Tanks, Fighters, Casters & Carries',
  description:
    'All 73 Set 18 champions grouped by the job they do — with search, live Patch 18.6 item stats, and a page per champion.',
  openGraph: {
    title: 'TFT Set 18 Champion Guide: Tanks, Fighters, Casters & Carries',
    description:
      'All 73 Set 18 champions grouped by the job they do — with search, live Patch 18.6 item stats, and a page per champion.',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'TFT Set 18 Champion Guide: Tanks, Fighters, Casters & Carries',
    description:
      'All 73 Set 18 champions grouped by the job they do — with search, live Patch 18.6 item stats, and a page per champion.',
  },
};

const GROUPS = [
  {
    title: 'Tanks',
    blurb: 'Stand in front, buy time.',
    roles: ['Tank'],
  },
  {
    title: 'Fighters',
    blurb: 'Melee damage that lives in the frontline.',
    roles: ['Fighter'],
  },
  {
    title: 'Physical carries',
    blurb: 'Backline damage, won through attacks.',
    roles: ['Physical carry'],
  },
  {
    title: 'Magic carries + supports',
    blurb: 'Backline damage, won through spells.',
    roles: ['Magic carry + support'],
  },
];

function gamesCount(games: string): number {
  return parseInt((games || '0').replace(/[^0-9]/g, ''), 10) || 0;
}

export default async function TftSet18Page() {
  const accent = categoryColor('Gaming');

  const { data: post } = await supabase
    .from('blog_posts')
    .select('views')
    .eq('slug', 'tft-set-18-champion-guide')
    .eq('published', true)
    .single();

  const toMember = (c: (typeof CHAMPIONS)[number]) => ({
    slug: c.slug,
    name: c.name,
    cost: c.cost,
    portrait: c.portrait,
    traits: c.traits,
    metaRole: c.metaRole,
    avgPlace: c.avgPlace,
    games: c.games,
  });

  const popular = [...CHAMPIONS]
    .filter((c) => gamesCount(c.games) > 0)
    .sort((a, b) => gamesCount(b.games) - gamesCount(a.games))
    .slice(0, 8)
    .map(toMember);

  const groups = GROUPS.map((g) => ({
    title: g.title,
    blurb: g.blurb,
    members: CHAMPIONS.filter((c) => g.roles.includes(c.role))
      .sort((a, b) => a.cost - b.cost || a.name.localeCompare(b.name))
      .map(toMember),
  }));

  const lux = CHAMPIONS.filter((c) => c.role === 'Lux Avatar')
    .sort((a, b) => a.name.localeCompare(b.name))
    .map(toMember);

  return (
    <>
      <Header />
      <main className="min-h-screen pt-24 pb-16 px-4">
        <div className="container mx-auto max-w-3xl lg:w-[80vw] lg:max-w-5xl">
          <div className="mb-2">
            <span
              className="inline-block text-xs font-bold uppercase tracking-wide px-2.5 py-1 rounded mb-3"
              style={{ color: accent, background: `${accent}22` }}
            >
              Gaming · Patch 18.6
            </span>
            <h1 className="font-serif text-2xl md:text-3xl font-bold text-white/95 leading-tight mb-2">
              TFT Set 18 Champion Guide: Tanks, Fighters, Casters &amp;
              Carries
            </h1>
            <div className="flex items-center gap-3 mb-6">
              <p className="text-white/50">
                Every unit, grouped by the job it does — pick one for the
                full detail page.
              </p>
              <ViewCounter
                slug="tft-set-18-champion-guide"
                initialViews={(post?.views as number) ?? 0}
              />
            </div>
          </div>

          <ChampionSearch
            champions={CHAMPIONS.map((c) => ({
              slug: c.slug,
              name: c.name,
              cost: c.cost,
              traits: c.traits,
              portrait: c.portrait,
            }))}
          />

          <ChampionGroups groups={groups} popular={popular} lux={lux} />
        </div>
      </main>
    </>
  );
}

import type { MetadataRoute } from 'next';
import { supabase } from '@/lib/supabase';

const SITE = 'https://www.amoljadhav.ai';

const STATIC_ROUTES: { path: string; priority: number; changeFrequency: MetadataRoute.Sitemap[number]['changeFrequency'] }[] = [
  { path: '/', priority: 1.0, changeFrequency: 'daily' },
  { path: '/blog', priority: 0.9, changeFrequency: 'daily' },
  { path: '/games', priority: 0.8, changeFrequency: 'weekly' },
  { path: '/quiz', priority: 0.7, changeFrequency: 'weekly' },
  { path: '/stats', priority: 0.5, changeFrequency: 'weekly' },
  { path: '/tft/set-18', priority: 0.7, changeFrequency: 'weekly' },
  { path: '/about', priority: 0.5, changeFrequency: 'monthly' },
  { path: '/contact', priority: 0.4, changeFrequency: 'yearly' },
  { path: '/privacy', priority: 0.3, changeFrequency: 'yearly' },
  { path: '/terms', priority: 0.3, changeFrequency: 'yearly' },
];

export const revalidate = 3600;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const entries: MetadataRoute.Sitemap = STATIC_ROUTES.map((r) => ({
    url: `${SITE}${r.path}`,
    changeFrequency: r.changeFrequency,
    priority: r.priority,
  }));

  try {
    const { data } = await supabase
      .from('blog_posts')
      .select('slug, created_at')
      .eq('published', true)
      .order('created_at', { ascending: false });
    for (const post of data ?? []) {
      entries.push({
        url: `${SITE}/blog/${post.slug}`,
        lastModified: post.created_at ? new Date(post.created_at) : undefined,
        changeFrequency: 'monthly',
        priority: 0.7,
      });
    }
  } catch {
    // Sitemap still serves the static routes when the DB is unreachable.
  }

  return entries;
}

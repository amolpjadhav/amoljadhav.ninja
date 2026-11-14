'use client';

import { useEffect, useState } from 'react';
import { BarChart2 } from 'lucide-react';
import { formatCount } from '@/lib/utils';
import {
  dayString,
  normalizeStored,
  isCountedToday,
  withCounted,
} from '@/lib/view-dedup';

// DEV ONLY — mirrors components/blog/ViewCounter against the preview_views
// table (separate key, separate endpoint). Delete with app/preview-tft.

const STORAGE_KEY = 'viewed_previews';

export default function PreviewViewCounter({ slug }: { slug: string }) {
  const [views, setViews] = useState<number | null>(null);

  useEffect(() => {
    let cancelled = false;
    fetch(`/api/preview/${slug}/view`)
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (cancelled || data?.views == null) return;
        setViews(data.views);
        try {
          const raw = JSON.parse(
            localStorage.getItem(STORAGE_KEY) || '{}'
          );
          const seen = normalizeStored(raw, dayString(-1));
          if (isCountedToday(seen, slug, dayString())) return;
          localStorage.setItem(
            STORAGE_KEY,
            JSON.stringify(withCounted(seen, slug, dayString()))
          );
        } catch {
          return;
        }
        fetch(`/api/preview/${slug}/view`, { method: 'POST' })
          .then((res) => (res.ok ? res.json() : null))
          .then((inc) => {
            if (!cancelled && inc?.views != null) setViews(inc.views);
          })
          .catch(() => {});
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [slug]);

  if (views === null) return null;

  return (
    <span
      className="inline-flex items-center gap-1.5 text-xs text-white/50 border border-white/15 rounded-full px-2.5 py-1"
      title={`${views} view${views === 1 ? '' : 's'}`}
    >
      <BarChart2 size={14} />
      <span>{formatCount(views)}</span>
    </span>
  );
}

'use client';

import { useState } from 'react';
import { Link as LinkIcon, Check } from 'lucide-react';
import { appendShareToken, mintShareToken } from '@/lib/share';

const SITE_URL = 'https://amoljadhav.ai';

function XIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden>
      <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
    </svg>
  );
}

function LinkedInIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden>
      <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433a2.062 2.062 0 1 1 0-4.124 2.062 2.062 0 0 1 0 4.124zM7.114 20.452H3.558V9h3.556v11.452z" />
    </svg>
  );
}

export default function ShareButtons({
  title,
  slug,
  text,
  quiz,
  hashtags,
}: {
  title: string;
  slug: string;
  text?: string;
  quiz?: boolean;
  hashtags?: string[];
}) {
  const [copied, setCopied] = useState(false);

  const base = quiz ? `${SITE_URL}/blog/${slug}?quiz=1` : `${SITE_URL}/blog/${slug}`;
  // X caches cards per page URL for days, so every share/copy mints a
  // fresh token at click time; the article metadata passes it through
  // to og:image. Rendered hrefs stay token-free (no hydration drift).
  const freshShareUrl = () => appendShareToken(base, mintShareToken());
  const shareText = hashtags && hashtags.length > 0
    ? `${text ?? title} ${hashtags.map((h) => `#${h.replace(/^#/, '')}`).join(' ')}`
    : (text ?? title);
  const xIntent = (url: string) =>
    `https://twitter.com/intent/tweet?text=${encodeURIComponent(shareText)}&url=${encodeURIComponent(url)}`;
  const linkedInIntent = (url: string) =>
    `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(url)}`;

  async function copyLink() {
    await navigator.clipboard.writeText(freshShareUrl());
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  function openShare(intent: (url: string) => string) {
    return (e: React.MouseEvent) => {
      e.preventDefault();
      window.open(intent(freshShareUrl()), '_blank', 'noopener,noreferrer');
    };
  }

  const buttonClass =
    'flex items-center justify-center w-8 h-8 rounded-full border border-white/15 text-white/60 hover:border-white/30 hover:text-white transition-colors';

  return (
    <div className="flex items-center gap-2">
      <a
        href={xIntent(base)}
        onClick={openShare(xIntent)}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Share on X"
        className={buttonClass}
      >
        <XIcon />
      </a>
      <a
        href={linkedInIntent(base)}
        onClick={openShare(linkedInIntent)}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Share on LinkedIn"
        className={buttonClass}
      >
        <LinkedInIcon />
      </a>
      <button
        onClick={copyLink}
        aria-label="Copy link"
        className={buttonClass}
      >
        {copied ? <Check size={16} /> : <LinkIcon size={16} />}
      </button>
    </div>
  );
}

import type { Metadata } from 'next';
import Header from '@/components/layout/Header';

export const metadata: Metadata = {
  title: 'Terms of Use | Amol Jadhav',
  description: 'Terms for using this site: content is for information only, not investment advice, provided without warranty.',
};

export default function TermsPage() {
  return (
    <>
      <Header />
      <main className="min-h-screen pt-24 pb-16 px-4">
        <article className="container mx-auto max-w-3xl bg-[#1c1d20] border border-white/10 rounded-lg p-6 md:p-10">
          <h1 className="font-serif text-3xl font-bold text-white/95 mb-2">Terms of Use</h1>
          <p className="font-mono text-xs text-white/40 mb-8">Last updated: November 30, 2026</p>

          <div className="space-y-4 text-[15px] leading-relaxed text-white/75">
            <h2 className="font-serif text-xl font-bold text-white/90 pt-2">Information only — not investment advice</h2>
            <p>
              Everything on this site is published for general information and education. Nothing here is investment,
              financial, legal, or tax advice, and nothing is a recommendation or solicitation to buy or sell any
              security, fund, or other asset. Market data, prices, and analysis can be wrong, incomplete, or out of
              date. Do your own research and, where appropriate, consult a qualified professional before making
              financial decisions.
            </p>

            <h2 className="font-serif text-xl font-bold text-white/90 pt-4">No warranty</h2>
            <p>
              The site, its articles, tools, games, and data are provided &ldquo;as is&rdquo; and &ldquo;as available&rdquo;
              without warranties of any kind, express or implied, including accuracy, completeness, fitness for a
              particular purpose, or uninterrupted availability. Tools and calculators may contain errors; do not rely
              on them for decisions involving money.
            </p>

            <h2 className="font-serif text-xl font-bold text-white/90 pt-4">External links</h2>
            <p>
              Articles link to third-party websites (data providers, publications, official sources). Those sites are
              outside my control; I am not responsible for their content, accuracy, or privacy practices, and a link is
              not an endorsement.
            </p>

            <h2 className="font-serif text-xl font-bold text-white/90 pt-4">Intellectual property</h2>
            <p>
              Original text and code on this site are mine unless credited otherwise; you may quote briefly with a link
              back. Data shown from third-party sources (for example chess broadcasts, market data, and filings)
              belongs to its respective owners and is used for commentary and analysis.
            </p>

            <h2 className="font-serif text-xl font-bold text-white/90 pt-4">Acceptable use</h2>
            <p>
              Do not attempt to disrupt the site, scrape it in a way that degrades it for others, or misrepresent its
              content as your own. Automated access that respects robots conventions and reasonable rate limits is
              fine.
            </p>

            <h2 className="font-serif text-xl font-bold text-white/90 pt-4">Changes and contact</h2>
            <p>
              These terms may be updated; the current version always lives on this page. Questions about these terms:
              use the <a href="/contact" className="text-[#0aee3c] underline underline-offset-2">contact page</a>.
            </p>
          </div>
        </article>
      </main>
    </>
  );
}

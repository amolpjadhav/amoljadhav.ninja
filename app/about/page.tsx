import type { Metadata } from 'next';
import Image from 'next/image';
import Header from '@/components/layout/Header';

export const metadata: Metadata = {
  title: 'About | Amol Jadhav',
  description: 'Who I am, what this site covers — AI, investing, chess and gaming, science, and mental models — and why I write it.',
};

export default function AboutPage() {
  return (
    <>
      <Header />
      <main className="min-h-screen pt-24 pb-16 px-4">
        <article className="container mx-auto max-w-3xl bg-[#1c1d20] border border-white/10 rounded-lg p-6 md:p-10">
          <h1 className="font-serif text-3xl font-bold text-white/95 mb-6">About</h1>

          <div className="mb-8 flex justify-center">
            <Image
              src="/profile.jpg"
              alt="Amol Jadhav"
              width={160}
              height={160}
              className="w-40 h-40 rounded-full border-2 border-[#0aee3c]/60 object-cover"
              priority
            />
          </div>

          <div className="space-y-4 text-[15px] leading-relaxed text-white/75">

            <h2 className="font-serif text-xl font-bold text-white/90 pt-4">What this site covers</h2>
            <ul className="list-disc pl-6 space-y-2">
              <li><strong className="text-white/90">AI</strong> — how AI systems and agents actually work, what they cost, and what they change, explained by building with them.</li>
              <li><strong className="text-white/90">Investing</strong> — earnings, markets and funds, read from primary sources (filings, letters, data) rather than headlines.</li>
              <li><strong className="text-white/90">Chess &amp; gaming</strong> — live tournament trackers with replayable boards, and classic games rebuilt as free browser tools.</li>
              <li><strong className="text-white/90">Science</strong> — everyday physics and biology, explained from first principles.</li>
              <li><strong className="text-white/90">Mental models</strong> — the small set of ideas (probability, incentives, compounding) that explains a surprising amount of everything else.</li>
            </ul>

            <h2 className="font-serif text-xl font-bold text-white/90 pt-4">Why I write it</h2>
            <p>
              Most of what is published about these topics is either a press release rewritten or an opinion with
              nothing underneath it. This site is the opposite habit: take the primary source — an earnings report,
              an investor letter, a live game feed, a syllabus — do the arithmetic, show the working, and say plainly
              what is still unknown. Where a claim cannot be verified, the article says so.
            </p>
            <p>
              Everything here is written and built by me, increasingly with AI agents doing the typing while I do the
              checking. When a number on this site is wrong, that is my error, and corrections are noted on the page.
            </p>

            <h2 className="font-serif text-xl font-bold text-white/90 pt-4">Get in touch</h2>
            <p>
              Corrections, questions and suggestions are welcome via the{' '}
              <a href="/contact" className="text-[#0aee3c] underline underline-offset-2">contact page</a>. New posts go
              out by email to subscribers — the subscribe box is at the bottom of every article.
            </p>
          </div>
        </article>
      </main>
    </>
  );
}

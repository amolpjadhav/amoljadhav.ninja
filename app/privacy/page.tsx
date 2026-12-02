import type { Metadata } from 'next';
import Header from '@/components/layout/Header';

export const metadata: Metadata = {
  title: 'Privacy Policy | Amol Jadhav',
  description: 'What data this site collects, how cookies are used (including Google advertising cookies), and how to opt out.',
};

export default function PrivacyPage() {
  return (
    <>
      <Header />
      <main className="min-h-screen pt-24 pb-16 px-4">
        <article className="container mx-auto max-w-3xl bg-[#1c1d20] border border-white/10 rounded-lg p-6 md:p-10">
          <h1 className="font-serif text-3xl font-bold text-white/95 mb-2">Privacy Policy</h1>
          <p className="font-mono text-xs text-white/40 mb-8">Last updated: November 30, 2026</p>

          <div className="space-y-4 text-[15px] leading-relaxed text-white/75">
            <h2 className="font-serif text-xl font-bold text-white/90 pt-2">What data is collected</h2>
            <ul className="list-disc pl-6 space-y-2">
              <li><strong className="text-white/90">Analytics.</strong> This site uses Vercel Analytics to count page views and understand which articles are read. It does not build advertising profiles.</li>
              <li><strong className="text-white/90">Cookies.</strong> Cookies are small files stored in your browser. This site and its advertising partners use them as described below.</li>
              <li><strong className="text-white/90">Newsletter email.</strong> If you subscribe, your email address is stored so new posts can be sent to you. It is never sold. Every email includes an unsubscribe link.</li>
              <li><strong className="text-white/90">Contact form.</strong> If you send a message via the contact page, your name, email address and message are used only to reply to you.</li>
              <li><strong className="text-white/90">Game and quiz progress.</strong> Scores and progress for the games and quizzes are stored in your own browser (local storage), not on a server.</li>
            </ul>

            <h2 className="font-serif text-xl font-bold text-white/90 pt-4">Advertising cookies</h2>
            <p>Third-party vendors, including Google, use cookies to serve ads based on a user&apos;s prior visits to this website or other websites.</p>
            <p>Google&apos;s use of advertising cookies enables it and its partners to serve ads to users based on their visit to this site and/or other sites on the Internet.</p>
            <p>
              You can opt out of personalized advertising by visiting{' '}
              <a href="https://adssettings.google.com" target="_blank" rel="noopener noreferrer" className="text-[#0aee3c] underline underline-offset-2">Google Ads Settings</a>.
              You can also opt out of some third-party vendors&apos; use of cookies for personalized advertising at{' '}
              <a href="https://www.aboutads.info" target="_blank" rel="noopener noreferrer" className="text-[#0aee3c] underline underline-offset-2">www.aboutads.info</a>.
            </p>

            <h2 className="font-serif text-xl font-bold text-white/90 pt-4">What is not collected</h2>
            <p>
              There are no user accounts on this site, and no payment information is collected or stored here. External
              sites linked from articles (exchanges, data providers, other publications) have their own privacy policies.
            </p>

            <h2 className="font-serif text-xl font-bold text-white/90 pt-4">Your choices and contact</h2>
            <p>
              You can block or delete cookies in your browser settings at any time; the site will continue to work. To
              ask what data is held about you, or to have your newsletter email deleted, email{' '}
              <a href="mailto:hello@amoljadhav.ai" className="text-[#0aee3c] underline underline-offset-2">hello@amoljadhav.ai</a>{' '}
              or use the <a href="/contact" className="text-[#0aee3c] underline underline-offset-2">contact page</a>.
              Requests are answered within 30 days.
            </p>
            <p>Changes to this policy will be posted on this page with a new last-updated date.</p>
          </div>
        </article>
      </main>
    </>
  );
}

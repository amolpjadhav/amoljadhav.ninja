import Link from 'next/link';

export default function Footer() {
  return (
    <footer className="border-t border-[#0aee3c]/20 py-8 px-4 text-center">
      <nav className="flex flex-wrap items-center justify-center gap-x-5 gap-y-2 font-mono text-xs" aria-label="Footer">
        <Link href="/about" className="text-[#0aee3c]/70 hover:text-[#0aee3c] transition-colors">About</Link>
        <Link href="/privacy" className="text-[#0aee3c]/70 hover:text-[#0aee3c] transition-colors">Privacy</Link>
        <Link href="/terms" className="text-[#0aee3c]/70 hover:text-[#0aee3c] transition-colors">Terms</Link>
        <Link href="/contact" className="text-[#0aee3c]/70 hover:text-[#0aee3c] transition-colors">Contact</Link>
      </nav>
      <p className="mt-3 font-mono text-xs text-[#0aee3c]/50">© 2026 Amol Jadhav. All rights reserved.</p>
    </footer>
  );
}

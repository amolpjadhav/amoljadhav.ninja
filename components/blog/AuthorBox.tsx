import Image from 'next/image';
import Link from 'next/link';

export default function AuthorBox() {
  return (
    <aside className="mt-10 flex items-center gap-4 rounded-xl bg-[#1c1d20] border border-white/10 p-5" aria-label="About the author">
      <Image
        src="/profile.jpg"
        alt="Amol Jadhav"
        width={56}
        height={56}
        className="w-14 h-14 rounded-full border border-white/20 object-cover shrink-0"
      />
      <div className="min-w-0">
        <p className="font-semibold text-white/90">
          Amol Jadhav{' '}
          <Link href="/about" className="font-normal text-sm text-[#0aee3c] underline underline-offset-2 hover:brightness-125">
            About →
          </Link>
        </p>
        <p className="text-sm text-white/55 leading-relaxed">
          Writes about AI, investing, chess, and the ideas that connect them — from primary sources, with the working shown.
        </p>
      </div>
    </aside>
  );
}

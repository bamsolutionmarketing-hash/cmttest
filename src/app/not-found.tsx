import Link from 'next/link';

export default function NotFound() {
  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-100 flex items-center justify-center px-6">
      <div className="text-center max-w-sm">
        <div className="text-6xl mb-4">📭</div>
        <h1 className="text-4xl font-bold mb-2">404</h1>
        <p className="text-zinc-400 mb-8">This page doesn't exist. Maybe it was a fakeout, not a breakout.</p>
        <div className="flex justify-center gap-4">
          <Link href="/" className="px-5 py-2.5 rounded-lg bg-amber-600 hover:bg-amber-500 text-sm font-medium transition-colors">
            Home
          </Link>
          <Link href="/training" className="px-5 py-2.5 rounded-lg border border-zinc-700 hover:border-zinc-500 text-sm transition-colors">
            Training
          </Link>
        </div>
      </div>
    </div>
  );
}

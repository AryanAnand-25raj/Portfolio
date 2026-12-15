import Link from 'next/link';

export default function NotFound() {
  return (
    <div className="min-h-screen bg-canvas text-ink flex flex-col items-center justify-center px-4 text-center">
      <div className="w-16 h-16 rounded-2xl bg-brand/10 border border-brand/25 flex items-center justify-center text-brand font-mono text-xl font-bold mb-4">
        404
      </div>
      <h2 className="text-2xl font-bold tracking-tight text-ink">Page Not Found</h2>
      <p className="text-xs text-ink-secondary mt-2 max-w-sm">
        The requested resource could not be found or has moved.
      </p>
      <Link
        href="/"
        className="mt-6 px-5 py-2.5 rounded-xl bg-brand hover:bg-brand-hover text-brand-fg font-semibold text-xs transition-colors"
      >
        Return to Portfolio
      </Link>
    </div>
  );
}


import Link from 'next/link';

export default function NotFound() {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center text-center px-4">
      <h1 className="text-8xl font-black text-[#e50914] mb-4">404</h1>
      <p className="text-2xl font-bold text-white mb-2">Page Not Found</p>
      <p className="text-gray-500 mb-8">The title you're looking for doesn't exist or was removed.</p>
      <Link
        href="/"
        className="flex items-center gap-2 bg-[#e50914] hover:bg-[#b20710] text-white font-bold px-6 py-3 rounded-lg transition-all"
      >
        ← Back to Home
      </Link>
    </div>
  );
}

'use client';

import { useFavorites, useWatchHistory } from '@/hooks/useStorage';
import MediaCard from '@/components/media/MediaCard';
import Link from 'next/link';

export default function WatchlistPage() {
  const { favorites, removeFavorite } = useFavorites();
  const { history, clearHistory } = useWatchHistory();

  return (
    <div className="min-h-screen pt-24 pb-12">
      <div className="max-w-[1400px] mx-auto px-4 md:px-8">
        <h1 className="text-2xl md:text-3xl font-black text-white mb-8">My Library</h1>

        {/* Favorites */}
        <section className="mb-12">
          <h2 className="text-xl font-bold mb-4 flex items-center gap-2">
            <span className="text-[#e50914]">♥</span> Watchlist
            <span className="text-sm font-normal text-gray-500">({favorites.length})</span>
          </h2>
          {favorites.length === 0 ? (
            <div className="text-center py-16 border border-white/5 rounded-xl bg-[#1a1a1a]">
              <p className="text-gray-500">Your watchlist is empty</p>
              <Link href="/" className="text-[#e50914] text-sm mt-2 inline-block hover:underline">Browse titles →</Link>
            </div>
          ) : (
            <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 lg:grid-cols-6 xl:grid-cols-7 gap-3">
              {favorites.map((item) => (
                <div key={`${item.mediaType}-${item.id}`} className="relative group">
                  <MediaCard
                    id={item.id}
                    mediaType={item.mediaType}
                    title={item.title}
                    posterPath={item.posterPath}
                    voteAverage={item.voteAverage}
                  />
                  <button
                    onClick={() => removeFavorite(item.id, item.mediaType)}
                    className="absolute top-2 right-2 w-6 h-6 rounded-full bg-black/70 text-white flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity hover:bg-[#e50914] z-10"
                    aria-label="Remove"
                  >
                    <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M6 18L18 6M6 6l12 12" />
                    </svg>
                  </button>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* Watch History */}
        <section>
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xl font-bold flex items-center gap-2">
              <span className="text-[#e50914]">▶</span> Watch History
              <span className="text-sm font-normal text-gray-500">({history.length})</span>
            </h2>
            {history.length > 0 && (
              <button
                onClick={clearHistory}
                className="text-sm text-gray-500 hover:text-[#e50914] transition-colors"
              >
                Clear all
              </button>
            )}
          </div>
          {history.length === 0 ? (
            <div className="text-center py-16 border border-white/5 rounded-xl bg-[#1a1a1a]">
              <p className="text-gray-500">Nothing watched yet</p>
            </div>
          ) : (
            <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 lg:grid-cols-6 xl:grid-cols-7 gap-3">
              {history.map((item) => (
                <div key={`${item.mediaType}-${item.id}-${item.watchedAt}`} className="relative">
                  <MediaCard
                    id={item.id}
                    mediaType={item.mediaType}
                    title={item.title}
                    posterPath={item.posterPath}
                  />
                  {item.progress !== undefined && item.progress > 0 && (
                    <div className="absolute bottom-[52px] left-0 right-0 h-0.5 bg-white/20">
                      <div className="h-full bg-[#e50914]" style={{ width: `${Math.min(item.progress * 100, 100)}%` }} />
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}

'use client';

import { useFavorites } from '@/hooks/useStorage';
import MediaCard from '@/components/media/MediaCard';

export default function WatchlistRow() {
  const { favorites } = useFavorites();
  if (favorites.length === 0) return null;

  return (
    <section className="py-6">
      <div className="flex items-center justify-between mb-4 px-4 md:px-8">
        <h2 className="text-lg md:text-xl font-bold text-white flex items-center gap-2">
          <span className="text-[#e50914]">♥</span> My Watchlist
        </h2>
      </div>
      <div className="flex gap-3 overflow-x-auto scrollbar-hide px-4 md:px-8 pb-2">
        {favorites.map((item) => (
          <div key={`${item.mediaType}-${item.id}`} className="flex-shrink-0 w-36 md:w-44">
            <MediaCard
              id={item.id}
              mediaType={item.mediaType}
              title={item.title}
              posterPath={item.posterPath}
              voteAverage={item.voteAverage}
            />
          </div>
        ))}
      </div>
    </section>
  );
}

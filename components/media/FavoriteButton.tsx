'use client';

import { useFavorites } from '@/hooks/useStorage';
import type { MediaType } from '@/types/tmdb';

interface Props {
  id: number;
  mediaType: MediaType;
  title: string;
  posterPath: string | null;
  voteAverage: number;
}

export default function FavoriteButton({ id, mediaType, title, posterPath, voteAverage }: Props) {
  const { isFavorite, toggleFavorite } = useFavorites();
  const fav = isFavorite(id, mediaType);

  return (
    <button
      onClick={() => toggleFavorite({ id, mediaType, title, posterPath, voteAverage })}
      className={`flex items-center gap-2 px-5 py-3 rounded-lg font-semibold text-sm transition-all hover:-translate-y-0.5 ${
        fav
          ? 'bg-[#e50914] text-white'
          : 'glass text-white hover:bg-white/15'
      }`}
      aria-label={fav ? 'Remove from watchlist' : 'Add to watchlist'}
    >
      <svg className="w-5 h-5" fill={fav ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
      </svg>
      {fav ? 'In Watchlist' : 'Add to List'}
    </button>
  );
}

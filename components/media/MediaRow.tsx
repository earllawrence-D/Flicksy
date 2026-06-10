import Link from 'next/link';
import MediaCard from './MediaCard';
import type { MediaType } from '@/types/tmdb';

interface Item {
  id: number;
  title?: string;
  name?: string;
  poster_path: string | null;
  backdrop_path?: string | null;
  vote_average?: number;
  release_date?: string;
  first_air_date?: string;
  overview?: string;
}

interface MediaRowProps {
  title: string;
  items: Item[];
  mediaType: MediaType;
  viewAllHref?: string;
  showBackdrop?: boolean;
}

export default function MediaRow({ title, items, mediaType, viewAllHref, showBackdrop }: MediaRowProps) {
  return (
    <section className="py-6">
      <div className="flex items-center justify-between mb-4 px-4 md:px-8">
        <h2 className="text-lg md:text-xl font-bold text-white">{title}</h2>
        {viewAllHref && (
          <Link href={viewAllHref} className="text-sm text-[#e50914] hover:text-[#ff2d38] font-medium transition-colors flex items-center gap-1">
            See all
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
            </svg>
          </Link>
        )}
      </div>
      <div className="relative">
        <div className="flex gap-3 overflow-x-auto scrollbar-hide px-4 md:px-8 pb-2">
          {items.map((item) => (
            <div
              key={item.id}
              className={`flex-shrink-0 ${showBackdrop ? 'w-72 md:w-80' : 'w-36 md:w-44'}`}
            >
              <MediaCard
                id={item.id}
                mediaType={mediaType}
                title={item.title || item.name || ''}
                posterPath={item.poster_path}
                backdropPath={item.backdrop_path}
                voteAverage={item.vote_average}
                releaseDate={item.release_date || item.first_air_date}
                overview={item.overview}
                showBackdrop={showBackdrop}
              />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

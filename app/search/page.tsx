export const dynamic = 'force-dynamic';
import { Suspense } from 'react';
import { searchMulti, getTrendingMovies, getTrendingTV } from '@/lib/tmdb';
import MediaCard from '@/components/media/MediaCard';
import { SkeletonRow } from '@/components/ui/Skeleton';
import type { Metadata } from 'next';

export const metadata: Metadata = { title: 'Search — StreamVault' };

async function SearchResults({ query }: { query: string }) {
  if (!query.trim()) {
    const [movies, tv] = await Promise.all([getTrendingMovies(), getTrendingTV()]);
    return (
      <div className="max-w-[1400px] mx-auto px-4 md:px-8">
        <p className="text-gray-400 mb-8">Trending right now:</p>
        <div className="mb-8">
          <h2 className="text-lg font-bold mb-4">Movies</h2>
          <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 lg:grid-cols-6 xl:grid-cols-7 gap-3">
            {movies.results.map((m) => (
              <MediaCard key={m.id} id={m.id} mediaType="movie" title={m.title} posterPath={m.poster_path} voteAverage={m.vote_average} releaseDate={m.release_date} />
            ))}
          </div>
        </div>
        <div>
          <h2 className="text-lg font-bold mb-4">TV Shows</h2>
          <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 lg:grid-cols-6 xl:grid-cols-7 gap-3">
            {tv.results.map((t) => (
              <MediaCard key={t.id} id={t.id} mediaType="tv" title={t.name} posterPath={t.poster_path} voteAverage={t.vote_average} releaseDate={t.first_air_date} />
            ))}
          </div>
        </div>
      </div>
    );
  }

  const data = await searchMulti(query, '1');
  const results = data.results.filter((r) => r.media_type === 'movie' || r.media_type === 'tv');

  return (
    <div className="max-w-[1400px] mx-auto px-4 md:px-8">
      <p className="text-gray-400 mb-6">
        {data.total_results.toLocaleString()} results for <span className="text-white font-semibold">"{query}"</span>
      </p>
      {results.length === 0 ? (
        <div className="text-center py-24">
          <svg className="w-16 h-16 text-gray-700 mx-auto mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
          </svg>
          <p className="text-gray-500 text-lg">No results found</p>
          <p className="text-gray-600 text-sm mt-2">Try different keywords</p>
        </div>
      ) : (
        <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 lg:grid-cols-6 xl:grid-cols-7 gap-3">
          {results.map((item) => (
            <MediaCard
              key={`${item.media_type}-${item.id}`}
              id={item.id}
              mediaType={item.media_type}
              title={item.title || item.name || ''}
              posterPath={item.poster_path}
              voteAverage={item.vote_average}
              releaseDate={item.release_date || item.first_air_date}
            />
          ))}
        </div>
      )}
    </div>
  );
}

export default async function SearchPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string }>;
}) {
  const { q } = await searchParams;
  const query = q || '';

  return (
    <div className="min-h-screen pt-24 pb-12">
      <div className="max-w-[1400px] mx-auto px-4 md:px-8 mb-8">
        <h1 className="text-2xl md:text-3xl font-black text-white mb-2">
          {query ? 'Search Results' : 'Browse'}
        </h1>
      </div>
      <Suspense fallback={<SkeletonRow count={12} />}>
        <SearchResults query={query} />
      </Suspense>
    </div>
  );
}

export const dynamic = 'force-dynamic';
import { Suspense } from 'react';
import { notFound } from 'next/navigation';
import { getMovieDetail, tmdbImage } from '@/lib/tmdb';
import Image from 'next/image';
import Link from 'next/link';
import MediaRow from '@/components/media/MediaRow';
import FavoriteButton from '@/components/media/FavoriteButton';
import TrailerModal from '@/components/media/TrailerModal';
import { SkeletonDetailPage } from '@/components/ui/Skeleton';
import type { Metadata } from 'next';

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const { id } = await params;
  try {
    const movie = await getMovieDetail(Number(id));
    return { title: `${movie.title} — StreamVault` };
  } catch {
    return { title: 'Movie — StreamVault' };
  }
}

async function MovieContent({ id }: { id: number }) {
  let movie;
  try {
    movie = await getMovieDetail(id);
  } catch {
    notFound();
  }

  const backdrop = tmdbImage(movie.backdrop_path, 'original');
  const poster = tmdbImage(movie.poster_path, 'w500');
  const trailer = movie.videos?.results?.find(
    (v) => v.type === 'Trailer' && v.site === 'YouTube'
  ) ?? movie.videos?.results?.[0];

  const director = movie.credits?.crew?.find((c) => c.job === 'Director');
  const cast = movie.credits?.cast?.slice(0, 8) ?? [];
  const runtime = movie.runtime
    ? `${Math.floor(movie.runtime / 60)}h ${movie.runtime % 60}m`
    : null;

  return (
    <div className="animate-fade-in">
      {/* Backdrop */}
      <div className="relative w-full h-[55vh] min-h-[400px] overflow-hidden">
        {backdrop && (
          <Image src={backdrop} alt={movie.title} fill priority sizes="100vw" className="object-cover object-top" />
        )}
        <div className="absolute inset-0 bg-gradient-to-r from-black/80 via-black/40 to-transparent" />
        <div className="absolute inset-0 bg-gradient-to-t from-[#141414] via-transparent to-transparent" />
      </div>

      {/* Detail Content */}
      <div className="max-w-[1400px] mx-auto px-4 md:px-8 -mt-32 relative z-10">
        <div className="flex flex-col md:flex-row gap-8">
          {/* Poster */}
          <div className="flex-shrink-0 w-44 md:w-56 mx-auto md:mx-0">
            <div className="rounded-xl overflow-hidden shadow-2xl shadow-black/60 aspect-[2/3] relative bg-[#222]">
              {poster ? (
                <Image src={poster} alt={movie.title} fill sizes="224px" className="object-cover" />
              ) : (
                <div className="absolute inset-0 bg-[#222] flex items-center justify-center text-gray-600">
                  <svg className="w-16 h-16" fill="currentColor" viewBox="0 0 24 24"><path d="M18 3H6a3 3 0 00-3 3v12a3 3 0 003 3h12a3 3 0 003-3V6a3 3 0 00-3-3z" /></svg>
                </div>
              )}
            </div>
          </div>

          {/* Info */}
          <div className="flex-1 min-w-0 py-4">
            <h1 className="text-3xl md:text-5xl font-black text-white mb-2 leading-tight">{movie.title}</h1>
            {movie.tagline && <p className="text-gray-400 italic mb-4">{movie.tagline}</p>}

            {/* Meta row */}
            <div className="flex flex-wrap items-center gap-3 mb-4 text-sm text-gray-400">
              {movie.release_date && <span>{movie.release_date.slice(0, 4)}</span>}
              {runtime && <><span className="text-gray-700">·</span><span>{runtime}</span></>}
              <span className="text-gray-700">·</span>
              <div className="flex items-center gap-1">
                <svg className="w-4 h-4 text-yellow-400" fill="currentColor" viewBox="0 0 24 24"><path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" /></svg>
                <span className="text-white font-semibold">{movie.vote_average.toFixed(1)}</span>
                <span className="text-gray-500">({movie.vote_count.toLocaleString()})</span>
              </div>
            </div>

            {/* Genres */}
            <div className="flex flex-wrap gap-2 mb-5">
              {movie.genres?.map((g) => (
                <span key={g.id} className="text-xs font-medium px-3 py-1 rounded-full border border-white/15 text-gray-300 hover:border-[#e50914]/50 transition-colors">
                  {g.name}
                </span>
              ))}
            </div>

            {/* Overview */}
            <p className="text-gray-300 leading-relaxed mb-6 max-w-2xl">{movie.overview}</p>

            {director && (
              <p className="text-sm text-gray-400 mb-6">
                <span className="text-gray-500">Director:</span>{' '}
                <span className="text-white font-medium">{director.name}</span>
              </p>
            )}

            {/* Actions */}
            <div className="flex flex-wrap gap-3">
              <Link
                href={`/watch/movie/${movie.id}`}
                className="flex items-center gap-2 bg-[#e50914] hover:bg-[#b20710] text-white font-bold px-6 py-3 rounded-lg transition-all hover:-translate-y-0.5 shadow-lg shadow-[#e50914]/30"
              >
                <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24"><path d="M8 5v14l11-7z" /></svg>
                Watch Now
              </Link>
              {trailer && <TrailerModal videoKey={trailer.key} />}
              <FavoriteButton
                id={movie.id}
                mediaType="movie"
                title={movie.title}
                posterPath={movie.poster_path}
                voteAverage={movie.vote_average}
              />
            </div>
          </div>
        </div>

        {/* Cast */}
        {cast.length > 0 && (
          <section className="mt-12">
            <h2 className="text-xl font-bold mb-4">Cast</h2>
            <div className="flex gap-4 overflow-x-auto scrollbar-hide pb-2">
              {cast.map((member) => {
                const profileImg = tmdbImage(member.profile_path, 'w185');
                return (
                  <div key={member.id} className="flex-shrink-0 w-24 text-center">
                    <div className="w-24 h-24 rounded-full overflow-hidden bg-[#222] mb-2 mx-auto">
                      {profileImg ? (
                        <Image src={profileImg} alt={member.name} width={96} height={96} className="object-cover w-full h-full" />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center text-gray-600">
                          <svg className="w-8 h-8" fill="currentColor" viewBox="0 0 24 24"><path d="M12 12c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm0 2c-2.67 0-8 1.34-8 4v2h16v-2c0-2.66-5.33-4-8-4z" /></svg>
                        </div>
                      )}
                    </div>
                    <p className="text-xs font-semibold text-white leading-tight">{member.name}</p>
                    <p className="text-xs text-gray-500 mt-0.5 leading-tight">{member.character}</p>
                  </div>
                );
              })}
            </div>
          </section>
        )}

        {/* Related */}
        {movie.recommendations?.results?.length > 0 && (
          <MediaRow
            title="More Like This"
            items={movie.recommendations.results.slice(0, 12)}
            mediaType="movie"
          />
        )}
      </div>
    </div>
  );
}

export default async function MoviePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return (
    <Suspense fallback={<SkeletonDetailPage />}>
      <MovieContent id={Number(id)} />
    </Suspense>
  );
}

export const dynamic = 'force-dynamic';
import { Suspense } from 'react';
import { notFound } from 'next/navigation';
import { getTVDetail, tmdbImage } from '@/lib/tmdb';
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
    const show = await getTVDetail(Number(id));
    return { title: `${show.name} — StreamVault` };
  } catch {
    return { title: 'TV Show — StreamVault' };
  }
}

async function TVContent({ id }: { id: number }) {
  let show;
  try {
    show = await getTVDetail(id);
  } catch {
    notFound();
  }

  const backdrop = tmdbImage(show.backdrop_path, 'original');
  const poster = tmdbImage(show.poster_path, 'w500');
  const trailer = show.videos?.results?.find(
    (v) => v.type === 'Trailer' && v.site === 'YouTube'
  ) ?? show.videos?.results?.[0];

  const cast = show.credits?.cast?.slice(0, 8) ?? [];
  const seasons = show.seasons?.filter((s) => s.season_number > 0) ?? [];

  return (
    <div className="animate-fade-in">
      {/* Backdrop */}
      <div className="relative w-full h-[55vh] min-h-[400px] overflow-hidden">
        {backdrop && (
          <Image src={backdrop} alt={show.name} fill priority sizes="100vw" className="object-cover object-top" />
        )}
        <div className="absolute inset-0 bg-gradient-to-r from-black/80 via-black/40 to-transparent" />
        <div className="absolute inset-0 bg-gradient-to-t from-[#141414] via-transparent to-transparent" />
      </div>

      <div className="max-w-[1400px] mx-auto px-4 md:px-8 -mt-32 relative z-10">
        <div className="flex flex-col md:flex-row gap-8">
          {/* Poster */}
          <div className="flex-shrink-0 w-44 md:w-56 mx-auto md:mx-0">
            <div className="rounded-xl overflow-hidden shadow-2xl shadow-black/60 aspect-[2/3] relative bg-[#222]">
              {poster ? (
                <Image src={poster} alt={show.name} fill sizes="224px" className="object-cover" />
              ) : (
                <div className="absolute inset-0 bg-[#222] flex items-center justify-center text-gray-600">
                  <svg className="w-16 h-16" fill="currentColor" viewBox="0 0 24 24"><path d="M21 3H3c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h18c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2z" /></svg>
                </div>
              )}
            </div>
          </div>

          {/* Info */}
          <div className="flex-1 min-w-0 py-4">
            <h1 className="text-3xl md:text-5xl font-black text-white mb-2 leading-tight">{show.name}</h1>
            {show.tagline && <p className="text-gray-400 italic mb-4">{show.tagline}</p>}

            <div className="flex flex-wrap items-center gap-3 mb-4 text-sm text-gray-400">
              {show.first_air_date && <span>{show.first_air_date.slice(0, 4)}</span>}
              {show.number_of_seasons && (
                <><span className="text-gray-700">·</span><span>{show.number_of_seasons} Season{show.number_of_seasons > 1 ? 's' : ''}</span></>
              )}
              <span className="text-gray-700">·</span>
              <div className="flex items-center gap-1">
                <svg className="w-4 h-4 text-yellow-400" fill="currentColor" viewBox="0 0 24 24"><path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" /></svg>
                <span className="text-white font-semibold">{show.vote_average.toFixed(1)}</span>
                <span className="text-gray-500">({show.vote_count.toLocaleString()})</span>
              </div>
              {show.status && (
                <span className={`px-2 py-0.5 rounded text-xs font-medium ${show.status === 'Ended' ? 'bg-gray-700 text-gray-300' : 'bg-green-900/50 text-green-400 border border-green-700/50'}`}>
                  {show.status}
                </span>
              )}
            </div>

            <div className="flex flex-wrap gap-2 mb-5">
              {show.genres?.map((g) => (
                <span key={g.id} className="text-xs font-medium px-3 py-1 rounded-full border border-white/15 text-gray-300">
                  {g.name}
                </span>
              ))}
            </div>

            <p className="text-gray-300 leading-relaxed mb-6 max-w-2xl">{show.overview}</p>

            <div className="flex flex-wrap gap-3">
              <Link
                href={`/watch/tv/${show.id}?season=1&episode=1`}
                className="flex items-center gap-2 bg-[#e50914] hover:bg-[#b20710] text-white font-bold px-6 py-3 rounded-lg transition-all hover:-translate-y-0.5 shadow-lg shadow-[#e50914]/30"
              >
                <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24"><path d="M8 5v14l11-7z" /></svg>
                Watch S1 E1
              </Link>
              {trailer && <TrailerModal videoKey={trailer.key} />}
              <FavoriteButton
                id={show.id}
                mediaType="tv"
                title={show.name}
                posterPath={show.poster_path}
                voteAverage={show.vote_average}
              />
            </div>
          </div>
        </div>

        {/* Seasons */}
        {seasons.length > 0 && (
          <section className="mt-12">
            <h2 className="text-xl font-bold mb-4">Seasons</h2>
            <div className="flex gap-3 overflow-x-auto scrollbar-hide pb-2">
              {seasons.map((season) => {
                const seasonPoster = tmdbImage(season.poster_path, 'w342');
                return (
                  <Link
                    key={season.id}
                    href={`/watch/tv/${show.id}?season=${season.season_number}&episode=1`}
                    className="flex-shrink-0 w-32 group"
                  >
                    <div className="aspect-[2/3] rounded-lg overflow-hidden bg-[#222] relative mb-2">
                      {seasonPoster ? (
                        <Image src={seasonPoster} alt={season.name} fill sizes="128px" className="object-cover group-hover:scale-105 transition-transform duration-300" />
                      ) : (
                        <div className="absolute inset-0 flex items-center justify-center text-gray-600 text-xs">No Image</div>
                      )}
                    </div>
                    <p className="text-xs font-semibold text-white truncate">{season.name}</p>
                    <p className="text-xs text-gray-500">{season.episode_count} episodes</p>
                  </Link>
                );
              })}
            </div>
          </section>
        )}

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

        {/* Recommendations */}
        {show.recommendations?.results?.length > 0 && (
          <MediaRow
            title="More Like This"
            items={show.recommendations.results.slice(0, 12)}
            mediaType="tv"
          />
        )}
      </div>
    </div>
  );
}

export default async function TVPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return (
    <Suspense fallback={<SkeletonDetailPage />}>
      <TVContent id={Number(id)} />
    </Suspense>
  );
}

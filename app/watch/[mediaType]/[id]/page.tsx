export const dynamic = 'force-dynamic';
import { Suspense } from 'react';
import { getMovieDetail, getTVDetail, getSeasonDetail } from '@/lib/tmdb';
import VideoPlayerClient from '@/components/player/VideoPlayerClient';
import type { Metadata } from 'next';

export async function generateMetadata({
  params,
}: {
  params: Promise<{ mediaType: string; id: string }>;
}): Promise<Metadata> {
  const { mediaType, id } = await params;
  try {
    const detail = mediaType === 'movie'
      ? await getMovieDetail(Number(id))
      : await getTVDetail(Number(id));
    const title = 'title' in detail ? detail.title : detail.name;
    return { title: `Watch ${title} — StreamVault` };
  } catch {
    return { title: 'Watch — StreamVault' };
  }
}

async function PlayerData({
  mediaType,
  id,
  season,
  episode,
}: {
  mediaType: string;
  id: number;
  season: number;
  episode: number;
}) {
  const isMovie = mediaType === 'movie';

  const detail = isMovie
    ? await getMovieDetail(id)
    : await getTVDetail(id);

  const title = 'title' in detail ? detail.title : detail.name;
  const poster = detail.poster_path;

  let seasonData = null;
  let episodes = null;
  let seasons = null;

  if (!isMovie && 'seasons' in detail) {
    seasons = detail.seasons?.filter((s) => s.season_number > 0) ?? [];
    try {
      seasonData = await getSeasonDetail(id, season);
      episodes = seasonData.episodes ?? [];
    } catch {}
  }

  return (
    <VideoPlayerClient
      mediaId={id}
      mediaType={mediaType as 'movie' | 'tv'}
      title={title}
      poster={poster}
      seasons={seasons}
      episodes={episodes}
      currentSeason={season}
      currentEpisode={episode}
    />
  );
}

export default async function WatchPage({
  params,
  searchParams,
}: {
  params: Promise<{ mediaType: string; id: string }>;
  searchParams: Promise<{ season?: string; episode?: string }>;
}) {
  const { mediaType, id } = await params;
  const sp = await searchParams;
  const season = Number(sp.season) || 1;
  const episode = Number(sp.episode) || 1;

  return (
    <div className="min-h-screen bg-black pt-16">
      <Suspense fallback={
        <div className="flex items-center justify-center h-[80vh]">
          <div className="flex flex-col items-center gap-4">
            <div className="w-12 h-12 border-4 border-[#e50914] border-t-transparent rounded-full animate-spin" />
            <p className="text-gray-400 text-sm">Loading player...</p>
          </div>
        </div>
      }>
        <PlayerData
          mediaType={mediaType}
          id={Number(id)}
          season={season}
          episode={episode}
        />
      </Suspense>
    </div>
  );
}

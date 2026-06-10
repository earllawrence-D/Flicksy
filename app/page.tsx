export const dynamic = 'force-dynamic';
import { Suspense } from 'react';
import {
  getTrendingMovies,
  getTrendingTV,
  getPopularMovies,
  getTopRatedTV,
  getNowPlayingMovies,
} from '@/lib/tmdb';
import HeroBanner from '@/components/home/HeroBanner';
import MediaRow from '@/components/media/MediaRow';
import { SkeletonRow, SkeletonHero } from '@/components/ui/Skeleton';
import ContinueWatching from '@/components/home/ContinueWatching';
import WatchlistRow from '@/components/home/WatchlistRow';

async function HeroSection() {
  const trending = await getTrendingMovies();
  return <HeroBanner items={trending.results.slice(0, 5)} mediaType="movie" />;
}

async function MoviesSection() {
  const [trending, nowPlaying, popular] = await Promise.all([
    getTrendingMovies(),
    getNowPlayingMovies(),
    getPopularMovies(),
  ]);
  return (
    <>
      <MediaRow
        title="🔥 Trending Movies"
        items={trending.results}
        mediaType="movie"
        viewAllHref="/search?type=movie&sort=trending"
      />
      <MediaRow
        title="🎬 Now Playing"
        items={nowPlaying.results}
        mediaType="movie"
        showBackdrop
      />
      <MediaRow
        title="⭐ Popular Movies"
        items={popular.results}
        mediaType="movie"
        viewAllHref="/search?type=movie&sort=popular"
      />
    </>
  );
}

async function TVSection() {
  const [trending, topRated] = await Promise.all([
    getTrendingTV(),
    getTopRatedTV(),
  ]);
  return (
    <>
      <MediaRow
        title="📺 Trending TV Shows"
        items={trending.results}
        mediaType="tv"
        viewAllHref="/search?type=tv&sort=trending"
      />
      <MediaRow
        title="🏆 Top Rated Series"
        items={topRated.results}
        mediaType="tv"
        showBackdrop
      />
    </>
  );
}

export default function HomePage() {
  return (
    <div className="min-h-screen">
      {/* Hero */}
      <Suspense fallback={<SkeletonHero />}>
        <HeroSection />
      </Suspense>

      <div className="max-w-[1400px] mx-auto">
        {/* Continue Watching & Favorites (client) */}
        <ContinueWatching />
        <WatchlistRow />

        {/* Movies */}
        <Suspense fallback={<><SkeletonRow /><SkeletonRow wide /><SkeletonRow /></>}>
          <MoviesSection />
        </Suspense>

        {/* TV Shows */}
        <Suspense fallback={<><SkeletonRow /><SkeletonRow wide /></>}>
          <TVSection />
        </Suspense>
      </div>

      {/* Footer */}
      <footer className="mt-16 py-8 border-t border-white/5 text-center text-gray-600 text-sm">
        <p>StreamVault — Powered by TMDB. Not for commercial use.</p>
      </footer>
    </div>
  );
}

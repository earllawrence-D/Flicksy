'use client';

import { useWatchHistory } from '@/hooks/useStorage';
import MediaCard from '@/components/media/MediaCard';

export default function ContinueWatching() {
  const { history } = useWatchHistory();
  if (history.length === 0) return null;

  return (
    <section className="py-6">
      <div className="flex items-center justify-between mb-4 px-4 md:px-8">
        <h2 className="text-lg md:text-xl font-bold text-white flex items-center gap-2">
          <span className="text-[#e50914]">▶</span> Continue Watching
        </h2>
      </div>
      <div className="flex gap-3 overflow-x-auto scrollbar-hide px-4 md:px-8 pb-2">
        {history.slice(0, 10).map((item) => (
          <div key={`${item.mediaType}-${item.id}`} className="flex-shrink-0 w-36 md:w-44">
            <div className="relative">
              <MediaCard
                id={item.id}
                mediaType={item.mediaType}
                title={item.title}
                posterPath={item.posterPath}
                voteAverage={undefined}
              />
              {/* Progress bar */}
              {item.progress !== undefined && item.progress > 0 && (
                <div className="absolute bottom-[52px] left-0 right-0 h-0.5 bg-white/20">
                  <div
                    className="h-full bg-[#e50914] transition-all"
                    style={{ width: `${Math.min(item.progress * 100, 100)}%` }}
                  />
                </div>
              )}
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}

'use client';

import { useState, useCallback, useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
import Image from 'next/image';
import { tmdbImage } from '@/lib/tmdb';
import { useWatchHistory } from '@/hooks/useStorage';
import type { Season, Episode, MediaType } from '@/types/tmdb';

// ─── Types ────────────────────────────────────────────────────────────────────

interface Props {
  mediaId: number;
  mediaType: MediaType;
  title: string;
  poster: string | null;
  seasons: Season[] | null;
  episodes: Episode[] | null;
  currentSeason: number;
  currentEpisode: number;
}

interface Source {
  name: string;
  getUrl: (type: string, id: number, season: number, episode: number) => string;
}

// ─── Constants ────────────────────────────────────────────────────────────────

// How long to wait before deciding a source has "failed" and auto-switching
const FALLBACK_TIMEOUT_MS = 8000;

const SOURCES: Source[] = [
  {
    name: 'Server 1',
    getUrl: (type, id, s, e) =>
      type === 'tv'
        ? `https://autoembed.co/tv/tmdb/${id}-${s}-${e}`
        : `https://autoembed.co/movie/tmdb/${id}`,
  },
  {
    name: 'Server 2',
    getUrl: (type, id, s, e) =>
      type === 'tv'
        ? `https://www.2embed.cc/embedtv/${id}&s=${s}&e=${e}`
        : `https://www.2embed.cc/embed/${id}`,
  },
];

// ─── Sub-components ───────────────────────────────────────────────────────────

function Toast({ message }: { message: string }) {
  return (
    <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 z-20 pointer-events-none">
      <div className="bg-black/80 backdrop-blur-sm text-white text-sm font-semibold px-4 py-2 rounded-lg animate-fade-in">
        {message}
      </div>
    </div>
  );
}

// ─── IframePlayer ─────────────────────────────────────────────────────────────

interface IframePlayerProps {
  embedUrl: string;
  iframeKey: number;
  onFailed: () => void;
}

function IframePlayer({ embedUrl, iframeKey, onFailed }: IframePlayerProps) {
  const [shieldActive, setShieldActive] = useState(true);
  const shieldTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const fallbackTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const didLoad = useRef(false);

  // Reset on source change
  useEffect(() => {
    didLoad.current = false;
    setShieldActive(true);

    clearTimeout(shieldTimer.current);
    clearTimeout(fallbackTimer.current);

    // Click shield: absorbs first tap that triggers ad popups
    shieldTimer.current = setTimeout(() => setShieldActive(false), 1200);

    // Auto-fallback: if iframe hasn't fired onLoad in time, try next server
    fallbackTimer.current = setTimeout(() => {
      if (!didLoad.current) {
        onFailed();
      }
    }, FALLBACK_TIMEOUT_MS);

    return () => {
      clearTimeout(shieldTimer.current);
      clearTimeout(fallbackTimer.current);
    };
  }, [iframeKey, onFailed]);

  // Popup blocker: override window.open to swallow ad tabs
  useEffect(() => {
    const origOpen = window.open.bind(window);
    window.open = (...args) => {
      const url = args[0] ? String(args[0]) : '';
      if (!url || url === 'about:blank' || url.startsWith(window.location.origin)) {
        return origOpen(...args);
      }
      console.warn('[popup blocker] blocked:', url);
      return null;
    };
    return () => {
      window.open = origOpen;
    };
  }, []);

  const handleLoad = useCallback(() => {
    didLoad.current = true;
    clearTimeout(fallbackTimer.current);
  }, []);

  const handleError = useCallback(() => {
    didLoad.current = false;
    clearTimeout(fallbackTimer.current);
    onFailed();
  }, [onFailed]);

  return (
    <div className="absolute inset-0">
      <iframe
        key={iframeKey}
        src={embedUrl}
        className="absolute inset-0 w-full h-full"
        allowFullScreen
        allow="autoplay; fullscreen; picture-in-picture; encrypted-media"
        referrerPolicy="no-referrer"
        onLoad={handleLoad}
        onError={handleError}
      />

      {/* Transparent click shield */}
      {shieldActive && (
        <div
          className="absolute inset-0 z-10 cursor-pointer"
          onClick={() => {
            clearTimeout(shieldTimer.current);
            setShieldActive(false);
          }}
        />
      )}
    </div>
  );
}

// ─── Main Component ───────────────────────────────────────────────────────────

export default function VideoPlayerClient({
  mediaId,
  mediaType,
  title,
  poster,
  seasons,
  episodes,
  currentSeason,
  currentEpisode,
}: Props) {
  const [selectedSeason, setSelectedSeason] = useState(currentSeason);
  const [sourceIndex, setSourceIndex] = useState(0);
  const [iframeKey, setIframeKey] = useState(0);
  const [toast, setToast] = useState<string | null>(null);
  const [volume, setVolume] = useState(100);
  const [isPlaying, setIsPlaying] = useState(false);
  // Track which sources have already been tried & failed for this media
  const [failedSources, setFailedSources] = useState<Set<number>>(new Set());

  const toastTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const playerRef = useRef<HTMLDivElement>(null);

  const router = useRouter();
  const { addToHistory } = useWatchHistory();

  const currentEp = episodes?.find((e) => e.episode_number === currentEpisode);
  const displayTitle =
    mediaType === 'tv' && currentEp
      ? `${title} — S${currentSeason}:E${currentEpisode} "${currentEp.name}"`
      : title;

  const embedUrl = SOURCES[sourceIndex].getUrl(mediaType, mediaId, currentSeason, currentEpisode);

  // ── Watch history ──────────────────────────────────────────────────────────

  useEffect(() => {
    addToHistory({
      id: mediaId,
      mediaType,
      title,
      posterPath: poster,
      season: currentSeason,
      episode: currentEpisode,
    });
  }, [mediaId, mediaType, title, poster, currentSeason, currentEpisode, addToHistory]);

  // ── Reset state when media changes ────────────────────────────────────────

  useEffect(() => {
    setIsPlaying(false);
    setSourceIndex(0);
    setFailedSources(new Set());
    setIframeKey((k) => k + 1);
  }, [mediaId, currentSeason, currentEpisode]);

  // ── Helpers ────────────────────────────────────────────────────────────────

  const showToast = useCallback((msg: string) => {
    setToast(msg);
    clearTimeout(toastTimer.current);
    toastTimer.current = setTimeout(() => setToast(null), 2000);
  }, []);

  // Auto-fallback: called by IframePlayer when a source times out or errors
  const handleSourceFailed = useCallback(() => {
    setFailedSources((prev) => {
      const next = new Set(prev);
      next.add(sourceIndex);
      return next;
    });

    // Find next source that hasn't failed
    const nextIndex = SOURCES.findIndex((_, i) => i > sourceIndex && !failedSources.has(i));
    if (nextIndex !== -1) {
      showToast(`⚠️ ${SOURCES[sourceIndex].name} failed — trying ${SOURCES[nextIndex].name}…`);
      setSourceIndex(nextIndex);
      setIframeKey((k) => k + 1);
    } else {
      showToast('⚠️ All servers failed. Try again later.');
    }
  }, [sourceIndex, failedSources, showToast]);

  const switchSource = useCallback((index: number) => {
    setSourceIndex(index);
    setIframeKey((k) => k + 1);
    // Reset failed list when user manually picks a server
    setFailedSources(new Set());
  }, []);

  const handleNextEpisode = useCallback(() => {
    if (mediaType !== 'tv' || !episodes) return;
    const nextEp = episodes.find((e) => e.episode_number === currentEpisode + 1);
    if (nextEp) {
      router.push(`/watch/tv/${mediaId}?season=${currentSeason}&episode=${nextEp.episode_number}`);
    }
  }, [mediaType, episodes, currentEpisode, router, mediaId, currentSeason]);

  const handlePlay = useCallback(() => {
    setIsPlaying(true);
  }, []);

  // ── Keyboard controls ──────────────────────────────────────────────────────

  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement).tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;

      switch (e.code) {
        case 'Space':
          e.preventDefault();
          showToast('▶ / ⏸ — click inside player first');
          playerRef.current?.querySelector('iframe')?.focus();
          break;
        case 'ArrowRight':
          e.preventDefault();
          showToast('⏩ +10s — click inside player first');
          break;
        case 'ArrowLeft':
          e.preventDefault();
          showToast('⏪ -10s — click inside player first');
          break;
        case 'ArrowUp':
          e.preventDefault();
          setVolume((v) => {
            const next = Math.min(v + 10, 100);
            showToast(`🔊 Volume ${next}%`);
            return next;
          });
          break;
        case 'ArrowDown':
          e.preventDefault();
          setVolume((v) => {
            const next = Math.max(v - 10, 0);
            showToast(next === 0 ? '🔇 Muted' : `🔉 Volume ${next}%`);
            return next;
          });
          break;
        case 'KeyM':
          e.preventDefault();
          setVolume((v) => {
            const next = v === 0 ? 100 : 0;
            showToast(next === 0 ? '🔇 Muted' : '🔊 Unmuted');
            return next;
          });
          break;
        case 'KeyN':
          if (mediaType === 'tv') {
            e.preventDefault();
            handleNextEpisode();
            showToast('⏭ Next Episode');
          }
          break;
      }
    };

    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [showToast, handleNextEpisode, mediaType]);

  // ── Render ─────────────────────────────────────────────────────────────────

  return (
    <div className="flex flex-col min-h-screen bg-black">
      {/* Player */}
      <div
        ref={playerRef}
        className="relative w-full bg-black"
        style={{ aspectRatio: '16/9', maxHeight: 'calc(100vh - 64px)' }}
        tabIndex={0}
      >
        {toast && <Toast message={toast} />}

        {/* Top bar */}
        <div className="absolute top-0 left-0 right-0 z-10 flex items-center justify-between px-4 py-3 bg-gradient-to-b from-black/80 to-transparent pointer-events-none">
          <h2 className="text-white font-semibold text-sm truncate max-w-[60%] text-shadow">
            {displayTitle}
          </h2>
          <div className="flex items-center gap-2 pointer-events-auto">
            {mediaType === 'tv' && episodes && (
              <button
                onClick={handleNextEpisode}
                className="flex items-center gap-1 text-xs font-medium text-white/80 hover:text-white bg-white/10 hover:bg-white/20 px-3 py-1.5 rounded-lg transition-all"
                title="Next Episode (N)"
              >
                Next
                <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M6 18l8.5-6L6 6v12zM16 6v12h2V6h-2z" />
                </svg>
              </button>
            )}
          </div>
        </div>

        {/* Play gate */}
        {!isPlaying ? (
          <div className="absolute inset-0 flex flex-col items-center justify-center z-10">
            {poster && (
              <Image
                src={tmdbImage(poster, 'w500') || ''}
                alt={title}
                fill
                className="object-cover opacity-30"
                sizes="100vw"
                priority
              />
            )}
            <button
              onClick={handlePlay}
              className="relative z-10 flex items-center justify-center w-20 h-20 rounded-full bg-[#e50914] hover:bg-[#f40612] transition-colors shadow-2xl"
              aria-label="Play"
            >
              <svg className="w-8 h-8 text-white translate-x-0.5" fill="currentColor" viewBox="0 0 24 24">
                <path d="M8 5v14l11-7z" />
              </svg>
            </button>
            <p className="relative z-10 mt-4 text-white/60 text-sm">Click to play</p>
          </div>
        ) : (
          <IframePlayer
            embedUrl={embedUrl}
            iframeKey={iframeKey}
            onFailed={handleSourceFailed}
          />
        )}
      </div>

      {/* Keyboard shortcuts */}
      <div className="bg-[#111] border-t border-white/5 px-4 md:px-8 py-2 flex items-center gap-4 overflow-x-auto scrollbar-hide">
        <span className="text-xs text-gray-600 flex-shrink-0 font-medium">Shortcuts:</span>
        {[
          { key: 'Space', label: 'Play/Pause*' },
          { key: '←→', label: 'Seek*' },
          { key: '↑↓', label: 'Volume' },
          { key: 'M', label: 'Mute' },
          ...(mediaType === 'tv' ? [{ key: 'N', label: 'Next Ep' }] : []),
        ].map(({ key, label }) => (
          <div key={key} className="flex items-center gap-1.5 flex-shrink-0">
            <kbd className="text-xs bg-white/10 text-gray-300 px-1.5 py-0.5 rounded font-mono">{key}</kbd>
            <span className="text-xs text-gray-600">{label}</span>
          </div>
        ))}
        <span className="text-xs text-gray-700 flex-shrink-0">*click player first</span>
      </div>

      {/* Source switcher */}
      <div className="bg-[#1a1a1a] border-t border-white/5 px-4 md:px-8 py-3 flex items-center gap-3 flex-wrap">
        <span className="text-xs text-gray-500 font-medium flex-shrink-0">
          Switch server:
        </span>
        <div className="flex gap-2 flex-wrap">
          {SOURCES.map((source, i) => (
            <button
              key={i}
              onClick={() => switchSource(i)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
                i === sourceIndex
                  ? 'bg-[#e50914] text-white'
                  : failedSources.has(i)
                  ? 'bg-white/5 text-gray-600 line-through cursor-not-allowed'
                  : 'bg-white/10 text-gray-400 hover:bg-white/20 hover:text-white'
              }`}
              title={failedSources.has(i) ? 'This server failed' : undefined}
            >
              {source.name}
            </button>
          ))}
        </div>
      </div>

      {/* Episode selector (TV only) */}
      {mediaType === 'tv' && seasons && episodes && (
        <div className="bg-[#141414] border-t border-white/5">
          <div className="max-w-[1400px] mx-auto px-4 md:px-8 py-4">
            {/* Season tabs */}
            <div className="flex items-center gap-3 mb-4 overflow-x-auto scrollbar-hide">
              <span className="text-sm font-semibold text-gray-400 flex-shrink-0">Season:</span>
              {seasons.map((s) => (
                <button
                  key={s.season_number}
                  onClick={() => {
                    setSelectedSeason(s.season_number);
                    router.push(`/watch/tv/${mediaId}?season=${s.season_number}&episode=1`);
                  }}
                  className={`flex-shrink-0 px-3 py-1.5 rounded-lg text-sm font-medium transition-all ${
                    s.season_number === selectedSeason
                      ? 'bg-[#e50914] text-white'
                      : 'bg-white/10 text-gray-400 hover:bg-white/20 hover:text-white'
                  }`}
                >
                  S{s.season_number}
                </button>
              ))}
            </div>

            {/* Episode grid */}
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-3">
              {episodes.map((ep) => (
                <button
                  key={ep.episode_number}
                  onClick={() =>
                    router.push(
                      `/watch/tv/${mediaId}?season=${selectedSeason}&episode=${ep.episode_number}`
                    )
                  }
                  className={`rounded-lg overflow-hidden text-left transition-all hover:ring-2 hover:ring-[#e50914]/50 ${
                    ep.episode_number === currentEpisode && currentSeason === selectedSeason
                      ? 'ring-2 ring-[#e50914]'
                      : ''
                  }`}
                >
                  <div className="aspect-video bg-[#222] relative">
                    {ep.still_path ? (
                      <Image
                        src={tmdbImage(ep.still_path, 'w300') || ''}
                        alt={ep.name}
                        fill
                        sizes="200px"
                        className="object-cover"
                      />
                    ) : (
                      <div className="absolute inset-0 flex items-center justify-center text-gray-600 text-xs">
                        E{ep.episode_number}
                      </div>
                    )}
                    {ep.episode_number === currentEpisode && currentSeason === selectedSeason && (
                      <div className="absolute inset-0 bg-[#e50914]/20 flex items-center justify-center">
                        <div className="w-8 h-8 rounded-full bg-[#e50914] flex items-center justify-center">
                          <svg
                            className="w-4 h-4 text-white translate-x-0.5"
                            fill="currentColor"
                            viewBox="0 0 24 24"
                          >
                            <path d="M8 5v14l11-7z" />
                          </svg>
                        </div>
                      </div>
                    )}
                  </div>
                  <div className="p-2 bg-[#1a1a1a]">
                    <p className="text-xs text-gray-400">E{ep.episode_number}</p>
                    <p className="text-xs font-medium text-white truncate">{ep.name}</p>
                  </div>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
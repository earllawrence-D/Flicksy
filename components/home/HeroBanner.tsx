'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useState, useEffect } from 'react';
import { tmdbImage } from '@/lib/tmdb';
import type { Movie, TVShow } from '@/types/tmdb';

type HeroItem = Movie | TVShow;

function isMovie(item: HeroItem): item is Movie {
  return 'title' in item;
}

interface HeroBannerProps {
  items: HeroItem[];
  mediaType: 'movie' | 'tv';
}

export default function HeroBanner({ items, mediaType }: HeroBannerProps) {
  const [current, setCurrent] = useState(0);
  const [fading, setFading] = useState(false);
  const featured = items.slice(0, 5);

  useEffect(() => {
    const interval = setInterval(() => {
      setFading(true);
      setTimeout(() => {
        setCurrent((c) => (c + 1) % featured.length);
        setFading(false);
      }, 400);
    }, 7000);
    return () => clearInterval(interval);
  }, [featured.length]);

  const item = featured[current];
  if (!item) return null;

  const title = isMovie(item) ? item.title : item.name;
  const date = isMovie(item) ? item.release_date : item.first_air_date;
  const backdrop = tmdbImage(item.backdrop_path, 'original');
  const href = `/${mediaType}/${item.id}`;

  return (
    <div className="relative w-full h-[80vh] min-h-[540px] max-h-[800px] overflow-hidden">
      {/* Backdrop */}
      <div className={`absolute inset-0 transition-opacity duration-400 ${fading ? 'opacity-0' : 'opacity-100'}`}>
        {backdrop ? (
          <Image
            src={backdrop}
            alt={title}
            fill
            priority
            sizes="100vw"
            className="object-cover object-top"
          />
        ) : (
          <div className="absolute inset-0 bg-gradient-to-br from-gray-900 to-black" />
        )}
        {/* Gradients */}
        <div className="absolute inset-0 bg-gradient-to-r from-black/90 via-black/50 to-transparent" />
        <div className="absolute inset-0 bg-gradient-to-t from-[#141414] via-transparent to-transparent" />
      </div>

      {/* Content */}
      <div className={`absolute bottom-0 left-0 right-0 pb-16 pt-8 px-6 md:px-16 max-w-3xl transition-all duration-400 ${fading ? 'opacity-0 translate-y-2' : 'opacity-100 translate-y-0'}`}>
        {/* Badge */}
        <div className="flex items-center gap-3 mb-3">
          <span className="text-xs font-bold uppercase tracking-widest text-[#e50914] bg-[#e50914]/10 border border-[#e50914]/30 px-2 py-0.5 rounded">
            {mediaType === 'movie' ? 'Featured Film' : 'Featured Series'}
          </span>
          {date && (
            <span className="text-xs text-gray-400">{date.slice(0, 4)}</span>
          )}
        </div>

        {/* Title */}
        <h1 className="text-4xl md:text-6xl font-black text-white leading-tight mb-3 text-shadow tracking-tight">
          {title}
        </h1>

        {/* Rating & metadata */}
        <div className="flex items-center gap-4 mb-4">
          <div className="flex items-center gap-1.5">
            <svg className="w-4 h-4 text-yellow-400" fill="currentColor" viewBox="0 0 24 24">
              <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" />
            </svg>
            <span className="text-sm font-semibold text-white">{item.vote_average.toFixed(1)}</span>
          </div>
          <span className="text-gray-400 text-sm">{item.vote_count.toLocaleString()} votes</span>
        </div>

        {/* Overview */}
        <p className="text-gray-300 text-sm md:text-base leading-relaxed line-clamp-3 max-w-xl mb-6 text-shadow">
          {item.overview}
        </p>

        {/* CTA Buttons */}
        <div className="flex flex-wrap items-center gap-3">
          <Link
            href={`/watch/${mediaType}/${item.id}`}
            className="flex items-center gap-2 bg-[#e50914] hover:bg-[#b20710] text-white font-bold px-6 py-3 rounded-lg transition-all duration-200 shadow-lg shadow-[#e50914]/30 hover:shadow-[#e50914]/50 hover:-translate-y-0.5"
          >
            <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
              <path d="M8 5v14l11-7z" />
            </svg>
            Watch Now
          </Link>
          <Link
            href={href}
            className="flex items-center gap-2 glass text-white font-semibold px-6 py-3 rounded-lg transition-all duration-200 hover:bg-white/15 hover:-translate-y-0.5"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            More Info
          </Link>
        </div>
      </div>

      {/* Dot indicators */}
      <div className="absolute bottom-6 right-8 flex gap-2">
        {featured.map((_, i) => (
          <button
            key={i}
            onClick={() => { setFading(true); setTimeout(() => { setCurrent(i); setFading(false); }, 300); }}
            className={`h-1 rounded-full transition-all duration-300 ${i === current ? 'w-6 bg-[#e50914]' : 'w-2 bg-white/30 hover:bg-white/60'}`}
            aria-label={`Slide ${i + 1}`}
          />
        ))}
      </div>
    </div>
  );
}

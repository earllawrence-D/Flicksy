'use client';

import Link from 'next/link';
import Image from 'next/image';
import { useState } from 'react';
import { tmdbImage } from '@/lib/tmdb';
import type { MediaType } from '@/types/tmdb';

interface MediaCardProps {
  id: number;
  mediaType: MediaType;
  title: string;
  posterPath: string | null;
  backdropPath?: string | null;
  voteAverage?: number;
  releaseDate?: string;
  overview?: string;
  showBackdrop?: boolean;
}

export default function MediaCard({
  id,
  mediaType,
  title,
  posterPath,
  backdropPath,
  voteAverage,
  releaseDate,
  overview,
  showBackdrop = false,
}: MediaCardProps) {
  const [imgError, setImgError] = useState(false);
  const imgSrc = showBackdrop
    ? tmdbImage(backdropPath ?? null, 'w780') || tmdbImage(posterPath, 'w342')
    : tmdbImage(posterPath, 'w342');

  const year = releaseDate ? releaseDate.slice(0, 4) : '';
  const href = `/${mediaType}/${id}`;

  return (
    <Link href={href} className="group relative block rounded-xl overflow-hidden bg-[#1a1a1a] cursor-pointer">
      {/* Image */}
      <div
        className={`relative overflow-hidden ${showBackdrop ? 'aspect-video' : 'aspect-[2/3]'} bg-[#222]`}
      >
        {imgSrc && !imgError ? (
          <Image
            src={imgSrc}
            alt={title}
            fill
            sizes={showBackdrop ? '(max-width:640px) 100vw, 50vw' : '(max-width:640px) 50vw, 200px'}
            className="object-cover transition-transform duration-500 group-hover:scale-110"
            onError={() => setImgError(true)}
          />
        ) : (
          <div className="absolute inset-0 flex items-center justify-center bg-[#222] text-gray-600">
            <svg className="w-12 h-12" fill="currentColor" viewBox="0 0 24 24">
              <path d="M18 3H6a3 3 0 00-3 3v12a3 3 0 003 3h12a3 3 0 003-3V6a3 3 0 00-3-3zm-8 12l-3-4 3-4v8zm4 0l3-4-3-4v8z" />
            </svg>
          </div>
        )}

        {/* Gradient overlay */}
        <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />

        {/* Play button */}
        <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-all duration-300 transform scale-75 group-hover:scale-100">
          <div className="w-14 h-14 rounded-full bg-[#e50914] flex items-center justify-center shadow-lg shadow-[#e50914]/40">
            <svg className="w-6 h-6 text-white translate-x-0.5" fill="currentColor" viewBox="0 0 24 24">
              <path d="M8 5v14l11-7z" />
            </svg>
          </div>
        </div>

        {/* Rating badge */}
        {voteAverage !== undefined && voteAverage > 0 && (
          <div className="absolute top-2 left-2 flex items-center gap-1 bg-black/70 backdrop-blur-sm rounded px-1.5 py-0.5">
            <svg className="w-3 h-3 text-yellow-400" fill="currentColor" viewBox="0 0 24 24">
              <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" />
            </svg>
            <span className="text-xs font-semibold text-white">{voteAverage.toFixed(1)}</span>
          </div>
        )}

        {/* Type badge */}
        <div className="absolute top-2 right-2 text-xs font-medium px-1.5 py-0.5 rounded bg-black/60 backdrop-blur-sm text-gray-300 uppercase tracking-wide">
          {mediaType === 'tv' ? 'TV' : 'Film'}
        </div>
      </div>

      {/* Info */}
      <div className="p-2.5">
        <h3 className="text-sm font-semibold text-white truncate leading-snug">{title}</h3>
        {year && <p className="text-xs text-gray-500 mt-0.5">{year}</p>}
        {overview && showBackdrop && (
          <p className="text-xs text-gray-400 mt-1.5 line-clamp-2 leading-relaxed">{overview}</p>
        )}
      </div>
    </Link>
  );
}

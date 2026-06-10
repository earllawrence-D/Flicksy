'use client';

import { useState, useRef, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Image from 'next/image';
import Link from 'next/link';
import { useDebounce } from '@/hooks/useStorage';
import { tmdbImage } from '@/lib/tmdb';
import type { SearchResult } from '@/types/tmdb';

export default function SearchBar() {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<SearchResult[]>([]);
  const [loading, setLoading] = useState(false);
  const [open, setOpen] = useState(false);
  const debouncedQuery = useDebounce(query, 350);
  const router = useRouter();
  const inputRef = useRef<HTMLInputElement>(null);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!debouncedQuery.trim()) {
      setResults([]);
      setOpen(false);
      return;
    }
    setLoading(true);
    fetch(`/api/search?q=${encodeURIComponent(debouncedQuery)}`)
      .then((r) => r.json())
      .then((data) => {
        setResults(data.results?.slice(0, 6) ?? []);
        setOpen(true);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [debouncedQuery]);

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(e.target as Node) &&
        !inputRef.current?.contains(e.target as Node)
      ) {
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (query.trim()) {
      router.push(`/search?q=${encodeURIComponent(query.trim())}`);
      setOpen(false);
      setQuery('');
      inputRef.current?.blur();
    }
  };

  return (
    <div className="relative">
      <form onSubmit={handleSubmit}>
        <div className="relative flex items-center">
          <svg className="absolute left-3 w-4 h-4 text-gray-400 pointer-events-none" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
          </svg>
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onFocus={() => results.length > 0 && setOpen(true)}
            placeholder="Search movies, shows..."
            className="w-full bg-white/10 border border-white/10 rounded-lg pl-9 pr-4 py-2 text-sm text-white placeholder-gray-500 focus:outline-none focus:border-[#e50914]/60 focus:bg-white/15 transition-all"
          />
          {loading && (
            <div className="absolute right-3 w-4 h-4 border-2 border-[#e50914] border-t-transparent rounded-full animate-spin" />
          )}
        </div>
      </form>

      {/* Dropdown */}
      {open && results.length > 0 && (
        <div
          ref={dropdownRef}
          className="absolute top-full mt-2 left-0 right-0 glass rounded-xl overflow-hidden z-50 shadow-2xl animate-scale-in"
        >
          {results.map((item) => {
            const title = item.title || item.name || '';
            const year = (item.release_date || item.first_air_date || '').slice(0, 4);
            const href = `/${item.media_type}/${item.id}`;
            const poster = tmdbImage(item.poster_path, 'w92');

            return (
              <Link
                key={`${item.media_type}-${item.id}`}
                href={href}
                onClick={() => { setOpen(false); setQuery(''); }}
                className="flex items-center gap-3 px-3 py-2.5 hover:bg-white/10 transition-colors"
              >
                <div className="w-9 h-12 rounded bg-white/5 flex-shrink-0 overflow-hidden">
                  {poster ? (
                    <Image src={poster} alt={title} width={36} height={48} className="object-cover w-full h-full" />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-gray-600">
                      <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
                        <path d="M18 3H6a3 3 0 00-3 3v12a3 3 0 003 3h12a3 3 0 003-3V6a3 3 0 00-3-3z" />
                      </svg>
                    </div>
                  )}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-white truncate">{title}</p>
                  <p className="text-xs text-gray-400">
                    {item.media_type === 'movie' ? 'Movie' : 'TV Show'} {year && `· ${year}`}
                  </p>
                </div>
                {item.vote_average > 0 && (
                  <span className="text-xs text-yellow-400 font-medium flex-shrink-0">
                    ★ {item.vote_average.toFixed(1)}
                  </span>
                )}
              </Link>
            );
          })}
          <Link
            href={`/search?q=${encodeURIComponent(query)}`}
            onClick={() => { setOpen(false); setQuery(''); }}
            className="block px-3 py-2.5 text-center text-sm text-[#e50914] hover:bg-white/5 border-t border-white/10 transition-colors"
          >
            See all results for "{query}"
          </Link>
        </div>
      )}
    </div>
  );
}

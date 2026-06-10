'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import SearchBar from '@/components/search/SearchBar';

export default function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <nav
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
        scrolled ? 'bg-[#141414]/95 backdrop-blur-md shadow-lg shadow-black/40' : 'bg-gradient-to-b from-black/70 to-transparent'
      }`}
    >
      <div className="max-w-[1400px] mx-auto px-4 md:px-8 h-16 flex items-center gap-6">
        {/* Logo */}
        <Link href="/" className="flex-shrink-0">
          <span className="text-2xl font-black tracking-tight">
            <span className="text-[#e50914]">Flick</span>
            <span className="text-white">sy</span>
          </span>
        </Link>

        {/* Nav Links */}
        <div className="hidden md:flex items-center gap-6 text-sm font-medium text-gray-300">
          <Link href="/" className="hover:text-white transition-colors">Home</Link>
          <Link href="/search?type=movie" className="hover:text-white transition-colors">Movies</Link>
          <Link href="/search?type=tv" className="hover:text-white transition-colors">TV Shows</Link>
          <Link href="/watchlist" className="hover:text-white transition-colors">My List</Link>
        </div>

        {/* Search */}
        <div className="flex-1 max-w-sm ml-auto">
          <SearchBar />
        </div>

        {/* Mobile menu toggle */}
        <button
          className="md:hidden p-2 text-gray-300 hover:text-white"
          onClick={() => setMenuOpen(!menuOpen)}
          aria-label="Toggle menu"
        >
          <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            {menuOpen ? (
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            ) : (
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
            )}
          </svg>
        </button>
      </div>

      {/* Mobile menu */}
      {menuOpen && (
        <div className="md:hidden bg-[#1a1a1a] border-t border-white/10 px-4 py-4 flex flex-col gap-4 text-sm font-medium animate-fade-in">
          <Link href="/" onClick={() => setMenuOpen(false)} className="text-gray-300 hover:text-white">Home</Link>
          <Link href="/search?type=movie" onClick={() => setMenuOpen(false)} className="text-gray-300 hover:text-white">Movies</Link>
          <Link href="/search?type=tv" onClick={() => setMenuOpen(false)} className="text-gray-300 hover:text-white">TV Shows</Link>
          <Link href="/watchlist" onClick={() => setMenuOpen(false)} className="text-gray-300 hover:text-white">My List</Link>
        </div>
      )}
    </nav>
  );
}

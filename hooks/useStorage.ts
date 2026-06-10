'use client';

import { useState, useEffect, useCallback } from 'react';
import type { WatchHistoryItem, FavoriteItem, MediaType } from '@/types/tmdb';

const HISTORY_KEY = 'sv_watch_history';
const FAVORITES_KEY = 'sv_favorites';

function useLocalStorage<T>(key: string, initial: T) {
  const [value, setValue] = useState<T>(initial);

  useEffect(() => {
    try {
      const stored = localStorage.getItem(key);
      if (stored) setValue(JSON.parse(stored));
    } catch {}
  }, [key]);

  const set = useCallback(
    (next: T | ((prev: T) => T)) => {
      setValue((prev) => {
        const updated = typeof next === 'function' ? (next as (p: T) => T)(prev) : next;
        try { localStorage.setItem(key, JSON.stringify(updated)); } catch {}
        return updated;
      });
    },
    [key]
  );

  return [value, set] as const;
}

export function useWatchHistory() {
  const [history, setHistory] = useLocalStorage<WatchHistoryItem[]>(HISTORY_KEY, []);

  const addToHistory = useCallback(
    (item: Omit<WatchHistoryItem, 'watchedAt'>) => {
      setHistory((prev) => {
        const filtered = prev.filter((h) => !(h.id === item.id && h.mediaType === item.mediaType));
        return [{ ...item, watchedAt: Date.now() }, ...filtered].slice(0, 50);
      });
    },
    [setHistory]
  );

  const removeFromHistory = useCallback(
    (id: number, mediaType: MediaType) => {
      setHistory((prev) => prev.filter((h) => !(h.id === id && h.mediaType === mediaType)));
    },
    [setHistory]
  );

  const updateProgress = useCallback(
    (id: number, mediaType: MediaType, progress: number) => {
      setHistory((prev) =>
        prev.map((h) =>
          h.id === id && h.mediaType === mediaType ? { ...h, progress } : h
        )
      );
    },
    [setHistory]
  );

  const clearHistory = useCallback(() => setHistory([]), [setHistory]);

  return { history, addToHistory, removeFromHistory, updateProgress, clearHistory };
}

export function useFavorites() {
  const [favorites, setFavorites] = useLocalStorage<FavoriteItem[]>(FAVORITES_KEY, []);

  const addFavorite = useCallback(
    (item: Omit<FavoriteItem, 'addedAt'>) => {
      setFavorites((prev) => {
        if (prev.some((f) => f.id === item.id && f.mediaType === item.mediaType)) return prev;
        return [{ ...item, addedAt: Date.now() }, ...prev];
      });
    },
    [setFavorites]
  );

  const removeFavorite = useCallback(
    (id: number, mediaType: MediaType) => {
      setFavorites((prev) => prev.filter((f) => !(f.id === id && f.mediaType === mediaType)));
    },
    [setFavorites]
  );

  const isFavorite = useCallback(
    (id: number, mediaType: MediaType) =>
      favorites.some((f) => f.id === id && f.mediaType === mediaType),
    [favorites]
  );

  const toggleFavorite = useCallback(
    (item: Omit<FavoriteItem, 'addedAt'>) => {
      if (isFavorite(item.id, item.mediaType)) {
        removeFavorite(item.id, item.mediaType);
      } else {
        addFavorite(item);
      }
    },
    [isFavorite, addFavorite, removeFavorite]
  );

  return { favorites, addFavorite, removeFavorite, isFavorite, toggleFavorite };
}

export function useDebounce<T>(value: T, delay = 400): T {
  const [debounced, setDebounced] = useState(value);
  useEffect(() => {
    const t = setTimeout(() => setDebounced(value), delay);
    return () => clearTimeout(t);
  }, [value, delay]);
  return debounced;
}

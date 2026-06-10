import type {
  Movie,
  TVShow,
  MovieDetail,
  TVDetail,
  TMDBResponse,
  SearchResult,
  SeasonDetail,
} from '@/types/tmdb';

const BASE_URL = 'https://api.themoviedb.org/3';
const API_KEY = process.env.TMDB_API_KEY;

export const TMDB_IMAGE_BASE = 'https://image.tmdb.org/t/p';

export const tmdbImage = (path: string | null, size: string = 'original') =>
  path ? `${TMDB_IMAGE_BASE}/${size}${path}` : null;

async function tmdbFetch<T>(endpoint: string, params: Record<string, string> = {}): Promise<T> {
  if (!API_KEY) throw new Error('TMDB_API_KEY not set');

  const url = new URL(`${BASE_URL}${endpoint}`);
  url.searchParams.set('api_key', API_KEY);
  url.searchParams.set('language', 'en-US');
  Object.entries(params).forEach(([k, v]) => url.searchParams.set(k, v));

  const res = await fetch(url.toString(), {
    next: { revalidate: 3600 },
  });

  if (!res.ok) throw new Error(`TMDB error: ${res.status} ${endpoint}`);
  return res.json();
}

// Movies
export const getTrendingMovies = () =>
  tmdbFetch<TMDBResponse<Movie>>('/trending/movie/week');

export const getPopularMovies = () =>
  tmdbFetch<TMDBResponse<Movie>>('/movie/popular');

export const getTopRatedMovies = () =>
  tmdbFetch<TMDBResponse<Movie>>('/movie/top_rated');

export const getNowPlayingMovies = () =>
  tmdbFetch<TMDBResponse<Movie>>('/movie/now_playing');

export const getUpcomingMovies = () =>
  tmdbFetch<TMDBResponse<Movie>>('/movie/upcoming');

export const getMovieDetail = (id: number) =>
  tmdbFetch<MovieDetail>(`/movie/${id}`, {
    append_to_response: 'credits,videos,recommendations,similar',
  });

// TV Shows
export const getTrendingTV = () =>
  tmdbFetch<TMDBResponse<TVShow>>('/trending/tv/week');

export const getPopularTV = () =>
  tmdbFetch<TMDBResponse<TVShow>>('/tv/popular');

export const getTopRatedTV = () =>
  tmdbFetch<TMDBResponse<TVShow>>('/tv/top_rated');

export const getAiringTodayTV = () =>
  tmdbFetch<TMDBResponse<TVShow>>('/tv/airing_today');

export const getTVDetail = (id: number) =>
  tmdbFetch<TVDetail>(`/tv/${id}`, {
    append_to_response: 'credits,videos,recommendations,similar',
  });

export const getSeasonDetail = (tvId: number, seasonNumber: number) =>
  tmdbFetch<SeasonDetail>(`/tv/${tvId}/season/${seasonNumber}`);

// Search
export const searchMulti = (query: string, page = '1') =>
  tmdbFetch<TMDBResponse<SearchResult>>('/search/multi', { query, page });

export const searchMovies = (query: string) =>
  tmdbFetch<TMDBResponse<Movie>>('/search/movie', { query });

export const searchTV = (query: string) =>
  tmdbFetch<TMDBResponse<TVShow>>('/search/tv', { query });

// Genres
export const getMovieGenres = () =>
  tmdbFetch<{ genres: { id: number; name: string }[] }>('/genre/movie/list');

export const getTVGenres = () =>
  tmdbFetch<{ genres: { id: number; name: string }[] }>('/genre/tv/list');

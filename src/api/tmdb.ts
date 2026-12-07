import {
  TMDB_API_KEY,
  TMDB_BASE_URL,
  TMDB_IMAGE_BASE,
  TMDB_LANGUAGE,
  isTmdbConfigured,
} from '../config';
import type { Genre, Movie, PaginatedResponse } from '../types';

type QueryValue = string | number | boolean | undefined | null;

const buildQuery = (params: Record<string, QueryValue>): string => {
  const parts: string[] = [];
  Object.keys(params).forEach(key => {
    const value = params[key];
    if (value === undefined || value === null || value === '') {
      return;
    }
    parts.push(`${encodeURIComponent(key)}=${encodeURIComponent(String(value))}`);
  });
  return parts.join('&');
};

async function request<T>(
  path: string,
  params: Record<string, QueryValue> = {},
): Promise<T> {
  if (!isTmdbConfigured()) {
    throw new Error(
      'TMDB API key is not configured. Open src/config.ts and add your key.',
    );
  }

  const query = buildQuery({
    api_key: TMDB_API_KEY,
    language: TMDB_LANGUAGE,
    ...params,
  });
  const url = `${TMDB_BASE_URL}${path}?${query}`;

  const response = await fetch(url);
  if (!response.ok) {
    let message = `Request failed (${response.status})`;
    try {
      const body = await response.json();
      if (body && body.status_message) {
        message = body.status_message;
      }
    } catch {
      // Ignore JSON parse errors and keep the default message.
    }
    throw new Error(message);
  }

  return (await response.json()) as T;
}

export const imageUrl = (
  path: string | null | undefined,
  size: string = 'w500',
): string | null => {
  if (!path) {
    return null;
  }
  return `${TMDB_IMAGE_BASE}/${size}${path}`;
};

export const getTrending = (): Promise<PaginatedResponse<Movie>> =>
  request<PaginatedResponse<Movie>>('/trending/movie/week');

export const getPopular = (
  page: number = 1,
): Promise<PaginatedResponse<Movie>> =>
  request<PaginatedResponse<Movie>>('/movie/popular', { page });

export const getNowPlaying = (): Promise<PaginatedResponse<Movie>> =>
  request<PaginatedResponse<Movie>>('/movie/now_playing');

export const getMovieDetails = (
  id: number,
): Promise<Movie> => request<Movie>(`/movie/${id}`);

export const searchMovies = (
  query: string,
  page: number = 1,
): Promise<PaginatedResponse<Movie>> =>
  request<PaginatedResponse<Movie>>('/search/movie', {
    query,
    page,
    include_adult: false,
  });

export const discoverByGenre = (
  genreId: number,
  page: number = 1,
): Promise<PaginatedResponse<Movie>> =>
  request<PaginatedResponse<Movie>>('/discover/movie', {
    with_genres: genreId,
    page,
    sort_by: 'popularity.desc',
    include_adult: false,
  });

export const getGenres = async (): Promise<Genre[]> => {
  const data = await request<{ genres: Genre[] }>('/genre/movie/list');
  return data.genres;
};

export const getMovieList = (
  category: 'popular' | 'top_rated' | 'upcoming',
  page: number = 1,
): Promise<PaginatedResponse<Movie>> =>
  request<PaginatedResponse<Movie>>(`/movie/${category}`, { page });

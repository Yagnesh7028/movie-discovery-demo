import { createAsyncStorage } from '@react-native-async-storage/async-storage';
import type { Movie } from '../types';

/**
 * On-device storage for the watchlist and favourites.
 * Data stays on this device only and is removed when the app is uninstalled.
 */
const storage = createAsyncStorage('movie-discovery');

export type LibraryList = 'watchlist' | 'favourites';

// Versioned keys, so the stored shape can change later without breaking reads.
const KEYS: Record<LibraryList, string> = {
  watchlist: 'library.watchlist.v1',
  favourites: 'library.favourites.v1',
};

/** Keep only the fields the app displays, to keep storage small. */
const toStored = (movie: Movie): Movie => ({
  id: movie.id,
  title: movie.title,
  overview: movie.overview,
  poster_path: movie.poster_path,
  backdrop_path: movie.backdrop_path,
  vote_average: movie.vote_average,
  release_date: movie.release_date,
  genre_ids: movie.genre_ids,
  genres: movie.genres,
  runtime: movie.runtime,
  original_language: movie.original_language,
  spoken_languages: movie.spoken_languages,
});

const isMovie = (value: unknown): value is Movie => {
  if (!value || typeof value !== 'object') {
    return false;
  }
  const item = value as Partial<Movie>;
  return typeof item.id === 'number' && typeof item.title === 'string';
};

export async function loadList(list: LibraryList): Promise<Movie[]> {
  try {
    const raw = await storage.getItem(KEYS[list]);
    if (!raw) {
      return [];
    }
    const parsed: unknown = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.filter(isMovie) : [];
  } catch (error) {
    // Corrupt or unreadable data: start with an empty list rather than crash.
    console.warn(`Could not load ${list}`, error);
    return [];
  }
}

export async function saveList(list: LibraryList, movies: Movie[]): Promise<void> {
  try {
    await storage.setItem(KEYS[list], JSON.stringify(movies.map(toStored)));
  } catch (error) {
    console.warn(`Could not save ${list}`, error);
  }
}

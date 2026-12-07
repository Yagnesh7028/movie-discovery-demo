import type { Genre, Movie } from '../types';

export const formatRating = (value?: number | null): string => {
  if (!value || value <= 0) {
    return 'N/A';
  }
  return value.toFixed(1);
};

export const getYear = (movie: Movie): string =>
  movie.release_date ? movie.release_date.slice(0, 4) : '—';

export const getGenreNames = (
  movie: Movie,
  genreMap: Record<number, string>,
): string[] => {
  if (movie.genres && movie.genres.length > 0) {
    return movie.genres.map(genre => genre.name);
  }
  if (movie.genre_ids && movie.genre_ids.length > 0) {
    return movie.genre_ids
      .map(id => genreMap[id])
      .filter((name): name is string => Boolean(name));
  }
  return [];
};

export const getPrimaryGenre = (
  movie: Movie,
  genreMap: Record<number, string>,
): string => {
  const names = getGenreNames(movie, genreMap);
  return names[0] || 'Movie';
};

export const getMetaLine = (
  movie: Movie,
  genreMap: Record<number, string>,
): string => {
  const genre = getPrimaryGenre(movie, genreMap);
  return `${getYear(movie)} · ${genre}`;
};

export const formatReleaseDate = (value?: string): string => {
  if (!value) {
    return '—';
  }
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) {
    return value;
  }
  // "15 May 2015", as in the design.
  return date.toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
};

export const formatRuntime = (minutes?: number | null): string => {
  if (!minutes || minutes <= 0) {
    return '';
  }
  const hours = Math.floor(minutes / 60);
  const mins = minutes % 60;
  if (hours === 0) {
    return `${mins}m`;
  }
  return `${hours}h ${mins}m`;
};

export const formatLanguage = (movie: Movie): string => {
  if (movie.spoken_languages && movie.spoken_languages.length > 0) {
    return movie.spoken_languages[0].english_name;
  }
  if (movie.original_language) {
    return movie.original_language.toUpperCase();
  }
  return '—';
};

export const buildGenreMap = (genres: Genre[]): Record<number, string> => {
  const map: Record<number, string> = {};
  genres.forEach(genre => {
    map[genre.id] = genre.name;
  });
  return map;
};

export const greetingForNow = (): string => {
  const hour = new Date().getHours();
  if (hour < 12) {
    return 'Good morning';
  }
  if (hour < 18) {
    return 'Good afternoon';
  }
  return 'Good evening';
};

/**
 * TMDB configuration.
 *
 * 1. Create a free account at https://www.themoviedb.org/
 * 2. Go to Settings -> API and request a developer key (v3 auth).
 * 3. Copy src/config.local.example.ts to src/config.local.ts and paste the
 *    key there (or set it via `global.__TMDB_API_KEY__`).
 *    src/config.local.ts is git-ignored: never put the key in this file.
 *
 * The app will not fetch any live data until a valid key is provided.
 */
import { TMDB_API_KEY_LOCAL } from './config.local';

const injectedKey =
  typeof globalThis !== 'undefined'
    ? (globalThis as { __TMDB_API_KEY__?: string }).__TMDB_API_KEY__
    : undefined;

export const TMDB_API_KEY: string =
  injectedKey || TMDB_API_KEY_LOCAL.trim() || 'YOUR_TMDB_API_KEY';

export const TMDB_BASE_URL = 'https://api.themoviedb.org/3';
export const TMDB_IMAGE_BASE = 'https://image.tmdb.org/t/p';
export const TMDB_LANGUAGE = 'en-US';

export const isTmdbConfigured = (): boolean =>
  !!TMDB_API_KEY && TMDB_API_KEY !== 'YOUR_TMDB_API_KEY';

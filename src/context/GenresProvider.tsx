import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import { getGenres } from '../api/tmdb';
import type { Genre } from '../types';
import { buildGenreMap } from '../utils/format';

interface GenresContextValue {
  genres: Genre[];
  genreMap: Record<number, string>;
  loading: boolean;
  error: string | null;
  reload: () => void;
}

const GenresContext = createContext<GenresContextValue | undefined>(undefined);

export const GenresProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [genres, setGenres] = useState<Genre[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const list = await getGenres();
      setGenres(list);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load genres');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const value = useMemo<GenresContextValue>(
    () => ({
      genres,
      genreMap: buildGenreMap(genres),
      loading,
      error,
      reload: load,
    }),
    [genres, loading, error, load],
  );

  return (
    <GenresContext.Provider value={value}>{children}</GenresContext.Provider>
  );
};

export const useGenres = (): GenresContextValue => {
  const context = useContext(GenresContext);
  if (!context) {
    throw new Error('useGenres must be used inside a GenresProvider');
  }
  return context;
};

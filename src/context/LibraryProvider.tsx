import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import { loadList, saveList } from '../storage/libraryStorage';
import type { Movie } from '../types';

interface LibraryContextValue {
  watchlist: Movie[];
  favourites: Movie[];
  /** False until the saved lists have been read from the device. */
  ready: boolean;
  isWatchlisted: (id: number) => boolean;
  isFavourite: (id: number) => boolean;
  toggleWatchlist: (movie: Movie) => void;
  toggleFavourite: (movie: Movie) => void;
  removeFromWatchlist: (id: number) => void;
  removeFromFavourites: (id: number) => void;
}

const LibraryContext = createContext<LibraryContextValue | undefined>(
  undefined,
);

const toggleMovie = (list: Movie[], movie: Movie): Movie[] => {
  const exists = list.some(item => item.id === movie.id);
  if (exists) {
    return list.filter(item => item.id !== movie.id);
  }
  return [movie, ...list];
};

/** Keep `current` first, then add stored movies that are not in it yet. */
const mergeUnique = (current: Movie[], stored: Movie[]): Movie[] => {
  const ids = new Set(current.map(movie => movie.id));
  return [...current, ...stored.filter(movie => !ids.has(movie.id))];
};

export const LibraryProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [watchlist, setWatchlist] = useState<Movie[]>([]);
  const [favourites, setFavourites] = useState<Movie[]>([]);
  const [ready, setReady] = useState(false);

  // Load saved lists once. Merging keeps anything added before loading finished.
  useEffect(() => {
    let active = true;
    Promise.all([loadList('watchlist'), loadList('favourites')]).then(
      ([storedWatchlist, storedFavourites]) => {
        if (!active) {
          return;
        }
        setWatchlist(current => mergeUnique(current, storedWatchlist));
        setFavourites(current => mergeUnique(current, storedFavourites));
        setReady(true);
      },
    );
    return () => {
      active = false;
    };
  }, []);

  // Save after every change, but only once loading is done, so the empty
  // starting lists never overwrite what is on the device.
  useEffect(() => {
    if (ready) {
      saveList('watchlist', watchlist);
    }
  }, [ready, watchlist]);

  useEffect(() => {
    if (ready) {
      saveList('favourites', favourites);
    }
  }, [ready, favourites]);

  const isWatchlisted = useCallback(
    (id: number) => watchlist.some(movie => movie.id === id),
    [watchlist],
  );

  const isFavourite = useCallback(
    (id: number) => favourites.some(movie => movie.id === id),
    [favourites],
  );

  const toggleWatchlist = useCallback((movie: Movie) => {
    setWatchlist(current => toggleMovie(current, movie));
  }, []);

  const toggleFavourite = useCallback((movie: Movie) => {
    setFavourites(current => toggleMovie(current, movie));
  }, []);

  const removeFromWatchlist = useCallback((id: number) => {
    setWatchlist(current => current.filter(movie => movie.id !== id));
  }, []);

  const removeFromFavourites = useCallback((id: number) => {
    setFavourites(current => current.filter(movie => movie.id !== id));
  }, []);

  const value = useMemo<LibraryContextValue>(
    () => ({
      watchlist,
      favourites,
      ready,
      isWatchlisted,
      isFavourite,
      toggleWatchlist,
      toggleFavourite,
      removeFromWatchlist,
      removeFromFavourites,
    }),
    [
      watchlist,
      favourites,
      ready,
      isWatchlisted,
      isFavourite,
      toggleWatchlist,
      toggleFavourite,
      removeFromWatchlist,
      removeFromFavourites,
    ],
  );

  return (
    <LibraryContext.Provider value={value}>{children}</LibraryContext.Provider>
  );
};

export const useLibrary = (): LibraryContextValue => {
  const context = useContext(LibraryContext);
  if (!context) {
    throw new Error('useLibrary must be used inside a LibraryProvider');
  }
  return context;
};

/**
 * @format
 */

import React from 'react';
import ReactTestRenderer from 'react-test-renderer';
import { clearAllMockStorages } from '@react-native-async-storage/async-storage/jest';
import { LibraryProvider, useLibrary } from '../src/context/LibraryProvider';
import type { Movie } from '../src/types';

const movie: Movie = {
  id: 76341,
  title: 'Mad Max: Fury Road',
  overview: 'A chase across the desert.',
  poster_path: '/poster.jpg',
  backdrop_path: '/backdrop.jpg',
  vote_average: 7.6,
  release_date: '2015-05-13',
  genre_ids: [28],
};

type Library = ReturnType<typeof useLibrary>;

/** Mounts the provider ("opens the app") and returns a live view of it. */
async function openApp() {
  const ref: { current: Library | null } = { current: null };
  const Probe = () => {
    ref.current = useLibrary();
    return null;
  };
  let renderer!: ReactTestRenderer.ReactTestRenderer;
  await ReactTestRenderer.act(async () => {
    renderer = ReactTestRenderer.create(
      <LibraryProvider>
        <Probe />
      </LibraryProvider>,
    );
  });
  return {
    library: () => ref.current as Library,
    close: () => ReactTestRenderer.act(() => renderer.unmount()),
  };
}

beforeEach(() => {
  clearAllMockStorages();
});

test('watchlist and favourites survive an app restart', async () => {
  const first = await openApp();
  expect(first.library().ready).toBe(true);
  expect(first.library().watchlist).toHaveLength(0);

  await ReactTestRenderer.act(async () => {
    first.library().toggleWatchlist(movie);
    first.library().toggleFavourite(movie);
  });
  await first.close();

  const second = await openApp();
  expect(second.library().watchlist.map(m => m.id)).toEqual([movie.id]);
  expect(second.library().favourites.map(m => m.id)).toEqual([movie.id]);
  expect(second.library().isWatchlisted(movie.id)).toBe(true);
  await second.close();
});

test('removing a movie is also saved', async () => {
  const first = await openApp();
  await ReactTestRenderer.act(async () => {
    first.library().toggleWatchlist(movie);
  });
  await ReactTestRenderer.act(async () => {
    first.library().removeFromWatchlist(movie.id);
  });
  await first.close();

  const second = await openApp();
  expect(second.library().watchlist).toHaveLength(0);
  await second.close();
});

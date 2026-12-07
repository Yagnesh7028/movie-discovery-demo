/**
 * Movie Discovery app
 * https://github.com/facebook/react-native
 *
 * @format
 */

import React, { useCallback, useState } from 'react';
import { StatusBar, StyleSheet, View } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import BottomNav from './src/components/BottomNav';
import { GenresProvider } from './src/context/GenresProvider';
import { LibraryProvider } from './src/context/LibraryProvider';
import DetailsScreen from './src/screens/DetailsScreen';
import HomeScreen from './src/screens/HomeScreen';
import SavedScreen from './src/screens/SavedScreen';
import SearchScreen from './src/screens/SearchScreen';
import type { TabKey } from './src/navigation/types';
import { ThemeProvider, useTheme } from './src/theme/ThemeProvider';
import type { Movie } from './src/types';

function Shell() {
  const { colors, mode } = useTheme();
  const [tab, setTab] = useState<TabKey>('home');
  const [selectedMovie, setSelectedMovie] = useState<Movie | null>(null);

  const openMovie = useCallback((movie: Movie) => {
    setSelectedMovie(movie);
  }, []);

  const closeMovie = useCallback(() => {
    setSelectedMovie(null);
  }, []);

  return (
    <View style={[styles.root, { backgroundColor: colors.bg }]}>
      <StatusBar
        barStyle={mode === 'dark' ? 'light-content' : 'dark-content'}
      />

      {selectedMovie ? (
        <DetailsScreen movie={selectedMovie} onBack={closeMovie} />
      ) : (
        <View style={styles.root}>
          {tab === 'home' ? (
            <HomeScreen onOpenMovie={openMovie} onNavigate={setTab} />
          ) : null}
          {tab === 'explore' ? (
            <SearchScreen onOpenMovie={openMovie} onNavigate={setTab} />
          ) : null}
          {tab === 'saved' ? (
            <SavedScreen onOpenMovie={openMovie} onNavigate={setTab} />
          ) : null}
          <BottomNav active={tab} onChange={setTab} />
        </View>
      )}
    </View>
  );
}

function App() {
  return (
    <SafeAreaProvider>
      <ThemeProvider>
        <GenresProvider>
          <LibraryProvider>
            <Shell />
          </LibraryProvider>
        </GenresProvider>
      </ThemeProvider>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
  },
});

export default App;

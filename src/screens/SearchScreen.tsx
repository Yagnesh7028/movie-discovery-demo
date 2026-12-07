import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  useWindowDimensions,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import {
  discoverByGenre,
  getPopular,
  searchMovies,
} from '../api/tmdb';
import Blobs from '../components/Blobs';
import Icon from '../components/Icon';
import PosterImage from '../components/PosterImage';
import { EmptyState, ErrorState, LoadingState } from '../components/States';
import { useGenres } from '../context/GenresProvider';
import type { ScreenProps } from '../navigation/types';
import { fonts } from '../theme/fonts';
import { useTheme } from '../theme/ThemeProvider';
import type { Movie } from '../types';
import { getMetaLine } from '../utils/format';

const SearchScreen: React.FC<ScreenProps> = ({ onOpenMovie }) => {
  const { colors } = useTheme();
  const { genres, genreMap } = useGenres();
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();

  const [query, setQuery] = useState('');
  const [debouncedQuery, setDebouncedQuery] = useState('');
  const [genreId, setGenreId] = useState<number | null>(null);
  const [movies, setMovies] = useState<Movie[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const horizontalPadding = 20;
  const gap = 20;
  const cardWidth = Math.floor((width - horizontalPadding * 2 - gap) / 2);
  const posterHeight = Math.round(cardWidth * 1.36);

  useEffect(() => {
    const timeout = setTimeout(() => {
      setDebouncedQuery(query.trim());
    }, 400);
    return () => clearTimeout(timeout);
  }, [query]);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      let results: Movie[] = [];
      if (debouncedQuery) {
        const response = await searchMovies(debouncedQuery);
        results = response.results;
      } else if (genreId) {
        const response = await discoverByGenre(genreId);
        results = response.results;
      } else {
        const response = await getPopular();
        results = response.results;
      }
      setMovies(results.filter(movie => movie.media_type !== 'tv'));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load movies');
      setMovies([]);
    } finally {
      setLoading(false);
    }
  }, [debouncedQuery, genreId]);

  useEffect(() => {
    load();
  }, [load]);

  const genreOptions = useMemo(
    () => [{ id: null as number | null, name: 'All' }, ...genres],
    [genres],
  );

  const selectedGenreName =
    genres.find(genre => genre.id === genreId)?.name || 'All';

  const resultsLabel = debouncedQuery
    ? `${movies.length} result${movies.length === 1 ? '' : 's'} for “${debouncedQuery}”`
    : `${movies.length} result${movies.length === 1 ? '' : 's'} in ${selectedGenreName}`;

  const resetFilters = () => {
    setQuery('');
    setDebouncedQuery('');
    setGenreId(null);
  };

  return (
    <View style={[styles.flex, { backgroundColor: colors.bg }]}>
      <Blobs />
      <ScrollView
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={{
          paddingTop: insets.top + 14,
          paddingBottom: 130,
        }}>
        <View style={styles.header}>
          <Text style={[styles.title, { color: colors.text }]}>Explore</Text>
          <View style={styles.searchRow}>
            <View
              style={[
                styles.searchBox,
                {
                  backgroundColor: colors.glassBg,
                  borderColor: colors.glassBorder,
                  shadowColor: colors.glassShadow,
                },
              ]}>
              <Icon name="search" size={20} color={colors.muted} />
              <TextInput
                value={query}
                onChangeText={setQuery}
                placeholder="Search movies"
                accessibilityLabel="Search movies"
                placeholderTextColor={colors.muted}
                style={[styles.input, { color: colors.text }]}
                returnKeyType="search"
                autoCorrect={false}
              />
              {query.length > 0 ? (
                <Pressable
                  accessibilityLabel="Clear search"
                  onPress={() => setQuery('')}>
                  <Icon name="close" size={16} color={colors.muted} />
                </Pressable>
              ) : null}
            </View>
            <Pressable
              accessibilityLabel="Reset filters"
              onPress={resetFilters}
              style={[styles.filterButton, { backgroundColor: colors.accent }]}>
              <Icon name="filter" size={20} color={colors.accentContrast} />
            </Pressable>
          </View>
        </View>

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.chipsRow}>
          {genreOptions.map(option => {
            const isActive = option.id === genreId;
            return (
              <Pressable
                key={String(option.id)}
                accessibilityRole="button"
                accessibilityState={{ selected: isActive }}
                onPress={() => setGenreId(option.id)}
                style={[
                  styles.chip,
                  {
                    backgroundColor: isActive
                      ? colors.accent
                      : colors.chipBg,
                    borderColor: isActive
                      ? colors.accent
                      : colors.glassBorder,
                    shadowColor: colors.glassShadow,
                  },
                ]}>
                <Text
                  style={[
                    styles.chipText,
                    {
                      color: isActive
                        ? colors.accentContrast
                        : colors.text,
                      fontFamily: isActive ? fonts.semibold : fonts.medium,
                    },
                  ]}>
                  {option.name}
                </Text>
              </Pressable>
            );
          })}
        </ScrollView>

        <Text style={[styles.resultsLabel, { color: colors.muted }]}>
          {loading ? 'Searching…' : resultsLabel}
        </Text>

        {loading ? (
          <View style={styles.centerBox}>
            <LoadingState label="Loading movies…" />
          </View>
        ) : error ? (
          <View style={styles.centerBox}>
            <ErrorState message={error} onRetry={load} />
          </View>
        ) : movies.length === 0 ? (
          <View style={styles.centerBox}>
            <EmptyState
              icon="explore"
              title="No movies found"
              message="Try a different title or category."
            />
          </View>
        ) : (
          <View style={styles.grid}>
            {movies.map(movie => (
              <Pressable
                key={movie.id}
                onPress={() => onOpenMovie(movie)}
                style={{ width: cardWidth }}>
                <PosterImage
                  movie={movie}
                  width={cardWidth}
                  height={posterHeight}
                />
                <Text
                  numberOfLines={1}
                  style={[styles.cardTitle, { color: colors.text }]}>
                  {movie.title}
                </Text>
                <Text
                  numberOfLines={1}
                  style={[styles.cardMeta, { color: colors.muted }]}>
                  {getMetaLine(movie, genreMap)}
                </Text>
              </Pressable>
            ))}
          </View>
        )}
      </ScrollView>
    </View>
  );
};

// iOS only: Android elevation renders badly behind translucent glass.
const glassShadow = {
  shadowOpacity: 1,
  shadowRadius: 16,
  shadowOffset: { width: 0, height: 8 },
};

const styles = StyleSheet.create({
  flex: {
    flex: 1,
  },
  header: {
    paddingHorizontal: 20,
    paddingBottom: 14,
  },
  title: {
    fontFamily: fonts.display,
    fontSize: 30,
    letterSpacing: -0.9,
    marginBottom: 18,
  },
  searchRow: {
    flexDirection: 'row',
    gap: 10,
  },
  searchBox: {
    flex: 1,
    height: 52,
    borderRadius: 24,
    borderWidth: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingHorizontal: 16,
    ...glassShadow,
  },
  input: {
    flex: 1,
    fontFamily: fonts.regular,
    fontSize: 15,
    padding: 0,
  },
  filterButton: {
    width: 52,
    height: 52,
    borderRadius: 26,
    alignItems: 'center',
    justifyContent: 'center',
  },
  chipsRow: {
    paddingHorizontal: 20,
    gap: 14,
    // Room for the chip shadows, which a horizontal ScrollView clips.
    paddingTop: 4,
    paddingBottom: 18,
  },
  chip: {
    height: 40,
    borderRadius: 20,
    borderWidth: 1,
    paddingHorizontal: 16,
    alignItems: 'center',
    justifyContent: 'center',
    ...glassShadow,
  },
  chipText: {
    fontSize: 13,
  },
  resultsLabel: {
    fontFamily: fonts.regular,
    fontSize: 12,
    paddingHorizontal: 20,
    paddingBottom: 12,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    columnGap: 20,
    rowGap: 18,
    paddingHorizontal: 20,
  },
  cardTitle: {
    fontFamily: fonts.semibold,
    fontSize: 14,
    marginTop: 10,
  },
  cardMeta: {
    fontFamily: fonts.regular,
    fontSize: 12,
    marginTop: 2,
  },
  centerBox: {
    minHeight: 260,
  },
});

export default SearchScreen;

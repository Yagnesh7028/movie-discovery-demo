import React, { useState } from 'react';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Blobs from '../components/Blobs';
import Icon from '../components/Icon';
import PosterImage from '../components/PosterImage';
import RatingBadge from '../components/RatingBadge';
import { EmptyState, LoadingState } from '../components/States';
import { useGenres } from '../context/GenresProvider';
import { useLibrary } from '../context/LibraryProvider';
import type { ScreenProps } from '../navigation/types';
import { fonts } from '../theme/fonts';
import { useTheme } from '../theme/ThemeProvider';
import type { Movie } from '../types';
import { getMetaLine } from '../utils/format';

type Section = 'watchlist' | 'favourites';

const SavedScreen: React.FC<ScreenProps> = ({ onOpenMovie }) => {
  const { colors } = useTheme();
  const { genreMap } = useGenres();
  const {
    watchlist,
    favourites,
    ready,
    toggleWatchlist,
    toggleFavourite,
  } = useLibrary();
  const insets = useSafeAreaInsets();
  const [section, setSection] = useState<Section>('watchlist');

  const movies = section === 'watchlist' ? watchlist : favourites;

  const handleRemove = (movie: Movie) => {
    if (section === 'watchlist') {
      toggleWatchlist(movie);
    } else {
      toggleFavourite(movie);
    }
  };

  return (
    <View style={[styles.flex, { backgroundColor: colors.bg }]}>
      <Blobs />
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{
          paddingTop: insets.top + 14,
          paddingBottom: 130,
        }}>
        <View style={styles.header}>
          <Text style={[styles.title, { color: colors.text }]}>Saved</Text>
          <View
            style={[
              styles.segment,
              {
                backgroundColor: colors.glassBg,
                borderColor: colors.glassBorder,
                shadowColor: colors.glassShadow,
              },
            ]}>
            <Pressable
              accessibilityRole="tab"
              accessibilityState={{ selected: section === 'watchlist' }}
              onPress={() => setSection('watchlist')}
              style={[
                styles.segmentButton,
                section === 'watchlist' && { backgroundColor: colors.accent },
              ]}>
              <Text
                style={[
                  styles.segmentText,
                  {
                    color:
                      section === 'watchlist'
                        ? colors.accentContrast
                        : colors.muted,
                  },
                ]}>
                Watchlist · {watchlist.length}
              </Text>
            </Pressable>
            <Pressable
              accessibilityRole="tab"
              accessibilityState={{ selected: section === 'favourites' }}
              onPress={() => setSection('favourites')}
              style={[
                styles.segmentButton,
                section === 'favourites' && { backgroundColor: colors.accent },
              ]}>
              <Text
                style={[
                  styles.segmentText,
                  {
                    color:
                      section === 'favourites'
                        ? colors.accentContrast
                        : colors.muted,
                  },
                ]}>
                Favourites · {favourites.length}
              </Text>
            </Pressable>
          </View>
        </View>

        {!ready ? (
          <View style={styles.emptyBox}>
            <LoadingState label="Loading your saved movies…" />
          </View>
        ) : movies.length === 0 ? (
          <View style={styles.emptyBox}>
            <EmptyState
              icon={section === 'watchlist' ? 'saved' : 'heart'}
              title={
                section === 'watchlist'
                  ? 'Your watchlist is empty'
                  : 'No favourites yet'
              }
              message={
                section === 'watchlist'
                  ? 'Add movies from the details screen to watch them later.'
                  : 'Tap the heart on a movie to save it to your favourites.'
              }
            />
          </View>
        ) : (
          <View style={styles.list}>
            {movies.map(movie => (
              <Pressable
                key={movie.id}
                onPress={() => onOpenMovie(movie)}
                style={[
                  styles.row,
                  {
                    backgroundColor: colors.glassBg,
                    borderColor: colors.glassBorder,
                    shadowColor: colors.glassShadow,
                  },
                ]}>
                <PosterImage
                  movie={movie}
                  width={72}
                  height={104}
                  radius={20}
                  showRating={false}
                />
                <View style={styles.rowInfo}>
                  <Text
                    numberOfLines={1}
                    style={[styles.rowTitle, { color: colors.text }]}>
                    {movie.title}
                  </Text>
                  <Text
                    numberOfLines={1}
                    style={[styles.rowMeta, { color: colors.muted }]}>
                    {getMetaLine(movie, genreMap)}
                  </Text>
                  <RatingBadge value={movie.vote_average} position="inline" />
                </View>
                <Pressable
                  accessibilityLabel={
                    section === 'watchlist'
                      ? 'Remove from watchlist'
                      : 'Remove from favourites'
                  }
                  onPress={() => handleRemove(movie)}
                  style={[
                    styles.removeButton,
                    { backgroundColor: colors.accent },
                  ]}>
                  <Icon
                    name={section === 'watchlist' ? 'bookmark' : 'heart'}
                    size={20}
                    color={colors.accentContrast}
                  />
                </Pressable>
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
    paddingBottom: 18,
  },
  title: {
    fontFamily: fonts.display,
    fontSize: 30,
    letterSpacing: -0.9,
    marginBottom: 18,
  },
  segment: {
    flexDirection: 'row',
    borderRadius: 26,
    borderWidth: 1,
    padding: 4,
    ...glassShadow,
  },
  segmentButton: {
    flex: 1,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
  },
  segmentText: {
    fontFamily: fonts.semibold,
    fontSize: 14,
  },
  list: {
    paddingHorizontal: 20,
    gap: 12,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    borderRadius: 28,
    borderWidth: 1,
    padding: 10,
    ...glassShadow,
  },
  rowInfo: {
    flex: 1,
  },
  rowTitle: {
    fontFamily: fonts.semibold,
    fontSize: 15,
  },
  rowMeta: {
    fontFamily: fonts.regular,
    fontSize: 12,
    marginTop: 4,
    marginBottom: 8,
  },
  removeButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 6,
  },
  emptyBox: {
    minHeight: 320,
  },
});

export default SavedScreen;

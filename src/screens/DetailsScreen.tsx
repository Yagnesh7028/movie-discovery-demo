import React, { useEffect, useMemo, useState } from 'react';
import {
  Image,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { getMovieDetails, imageUrl } from '../api/tmdb';
import Blobs from '../components/Blobs';
import Fade from '../components/Fade';
import Icon from '../components/Icon';
import RatingBadge from '../components/RatingBadge';
import { useGenres } from '../context/GenresProvider';
import { useLibrary } from '../context/LibraryProvider';
import { fonts } from '../theme/fonts';
import { useTheme } from '../theme/ThemeProvider';
import type { Movie } from '../types';
import {
  formatLanguage,
  formatReleaseDate,
  formatRuntime,
  getGenreNames,
} from '../utils/format';

interface DetailsScreenProps {
  movie: Movie;
  onBack: () => void;
}

const DetailsScreen: React.FC<DetailsScreenProps> = ({ movie, onBack }) => {
  const { colors } = useTheme();
  const { genreMap } = useGenres();
  const {
    isWatchlisted,
    isFavourite,
    toggleWatchlist,
    toggleFavourite,
  } = useLibrary();
  const insets = useSafeAreaInsets();
  const { height } = useWindowDimensions();

  const [details, setDetails] = useState<Movie>(movie);

  useEffect(() => {
    let active = true;
    setDetails(movie);
    getMovieDetails(movie.id)
      .then(data => {
        if (active) {
          setDetails(data);
        }
      })
      .catch(() => {
        // Keep showing the data we already had.
      });
    return () => {
      active = false;
    };
  }, [movie]);

  const saved = isWatchlisted(details.id);
  const favourite = isFavourite(details.id);

  const genreNames = useMemo(
    () => getGenreNames(details, genreMap),
    [details, genreMap],
  );

  const backdrop =
    imageUrl(details.backdrop_path, 'w780') ||
    imageUrl(details.poster_path, 'w780');

  const metaLine = [
    formatReleaseDate(details.release_date),
    formatRuntime(details.runtime),
  ]
    .filter(Boolean)
    .join(' · ');

  // Proportions from the 390x844 design frame.
  const heroHeight = Math.round(height * (470 / 844));
  const sheetTop = Math.round(height * (330 / 844));

  const glass = {
    backgroundColor: colors.glassBg,
    borderColor: colors.glassBorder,
    shadowColor: colors.glassShadow,
  };

  return (
    <View style={[styles.flex, { backgroundColor: colors.bg }]}>
      <Blobs />
      <View style={[styles.hero, { height: heroHeight }]}>
        {backdrop ? (
          <Image
            source={{ uri: backdrop }}
            style={StyleSheet.absoluteFill}
            resizeMode="cover"
          />
        ) : (
          <View
            style={[
              StyleSheet.absoluteFill,
              { backgroundColor: colors.placeholder },
            ]}
          />
        )}
        <Fade color={colors.bg} height={heroHeight} start={0.55} />
      </View>

      <View style={[styles.topBar, { top: insets.top + 8 }]}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Back"
          onPress={onBack}
          style={[styles.circleButton, glass]}>
          <Icon name="back" size={22} color={colors.text} />
        </Pressable>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={
            favourite ? 'Remove from favourites' : 'Add to favourites'
          }
          accessibilityState={{ selected: favourite }}
          onPress={() => toggleFavourite(details)}
          style={[styles.circleButton, glass]}>
          <Icon
            name="heart"
            filled={favourite}
            size={22}
            color={favourite ? colors.accent : colors.text}
          />
        </Pressable>
      </View>

      <View
        style={[
          styles.sheet,
          {
            top: sheetTop,
            backgroundColor: colors.sheetBg,
            borderColor: colors.glassBorder,
            shadowColor: colors.glassShadow,
          },
        ]}>
        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.sheetContent}>
          <View style={styles.titleRow}>
            <View style={styles.titleWrap}>
              <Text style={[styles.title, { color: colors.text }]}>
                {details.title}
              </Text>
              <Text style={[styles.meta, { color: colors.muted }]}>
                {metaLine}
              </Text>
            </View>
            <RatingBadge value={details.vote_average} position="pill" />
          </View>

          {genreNames.length > 0 ? (
            <View style={styles.chips}>
              {genreNames.map(name => (
                <View key={name} style={[styles.chip, glass]}>
                  <Text style={[styles.chipText, { color: colors.text }]}>
                    {name}
                  </Text>
                </View>
              ))}
            </View>
          ) : (
            <View style={styles.chipsSpacer} />
          )}

          <Text style={[styles.overview, { color: colors.subtext }]}>
            {details.overview || 'No description available for this movie yet.'}
          </Text>

          <View style={styles.infoRow}>
            <View style={[styles.infoCard, glass]}>
              <Text style={[styles.infoLabel, { color: colors.muted }]}>
                Release date
              </Text>
              <Text style={[styles.infoValue, { color: colors.text }]}>
                {formatReleaseDate(details.release_date)}
              </Text>
            </View>
            <View style={[styles.infoCard, glass]}>
              <Text style={[styles.infoLabel, { color: colors.muted }]}>
                Language
              </Text>
              <Text style={[styles.infoValue, { color: colors.text }]}>
                {formatLanguage(details)}
              </Text>
            </View>
          </View>
        </ScrollView>

        <View style={styles.actionBar}>
          <Pressable
            accessibilityRole="button"
            accessibilityState={{ selected: saved }}
            onPress={() => toggleWatchlist(details)}
            style={[
              styles.watchButton,
              saved
                ? [styles.watchButtonSaved, glass, { borderColor: colors.accent }]
                : { backgroundColor: colors.accent },
            ]}>
            <Icon
              name={saved ? 'check' : 'bookmark'}
              size={20}
              color={saved ? colors.accent : colors.accentContrast}
            />
            <Text
              style={[
                styles.watchText,
                { color: saved ? colors.accent : colors.accentContrast },
              ]}>
              {saved ? 'In watchlist' : 'Add to watchlist'}
            </Text>
          </Pressable>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={
              favourite ? 'Remove from favourites' : 'Add to favourites'
            }
            accessibilityState={{ selected: favourite }}
            onPress={() => toggleFavourite(details)}
            style={[styles.favButton, glass]}>
            <Icon
              name="heart"
              filled={favourite}
              size={22}
              color={favourite ? colors.accent : colors.text}
            />
          </Pressable>
        </View>
      </View>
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
  hero: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
  },
  topBar: {
    position: 'absolute',
    left: 20,
    right: 20,
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  circleButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
    ...glassShadow,
  },
  sheet: {
    position: 'absolute',
    left: 12,
    right: 12,
    bottom: 12,
    borderRadius: 36,
    borderWidth: 1,
    overflow: 'hidden',
  },
  sheetContent: {
    paddingHorizontal: 22,
    paddingTop: 26,
    // Clears the action bar pinned to the bottom of the sheet.
    paddingBottom: 96,
  },
  titleRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    gap: 12,
  },
  titleWrap: {
    flex: 1,
  },
  title: {
    fontFamily: fonts.display,
    fontSize: 28,
    letterSpacing: -0.84,
    lineHeight: 31,
  },
  meta: {
    fontFamily: fonts.regular,
    fontSize: 13,
    marginTop: 6,
  },
  chips: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginVertical: 14,
  },
  chipsSpacer: {
    height: 14,
  },
  chip: {
    height: 40,
    borderRadius: 20,
    borderWidth: 1,
    paddingHorizontal: 16,
    justifyContent: 'center',
    ...glassShadow,
  },
  chipText: {
    fontFamily: fonts.medium,
    fontSize: 13,
  },
  overview: {
    fontFamily: fonts.regular,
    fontSize: 14,
    lineHeight: 22,
  },
  infoRow: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 16,
  },
  infoCard: {
    flex: 1,
    borderRadius: 18,
    borderWidth: 1,
    paddingHorizontal: 14,
    paddingVertical: 12,
    ...glassShadow,
  },
  infoLabel: {
    fontFamily: fonts.regular,
    fontSize: 12,
  },
  infoValue: {
    fontFamily: fonts.semibold,
    fontSize: 14,
    marginTop: 2,
  },
  actionBar: {
    position: 'absolute',
    left: 14,
    right: 14,
    bottom: 14,
    flexDirection: 'row',
    gap: 10,
  },
  watchButton: {
    flex: 1,
    height: 56,
    borderRadius: 28,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  watchButtonSaved: {
    borderWidth: 1,
  },
  watchText: {
    fontFamily: fonts.semibold,
    fontSize: 14,
  },
  favButton: {
    width: 56,
    height: 56,
    borderRadius: 28,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
    ...glassShadow,
  },
});

export default DetailsScreen;

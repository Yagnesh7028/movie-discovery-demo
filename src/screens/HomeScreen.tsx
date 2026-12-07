import React, { useCallback, useEffect, useState } from 'react';
import {
  Image,
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { getTrending, imageUrl } from '../api/tmdb';
import Blobs from '../components/Blobs';
import Icon from '../components/Icon';
import PosterImage from '../components/PosterImage';
import RatingBadge from '../components/RatingBadge';
import { ErrorState, LoadingState } from '../components/States';
import ThemeToggle from '../components/ThemeToggle';
import { useGenres } from '../context/GenresProvider';
import type { ScreenProps } from '../navigation/types';
import { fonts } from '../theme/fonts';
import { useTheme } from '../theme/ThemeProvider';
import type { Movie } from '../types';
import {
  getGenreNames,
  getMetaLine,
  greetingForNow,
} from '../utils/format';

const HomeScreen: React.FC<ScreenProps> = ({ onOpenMovie, onNavigate }) => {
  const { colors } = useTheme();
  const { genreMap } = useGenres();
  const insets = useSafeAreaInsets();

  const [trending, setTrending] = useState<Movie[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async (asRefresh = false) => {
    if (asRefresh) {
      setRefreshing(true);
    } else {
      setLoading(true);
    }
    setError(null);
    try {
      const response = await getTrending();
      setTrending(response.results.filter(item => item.media_type !== 'tv'));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load movies');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const greeting = greetingForNow();

  if (loading) {
    return (
      <View style={[styles.flex, { backgroundColor: colors.bg }]}>
        <Blobs />
        <LoadingState label="Loading movies…" />
      </View>
    );
  }

  const featured =
    trending.find(movie => movie.backdrop_path) || trending[0];
  const rest = trending.filter(movie => movie.id !== featured?.id);
  const featuredImage = featured
    ? imageUrl(featured.backdrop_path, 'w780') ||
      imageUrl(featured.poster_path, 'w780')
    : null;
  const featuredGenres = featured
    ? getGenreNames(featured, genreMap).slice(0, 2).join(' · ')
    : '';

  return (
    <View style={[styles.flex, { backgroundColor: colors.bg }]}>
      <Blobs />
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{
          paddingTop: insets.top + 14,
          paddingBottom: 130,
        }}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={() => load(true)}
            tintColor={colors.accent}
          />
        }>
        <View style={styles.header}>
          <Text style={[styles.greeting, { color: colors.muted }]}>
            {greeting}
          </Text>
          <View style={styles.headerActions}>
            <ThemeToggle />
            <Pressable
              accessibilityLabel="Search"
              onPress={() => onNavigate('explore')}
              style={[
                styles.iconButton,
                {
                  backgroundColor: colors.glassBg,
                  borderColor: colors.glassBorder,
                  shadowColor: colors.glassShadow,
                },
              ]}>
              <Icon name="search" size={22} color={colors.text} />
            </Pressable>
          </View>
        </View>

        <Text style={[styles.title, { color: colors.text }]}>
          What will you{'\n'}watch tonight?
        </Text>

        {error ? (
          <View style={styles.errorBox}>
            <ErrorState message={error} onRetry={() => load()} />
          </View>
        ) : (
          <>
            {featured ? (
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={`${featured.title}, view details`}
                onPress={() => onOpenMovie(featured)}
                style={[
                  styles.featuredWrap,
                  { shadowColor: colors.posterShadow },
                ]}>
                <View
                  style={[
                    styles.featuredImage,
                    { backgroundColor: colors.placeholder },
                  ]}>
                  {featuredImage ? (
                    <Image
                      source={{ uri: featuredImage }}
                      style={StyleSheet.absoluteFill}
                      resizeMode="cover"
                    />
                  ) : null}
                  <View
                    style={[
                      styles.featuredOverlay,
                      {
                        backgroundColor: colors.featuredOverlay,
                        borderColor: colors.glassBorder,
                      },
                    ]}>
                    <View style={styles.featuredTextWrap}>
                      <Text
                        style={[styles.featuredLabel, { color: colors.rating }]}>
                        #1 TRENDING
                      </Text>
                      <Text
                        numberOfLines={1}
                        style={[styles.featuredTitle, { color: colors.text }]}>
                        {featured.title}
                      </Text>
                      <View style={styles.featuredMeta}>
                        <RatingBadge
                          value={featured.vote_average}
                          position="inline"
                        />
                        <Text
                          numberOfLines={1}
                          style={[
                            styles.featuredGenres,
                            { color: colors.subtext },
                          ]}>
                          {featuredGenres || getMetaLine(featured, genreMap)}
                        </Text>
                      </View>
                    </View>
                    <View
                      style={[
                        styles.viewButton,
                        { backgroundColor: colors.accent },
                      ]}>
                      <Icon
                        name="arrow"
                        size={20}
                        color={colors.accentContrast}
                      />
                    </View>
                  </View>
                </View>
              </Pressable>
            ) : null}

        <View style={styles.sectionHeader}>
          <Text style={[styles.sectionTitle, { color: colors.text }]}>
            Trending now
          </Text>
          <Pressable onPress={() => onNavigate('explore')}>
            <Text style={[styles.seeAll, { color: colors.rating }]}>
              See all
            </Text>
          </Pressable>
        </View>

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.row}>
          {rest.map(movie => (
            <Pressable
              key={movie.id}
              onPress={() => onOpenMovie(movie)}
              style={styles.card}>
              <PosterImage movie={movie} width={140} height={200} />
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
        </ScrollView>
          </>
        )}
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  flex: {
    flex: 1,
  },
  errorBox: {
    minHeight: 360,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingBottom: 18,
  },
  greeting: {
    fontFamily: fonts.regular,
    fontSize: 14,
  },
  headerActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  iconButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
    shadowOpacity: 1,
    shadowRadius: 16,
    shadowOffset: { width: 0, height: 8 },
  },
  title: {
    fontFamily: fonts.display,
    fontSize: 30,
    letterSpacing: -0.9,
    lineHeight: 33,
    paddingHorizontal: 20,
    paddingBottom: 18,
  },
  featuredWrap: {
    marginHorizontal: 20,
    height: 230,
    borderRadius: 24,
    shadowOpacity: 1,
    shadowRadius: 16,
    shadowOffset: { width: 0, height: 14 },
    elevation: 8,
  },
  featuredImage: {
    flex: 1,
    borderRadius: 24,
    overflow: 'hidden',
    justifyContent: 'flex-end',
  },
  featuredOverlay: {
    margin: 10,
    marginTop: 'auto',
    borderRadius: 20,
    borderWidth: 1,
    paddingVertical: 14,
    paddingLeft: 16,
    paddingRight: 14,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  featuredTextWrap: {
    flex: 1,
  },
  featuredLabel: {
    fontFamily: fonts.semibold,
    fontSize: 12,
  },
  featuredTitle: {
    fontFamily: fonts.display,
    fontSize: 20,
    marginTop: 2,
    marginBottom: 4,
  },
  featuredMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  featuredGenres: {
    fontFamily: fonts.regular,
    fontSize: 12,
    flexShrink: 1,
  },
  viewButton: {
    width: 48,
    height: 48,
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'baseline',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingTop: 22,
    paddingBottom: 8,
  },
  sectionTitle: {
    fontFamily: fonts.display,
    fontSize: 18,
  },
  seeAll: {
    fontFamily: fonts.semibold,
    fontSize: 12,
  },
  row: {
    paddingHorizontal: 20,
    // Room for the poster shadows, which a horizontal ScrollView clips.
    paddingTop: 4,
    paddingBottom: 24,
    gap: 14,
  },
  card: {
    width: 140,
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
});

export default HomeScreen;

import React, { useState } from 'react';
import {
  Image,
  StyleSheet,
  Text,
  View,
  type DimensionValue,
  type StyleProp,
  type ViewStyle,
} from 'react-native';
import { imageUrl } from '../api/tmdb';
import { fonts } from '../theme/fonts';
import { useTheme } from '../theme/ThemeProvider';
import type { Movie } from '../types';
import RatingBadge from './RatingBadge';

interface PosterImageProps {
  movie: Movie;
  width?: DimensionValue;
  height?: number;
  radius?: number;
  showRating?: boolean;
  /** Drop shadow under the poster, as in the design's `.p` cards. */
  shadow?: boolean;
  style?: StyleProp<ViewStyle>;
  resizeMode?: 'cover' | 'contain';
}

const PosterImage: React.FC<PosterImageProps> = ({
  movie,
  width = '100%',
  height = 200,
  radius = 24,
  showRating = true,
  shadow = true,
  style,
  resizeMode = 'cover',
}) => {
  const { colors } = useTheme();
  const [failed, setFailed] = useState(false);
  const uri = imageUrl(movie.poster_path, 'w500');
  const showImage = !!uri && !failed;

  return (
    // The shadow sits on an outer view: iOS clips shadows on views that
    // also use overflow: 'hidden'.
    <View
      style={[
        { width, height, borderRadius: radius, flexShrink: 0 },
        shadow && [styles.shadow, { shadowColor: colors.posterShadow }],
        style,
      ]}>
      <View
        style={[
          styles.clip,
          { borderRadius: radius, backgroundColor: colors.placeholder },
        ]}>
        {showImage ? (
          <Image
            source={{ uri: uri as string }}
            style={StyleSheet.absoluteFill}
            resizeMode={resizeMode}
            onError={() => setFailed(true)}
          />
        ) : (
          <View style={styles.placeholderInner}>
            <Text
              numberOfLines={3}
              style={[styles.placeholderText, { color: colors.muted }]}>
              {movie.title}
            </Text>
          </View>
        )}
        {showRating ? <RatingBadge value={movie.vote_average} /> : null}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  shadow: {
    shadowOpacity: 1,
    shadowRadius: 16,
    shadowOffset: { width: 0, height: 14 },
    elevation: 8,
  },
  clip: {
    flex: 1,
    overflow: 'hidden',
  },
  placeholderInner: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 14,
  },
  placeholderText: {
    fontFamily: fonts.display,
    fontSize: 15,
    lineHeight: 17,
    textAlign: 'center',
  },
});

export default PosterImage;

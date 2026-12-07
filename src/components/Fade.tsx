import React from 'react';
import { StyleSheet, View } from 'react-native';
import Svg, { Defs, LinearGradient, Rect, Stop } from 'react-native-svg';

interface FadeProps {
  color: string;
  height?: number;
  /** Where the fade starts, from 0 (top) to 1 (bottom). */
  start?: number;
}

/**
 * Vertical fade from transparent to `color`, pinned to the bottom of its
 * parent. Matches the design's `linear-gradient(180deg, transparent 55%, bg)`.
 */
const Fade: React.FC<FadeProps> = ({ color, height = 180, start = 0 }) => (
  <View pointerEvents="none" style={[styles.container, { height }]}>
    <Svg width="100%" height="100%">
      <Defs>
        <LinearGradient id="fade" x1="0" y1="0" x2="0" y2="1">
          <Stop offset={start} stopColor={color} stopOpacity={0} />
          <Stop offset="1" stopColor={color} stopOpacity={1} />
        </LinearGradient>
      </Defs>
      <Rect width="100%" height="100%" fill="url(#fade)" />
    </Svg>
  </View>
);

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
  },
});

export default Fade;

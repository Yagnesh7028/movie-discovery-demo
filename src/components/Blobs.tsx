import React from 'react';
import { StyleSheet, View } from 'react-native';
import Svg, { Defs, RadialGradient, Rect, Stop } from 'react-native-svg';
import { useTheme } from '../theme/ThemeProvider';

/**
 * The design paints three coloured circles with `filter: blur(90px)`.
 * React Native has no blur filter, so each blob is drawn as a radial
 * gradient that fades out over the same distance.
 */
const BLUR = 90;

interface BlobProps {
  id: string;
  size: number;
  color: string;
  top: number;
  left?: number;
  right?: number;
}

const Blob: React.FC<BlobProps> = ({ id, size, color, top, left, right }) => {
  const box = size + BLUR * 2;
  return (
    <Svg
      width={box}
      height={box}
      style={{
        position: 'absolute',
        top: top - BLUR,
        ...(left !== undefined ? { left: left - BLUR } : {}),
        ...(right !== undefined ? { right: right - BLUR } : {}),
      }}>
      <Defs>
        <RadialGradient id={id} cx="50%" cy="50%" r="50%">
          <Stop offset="0" stopColor={color} stopOpacity={0.95} />
          <Stop offset="0.35" stopColor={color} stopOpacity={0.75} />
          <Stop offset="0.65" stopColor={color} stopOpacity={0.3} />
          <Stop offset="1" stopColor={color} stopOpacity={0} />
        </RadialGradient>
      </Defs>
      <Rect width={box} height={box} fill={`url(#${id})`} />
    </Svg>
  );
};

const Blobs: React.FC = () => {
  const { colors, mode } = useTheme();
  return (
    <View pointerEvents="none" style={StyleSheet.absoluteFill}>
      <Blob
        id={`blob1-${mode}`}
        size={260}
        color={colors.blob1}
        top={-80}
        right={-80}
      />
      <Blob
        id={`blob2-${mode}`}
        size={240}
        color={colors.blob2}
        top={420}
        left={-120}
      />
      <Blob
        id={`blob3-${mode}`}
        size={260}
        color={colors.blob3}
        top={580}
        right={-110}
      />
    </View>
  );
};

export default Blobs;

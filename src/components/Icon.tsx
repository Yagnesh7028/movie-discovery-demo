import React from 'react';
import Svg, { Circle, Path } from 'react-native-svg';

export type IconName =
  | 'star'
  | 'home'
  | 'explore'
  | 'saved'
  | 'heart'
  | 'heartOutline'
  | 'bookmark'
  | 'back'
  | 'arrow'
  | 'search'
  | 'sun'
  | 'moon'
  | 'filter'
  | 'plus'
  | 'check'
  | 'close'
  | 'minus';

// Line icons taken from the Movie Explorer design (24x24 grid, 2px stroke).
const HEART =
  'M20.8 5.6a5.5 5.5 0 0 0-7.8 0L12 6.7l-1-1.1a5.5 5.5 0 0 0-7.8 7.8L12 22l8.8-8.6a5.5 5.5 0 0 0 0-7.8z';
const BOOKMARK = 'M6 3h12v18l-6-4-6 4z';
const STAR =
  'M12 2l3.1 6.3 6.9 1-5 4.9 1.2 6.8L12 17.8 5.8 21l1.2-6.8-5-4.9 6.9-1z';

const PATHS: Record<Exclude<IconName, 'search' | 'explore' | 'sun'>, string> =
  {
    star: STAR,
    home: 'M3 11l9-8 9 8v9a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z',
    saved: BOOKMARK,
    bookmark: BOOKMARK,
    heart: HEART,
    heartOutline: HEART,
    back: 'M15 18l-6-6 6-6',
    arrow: 'M7 17L17 7M8 7h9v9',
    moon: 'M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z',
    filter: 'M4 6h16M7 12h10M10 18h4',
    plus: 'M12 5v14M5 12h14',
    check: 'M20 6L9 17l-5-5',
    close: 'M18 6L6 18M6 6l12 12',
    minus: 'M5 12h14',
  };

interface IconProps {
  name: IconName;
  size?: number;
  color?: string;
  /** Fill the shape (used for active heart / bookmark states). */
  filled?: boolean;
  strokeWidth?: number;
}

const Icon: React.FC<IconProps> = ({
  name,
  size = 20,
  color = '#17122E',
  filled,
  strokeWidth = 2,
}) => {
  const isFilled = filled ?? name === 'heart';
  const common = {
    stroke: color,
    strokeWidth,
    strokeLinecap: 'round' as const,
    strokeLinejoin: 'round' as const,
  };

  let body: React.ReactNode;
  if (name === 'search' || name === 'explore') {
    body = (
      <>
        <Circle cx={11} cy={11} r={7} fill="none" {...common} />
        <Path d="M21 21l-4.3-4.3" fill="none" {...common} />
      </>
    );
  } else if (name === 'sun') {
    body = (
      <>
        <Circle cx={12} cy={12} r={4} fill="none" {...common} />
        <Path
          d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"
          fill="none"
          {...common}
        />
      </>
    );
  } else {
    body = (
      <Path d={PATHS[name]} fill={isFilled ? color : 'none'} {...common} />
    );
  }

  return (
    <Svg width={size} height={size} viewBox="0 0 24 24">
      {body}
    </Svg>
  );
};

export default Icon;

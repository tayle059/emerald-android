import React from 'react';
import Svg, { Path, Circle } from 'react-native-svg';

type Props = { color?: string; size?: number };

export const HomeIcon = ({ color = '#fff', size = 24 }: Props) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
    <Path d="M3 10.5 12 3l9 7.5V21a1 1 0 0 1-1 1h-5v-7H9v7H4a1 1 0 0 1-1-1v-10.5Z" stroke={color} strokeWidth={1.5} strokeLinejoin="round" />
  </Svg>
);

export const MoonIcon = ({ color = '#fff', size = 24 }: Props) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
    <Path d="M21 12.5A8.5 8.5 0 1 1 11.5 3 7 7 0 0 0 21 12.5Z" stroke={color} strokeWidth={1.5} />
  </Svg>
);

export const LotusIcon = ({ color = '#fff', size = 24 }: Props) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
    <Path d="M12 20c6-2 8-6 8-10-3 1-5 2-8 6-3-4-5-5-8-6 0 4 2 8 8 10Z" stroke={color} strokeWidth={1.5} strokeLinejoin="round" />
  </Svg>
);

export const MusicIcon = ({ color = '#fff', size = 24 }: Props) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
    <Path d="M9 18a3 3 0 1 0 0-6 3 3 0 0 0 0 6Zm0 0V6l12-2v8" stroke={color} strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round" />
  </Svg>
);

export const UserIcon = ({ color = '#fff', size = 24 }: Props) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
    <Circle cx="12" cy="7" r="4" stroke={color} strokeWidth={1.5} />
    <Path d="M4 21a8 8 0 0 1 16 0" stroke={color} strokeWidth={1.5} strokeLinecap="round" />
  </Svg>
);

export const JournalIcon = ({ color = '#fff', size = 24 }: Props) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
    <Path d="M6 3h12a1 1 0 0 1 1 1v16a1 1 0 0 1-1 1H6a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2Z" stroke={color} strokeWidth={1.5} />
    <Path d="M8 7h8M8 11h8M8 15h6" stroke={color} strokeWidth={1.5} strokeLinecap="round" />
  </Svg>
);

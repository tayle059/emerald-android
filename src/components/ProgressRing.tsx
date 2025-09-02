import React from 'react';
import Svg, { Circle } from 'react-native-svg';
import { useTokens } from 'src/theme/ThemeProvider';

type Props = {
  size?: number;
  stroke?: number;
  progress: number; // 0..1
  label?: string;
};

export default function ProgressRing({ size = 120, stroke = 10, progress, label }: Props) {
  const t = useTokens();
  const radius = (size - stroke) / 2;
  const circumference = 2 * Math.PI * radius;
  const clamp = Math.max(0, Math.min(1, progress || 0));
  const dash = circumference * clamp;
  return (
    <Svg width={size} height={size}>
      <Circle cx={size / 2} cy={size / 2} r={radius} stroke={t.color.chip} strokeWidth={stroke} fill="none" />
      <Circle
        cx={size / 2}
        cy={size / 2}
        r={radius}
        stroke={t.color.primary200}
        strokeWidth={stroke}
        fill="none"
        strokeDasharray={`${dash}, ${circumference}`}
        strokeLinecap="round"
        transform={`rotate(-90 ${size / 2} ${size / 2})`}
      />
    </Svg>
  );
}


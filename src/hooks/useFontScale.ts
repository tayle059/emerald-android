import { PixelRatio } from 'react-native';

// Returns a function that scales a base font size by the system fontScale,
// clamped to keep layouts stable.
export default function useFontScale() {
  const fs = PixelRatio.getFontScale?.() ?? 1;
  const clamp = (n: number, min: number, max: number) => Math.max(min, Math.min(max, n));
  return (baseSize: number, { min = 0.9, max = 1.3 }: { min?: number; max?: number } = {}) => {
    const factor = clamp(fs, min, max);
    return Math.round(baseSize * factor);
  };
}


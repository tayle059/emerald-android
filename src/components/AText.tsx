import React from 'react';
import { Text as RNText, TextProps as RNTextProps } from 'react-native';
import useFontScale from 'src/hooks/useFontScale';
import { useTokens } from 'src/theme/ThemeProvider';

type Props = RNTextProps & {
  size?: number; // explicit px size (overrides variant)
  variant?: 'xs' | 'sm' | 'md' | 'lg' | 'xl' | 'xxl';
  color?: string;
  weight?: 'normal' | '600' | '700';
};

export default function AText({ size, variant = 'md', color, weight = 'normal', style, children, ...rest }: Props) {
  const scale = useFontScale();
  const t = useTokens();
  const base = size ?? t.type[variant] ?? 16;
  return (
    <RNText
      allowFontScaling
      style={[{ fontSize: scale(base), color: color ?? t.color.text, fontWeight: weight as any }, style]}
      {...rest}
    >
      {children}
    </RNText>
  );
}

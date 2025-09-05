import React from 'react';
import { View, ViewProps } from 'react-native';
import { BlurView } from 'expo-blur';
import { useTokens, useThemeMode } from 'src/theme/ThemeProvider';

type Props = ViewProps & {
  blurred?: boolean;
  elevated?: boolean;
  compactShadow?: boolean;
};

export default function Card({ style, children, blurred, elevated = true, compactShadow = false, ...rest }: Props) {
  const t = useTokens();
  const { mode } = useThemeMode();
  const isLight = mode === 'light';
  const baseShadow = elevated
    ? (
        compactShadow
          ? {
              shadowColor: '#000',
              shadowOpacity: 0.08,
              shadowRadius: 1.5,
              shadowOffset: { width: 0, height: 1 },
              elevation: 1,
            }
          : {
              shadowColor: '#000',
              shadowOpacity: 0.2,
              shadowRadius: 12,
              shadowOffset: { width: 0, height: 6 },
              elevation: 6,
            }
      )
    : null;

  const border = { borderWidth: 1, borderColor: isLight ? 'rgba(0,0,0,0.06)' : 'rgba(255,255,255,0.08)' } as const;

  const content = (
    <View
      style={[
        {
          backgroundColor: blurred
            ? (isLight ? 'rgba(134,227,206,0.60)' : 'rgba(20,24,58,0.6)')
            : t.color.card,
          borderRadius: t.radii.lg,
          overflow: 'hidden',
        },
        border,
        baseShadow as any,
        style
      ]}
      {...rest}
    >
      {children}
    </View>
  );

  if (blurred) {
    return (
      <BlurView intensity={30} tint="dark" style={{ borderRadius: t.radii.lg, overflow: 'hidden' }}>
        {content}
      </BlurView>
    );
  }
  return content;
}

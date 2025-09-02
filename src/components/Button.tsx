import React from 'react';
import { Pressable, Text, ActivityIndicator } from 'react-native';
import { useTokens } from 'src/theme/ThemeProvider';
import { largeHitSlop } from 'src/utils/a11y';
import useFontScale from 'src/hooks/useFontScale';

type Props = {
  title: string;
  onPress?: () => void;
  loading?: boolean;
  variant?: 'primary' | 'secondary' | 'ghost';
};

export default function Button({ title, onPress, loading, variant = 'primary' }: Props) {
  const t = useTokens();
  const scale = useFontScale();
  const bgFallback = variant === 'primary' ? t.color.primary : variant === 'secondary' ? t.color.primary200 : 'transparent';
  return (
    <Pressable
      accessibilityRole="button"
      hitSlop={largeHitSlop}
      onPress={onPress}
      disabled={loading}
      style={{
        borderRadius: t.radii.lg,
        backgroundColor: bgFallback,
        paddingHorizontal: t.spacing.xl,
        paddingVertical: t.spacing.lg,
        alignItems: 'center',
        justifyContent: 'center'
      }}
      android_ripple={{ color: t.color.primary200, borderless: false }}
    >
      {loading ? (
        <ActivityIndicator color={t.color.text} />
      ) : (
        <Text style={{ color: t.color.text, fontSize: scale(16), fontWeight: '600' }}>{title}</Text>
      )}
    </Pressable>
  );
}

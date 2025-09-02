import React from 'react';
import { Pressable, Text } from 'react-native';
import { useTokens } from 'src/theme/ThemeProvider';
import { largeHitSlop } from 'src/utils/a11y';

type Props = {
  label: string;
  selected?: boolean;
  onPress?: () => void;
};

export default function Chip({ label, selected, onPress }: Props) {
  const t = useTokens();
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      hitSlop={largeHitSlop}
      style={{
        paddingHorizontal: t.spacing.lg,
        paddingVertical: t.spacing.sm,
        backgroundColor: selected ? t.color.primary200 : t.color.chip,
        borderRadius: 999
      }}
    >
      <Text style={{ color: t.color.text }}>{label}</Text>
    </Pressable>
  );
}

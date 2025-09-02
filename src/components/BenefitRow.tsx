import React from 'react';
import { View, Text } from 'react-native';
import { useTokens } from 'src/theme/ThemeProvider';

type Props = { text: string };

export default function BenefitRow({ text }: Props) {
  const t = useTokens();
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: t.spacing.sm }}>
      <Text style={{ color: t.color.primary200, marginRight: t.spacing.sm }}>✓</Text>
      <Text style={{ color: t.color.text }}>{text}</Text>
    </View>
  );
}


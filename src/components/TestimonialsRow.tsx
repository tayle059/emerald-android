import React from 'react';
import { View, Text } from 'react-native';
import { useTokens } from 'src/theme/ThemeProvider';

type Testimonial = { quote: string; author?: string };

type Props = { items: Testimonial[] };

export default function TestimonialsRow({ items }: Props) {
  const t = useTokens();
  return (
    <View style={{ flexDirection: 'row' }}>
      {items.map((it, i) => (
        <View key={i} style={{ backgroundColor: t.color.card, borderRadius: t.radii.md, padding: t.spacing.lg, marginRight: t.spacing.lg, width: 240 }}>
          <Text style={{ color: t.color.text, marginBottom: t.spacing.sm }}>“{it.quote}”</Text>
          {!!it.author && <Text style={{ color: t.color.textDim }}>— {it.author}</Text>}
        </View>
      ))}
    </View>
  );
}


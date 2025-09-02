import React from 'react';
import { Pressable, View } from 'react-native';
import { useTokens } from 'src/theme/ThemeProvider';
import Badge from './Badge';
import Card from './Card';
import AText from './AText';

type Props = {
  title: string;
  price: string;
  subline?: string;
  best?: boolean;
  selected?: boolean;
  onPress?: () => void;
};

export default function PlanTile({ title, price, subline, best, selected, onPress }: Props) {
  const t = useTokens();
  return (
    <Card elevated blurred style={{ padding: t.spacing.lg, borderColor: selected ? t.color.primary200 : undefined, borderWidth: selected ? 2 : 1 }}>
      <Pressable onPress={onPress} accessibilityRole="button" accessibilityState={{ selected }}>
        {best ? <Badge label="Free trial" /> : null}
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: best ? t.spacing.sm : 0 }}>
          <View>
            <AText variant="md" weight="600">{title}</AText>
            {!!subline && <AText variant="sm" color={t.color.textDim} style={{ marginTop: 4 }}>{subline}</AText>}
          </View>
          <AText variant="md">{price}</AText>
        </View>
      </Pressable>
    </Card>
  );
}

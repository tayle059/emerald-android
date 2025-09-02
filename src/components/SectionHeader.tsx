import React from 'react';
import { View, Text, Pressable, ViewProps } from 'react-native';
import { useTokens } from 'src/theme/ThemeProvider';

type Props = ViewProps & {
  title: string;
  actionLabel?: string;
  onActionPress?: () => void;
};

export default function SectionHeader({ title, actionLabel, onActionPress, style, ...rest }: Props) {
  const t = useTokens();
  return (
    <View style={[{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: t.spacing.lg }, style]} {...rest}>
      <Text style={{ color: t.color.text, fontSize: 22, fontWeight: '600' }}>{title}</Text>
      {actionLabel ? (
        <Pressable accessibilityRole="button" onPress={onActionPress} hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}>
          <Text style={{ color: t.color.textDim }}>{actionLabel}</Text>
        </Pressable>
      ) : null}
    </View>
  );
}


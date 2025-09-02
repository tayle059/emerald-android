import React from 'react';
import { View, Text, ViewProps } from 'react-native';
import { useTokens } from 'src/theme/ThemeProvider';

type Props = ViewProps & { label: string };

export default function Badge({ label, style, ...rest }: Props) {
  const t = useTokens();
  return (
    <View
      style={[{
        alignSelf: 'flex-start',
        backgroundColor: t.color.primary200,
        paddingHorizontal: t.spacing.md,
        paddingVertical: 4,
        borderRadius: 999
      }, style]}
      {...rest}
    >
      <Text style={{ color: t.color.text, fontWeight: '600' }}>{label}</Text>
    </View>
  );
}


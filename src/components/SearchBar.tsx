import React from 'react';
import { View, TextInput, Text } from 'react-native';
import { useTokens } from 'src/theme/ThemeProvider';

type Props = {
  placeholder?: string;
  value?: string;
  onChangeText?: (t: string) => void;
};

export default function SearchBar({ placeholder = 'Search', value, onChangeText }: Props) {
  const t = useTokens();
  return (
    <View style={{ backgroundColor: t.color.card, borderRadius: 999, paddingHorizontal: t.spacing.lg, paddingVertical: t.spacing.sm, flexDirection: 'row', alignItems: 'center' }}>
      <Text style={{ color: t.color.textDim, marginRight: t.spacing.sm }}>🔍</Text>
      <TextInput
        placeholder={placeholder}
        placeholderTextColor={t.color.textDim}
        value={value}
        onChangeText={onChangeText}
        style={{ color: t.color.text, height: 40, flex: 1 }}
        accessibilityLabel={placeholder}
        returnKeyType="search"
      />
    </View>
  );
}

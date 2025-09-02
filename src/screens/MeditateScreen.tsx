import React from 'react';
import { View, Text, ScrollView } from 'react-native';
import { useTokens } from 'src/theme/ThemeProvider';
import Card from 'src/components/Card';

export default function MeditateScreen() {
  const t = useTokens();
  return (
    <View style={{ flex: 1, backgroundColor: t.color.surface }}>
      <ScrollView contentContainerStyle={{ padding: t.spacing.xl }}>
        <Text style={{ color: t.color.text, fontSize: 28, marginBottom: t.spacing.lg }}>Meditate</Text>
        <Text style={{ color: t.color.textDim, marginBottom: t.spacing.lg }}>Courses</Text>
        <ScrollView horizontal showsHorizontalScrollIndicator={false}>
          {[1,2,3].map((i) => (
            <Card key={i} style={{ width: 220, height: 140, marginRight: t.spacing.lg }} />
          ))}
        </ScrollView>
        <Text style={{ color: t.color.textDim, marginVertical: t.spacing.lg }}>Single Sessions</Text>
        <View>
          {[1,2,3,4].map((i) => (
            <Card key={i} style={{ height: 100, marginBottom: t.spacing.lg }} />
          ))}
        </View>
      </ScrollView>
    </View>
  );
}

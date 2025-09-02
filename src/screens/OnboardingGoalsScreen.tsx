import React, { useState } from 'react';
import { View, Text } from 'react-native';
import Chip from 'src/components/Chip';
import Button from 'src/components/Button';
import { useTokens } from 'src/theme/ThemeProvider';
import AText from 'src/components/AText';
import { setGoals as persistGoals } from 'src/storage/OnboardingStore';

export default function OnboardingGoalsScreen({ navigation }: any) {
  const t = useTokens();
  const [goals, setGoals] = useState<string[]>([]);
  const toggle = (g: string) => setGoals((prev) => (prev.includes(g) ? prev.filter((x) => x !== g) : [...prev, g]));
  return (
    <View style={{ flex: 1, backgroundColor: t.color.surface, padding: t.spacing.xl }}>
      <AText variant="xl" style={{ marginBottom: t.spacing.lg }}>Your goals</AText>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', marginBottom: t.spacing.xl }}>
        {['Sleep', 'Stress', 'Focus'].map((g, idx) => (
          <View key={g} style={{ marginRight: t.spacing.sm, marginBottom: t.spacing.sm }}>
            <Chip label={g} selected={goals.includes(g)} onPress={() => toggle(g)} />
          </View>
        ))}
      </View>
      <Button title="Continue" onPress={async () => {
        await persistGoals(goals);
        navigation.navigate('OnboardingNotifications');
      }} />
    </View>
  );
}

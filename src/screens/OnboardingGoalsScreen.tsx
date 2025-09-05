import React, { useMemo, useState } from 'react';
import { View, Text, Pressable, ScrollView } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import Button from 'src/components/Button';
import { useTokens, useThemeMode } from 'src/theme/ThemeProvider';
import AText from 'src/components/AText';
import { setGoals as persistGoals } from 'src/storage/OnboardingStore';

type Goal = { key: string; title: string; emoji: string; desc: string; gradient: [string, string] };

const GOALS: Goal[] = [
  { key: 'sleep', title: 'Better Sleep', emoji: '😴', desc: 'Fall asleep faster and wake up rested.', gradient: ['#8EC5FC', '#E0C3FC'] },
  { key: 'stress', title: 'Less Stress', emoji: '😌', desc: 'Calm your mind and unwind daily.', gradient: ['#A1FFCE', '#FAFFD1'] },
  { key: 'focus', title: 'Deep Focus', emoji: '🧠', desc: 'Stay centered and productive.', gradient: ['#FAD0C4', '#FFD1FF'] },
  { key: 'anxiety', title: 'Ease Anxiety', emoji: '🌿', desc: 'Build resilience with breathwork.', gradient: ['#C6FFDD', '#FBD786'] },
  { key: 'energy', title: 'More Energy', emoji: '⚡️', desc: 'Recharge and feel more alive.', gradient: ['#FEE140', '#FA709A'] },
  { key: 'mindfulness', title: 'Mindfulness', emoji: '🧘', desc: 'Be present and aware.', gradient: ['#F6D365', '#FDA085'] },
  { key: 'gratitude', title: 'Gratitude', emoji: '🙏', desc: 'Notice the good each day.', gradient: ['#A18CD1', '#FBC2EB'] },
  { key: 'selfcare', title: 'Self‑Care', emoji: '🛁', desc: 'Make time to recharge.', gradient: ['#84FAB0', '#8FD3F4'] },
];

export default function OnboardingGoalsScreen({ navigation }: any) {
  const t = useTokens();
  const { mode } = useThemeMode();
  const isLight = mode === 'light';
  const [goals, setGoals] = useState<string[]>([]);
  const toggle = (key: string) => setGoals((prev) => (prev.includes(key) ? prev.filter((x) => x !== key) : [...prev, key]));
  const canContinue = goals.length > 0;
  const selectedInfo = useMemo(() => {
    if (goals.length === 0) return null;
    const g = GOALS.find(x => x.key === goals[0]);
    return g ? `${g.emoji} ${g.title}: ${g.desc}` : null;
  }, [goals]);

  return (
    <ScrollView style={{ flex: 1, backgroundColor: t.color.surface }} contentContainerStyle={{ padding: t.spacing.xl }}>
      <AText variant="xl" style={{ marginBottom: t.spacing.sm }}>Your goals</AText>
      <AText variant="sm" color={t.color.textDim} style={{ marginBottom: t.spacing.xl }}>Choose what you want to improve. You can change this later.</AText>

      <View style={{ flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between' }}>
        {GOALS.map((g) => {
          const selected = goals.includes(g.key);
          return (
            <Pressable
              key={g.key}
              onPress={() => toggle(g.key)}
              accessibilityRole="button"
              style={{ width: '48%', marginBottom: t.spacing.md }}
            >
              <LinearGradient
                colors={g.gradient}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
                style={{ borderRadius: 16, padding: 14, opacity: selected ? 1 : 0.9 }}
              >
                <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 6 }}>
                  <Text style={{ fontSize: 22, marginRight: 8 }}>{g.emoji}</Text>
                  <AText variant="md">{g.title}</AText>
                </View>
                <AText variant="xs" color={t.color.text} style={{ opacity: 0.85 }}>{g.desc}</AText>
                {selected && (
                  <View style={{ position: 'absolute', top: 8, right: 8, backgroundColor: isLight ? 'rgba(255,255,255,0.85)' : 'rgba(0,0,0,0.35)', paddingHorizontal: 8, paddingVertical: 4, borderRadius: 999 }}>
                    <AText variant="xs">Selected ✓</AText>
                  </View>
                )}
              </LinearGradient>
            </Pressable>
          );
        })}
      </View>

      {selectedInfo && (
        <View style={{ marginTop: t.spacing.sm, padding: 12, borderRadius: 12, backgroundColor: isLight ? 'rgba(0,0,0,0.05)' : 'rgba(255,255,255,0.06)', borderWidth: 1, borderColor: isLight ? 'rgba(0,0,0,0.06)' : 'rgba(255,255,255,0.08)' }}>
          <AText variant="xs" color={t.color.textDim}>{selectedInfo}</AText>
        </View>
      )}

      <View style={{ height: t.spacing.xl }} />
      <Button title={canContinue ? 'Continue' : 'Select at least one'} onPress={async () => {
        if (!canContinue) return;
        await persistGoals(goals);
        navigation.navigate('OnboardingNotifications');
      }} />
      <Pressable onPress={() => navigation.navigate('OnboardingNotifications')} accessibilityRole="button" style={{ alignSelf: 'center', marginTop: t.spacing.md }}>
        <AText variant="sm" color={t.color.textDim}>Skip for now</AText>
      </Pressable>
    </ScrollView>
  );
}

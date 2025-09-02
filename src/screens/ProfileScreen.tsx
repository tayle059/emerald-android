import React from 'react';
import { View, Text, Switch, Alert } from 'react-native';
import { useTokens, useThemeMode } from 'src/theme/ThemeProvider';
import AText from 'src/components/AText';
import { useNavigation } from '@react-navigation/native';
import { reset as resetOnboarding } from 'src/storage/OnboardingStore';
import { useToast } from 'src/components/Toast';
import ProgressRing from 'src/components/ProgressRing';
import { getStats, setReminders, getReminders } from 'src/storage/ProgressStore';

export default function ProfileScreen() {
  const t = useTokens();
  const { mode, setMode } = useThemeMode();
  const nav = useNavigation<any>();
  const toast = useToast();
  const [streak, setStreak] = React.useState(0);
  const [totalSeconds, setTotalSeconds] = React.useState(0);
  const [dailySeconds, setDailySeconds] = React.useState(0);
  const [reminders, setRemindersState] = React.useState(false);
  const dailyGoal = 10 * 60; // 10 minutes

  React.useEffect(() => {
    (async () => {
      const s = await getStats();
      setStreak(s.streak);
      setTotalSeconds(s.totalSeconds);
      setDailySeconds(s.dailySeconds);
      setRemindersState(await getReminders());
    })();
  }, []);

  const fmtTime = (secs: number) => {
    const h = Math.floor(secs / 3600);
    const m = Math.floor((secs % 3600) / 60);
    return h > 0 ? `${h}h ${m}m` : `${m}m`;
  };

  return (
    <View style={{ flex: 1, backgroundColor: t.color.surface, padding: t.spacing.xl }}>
      <AText variant="xl" style={{ marginBottom: t.spacing.xl }}>Profile</AText>

      <View style={{ flexDirection: 'row', alignItems: 'center' }}>
        <ProgressRing progress={Math.min(1, dailySeconds / dailyGoal)} />
        <View style={{ marginLeft: t.spacing.xl }}>
          <AText variant="lg" style={{ marginBottom: t.spacing.sm }}>Daily goal</AText>
          <AText variant="sm" color={t.color.textDim}>{fmtTime(dailySeconds)} / {fmtTime(dailyGoal)}</AText>
        </View>
      </View>

      <View style={{ height: t.spacing.xl }} />

      <AText variant="sm" color={t.color.textDim} style={{ marginBottom: t.spacing.sm }}>Streak</AText>
      <AText variant="lg" style={{ marginBottom: t.spacing.lg }}>{streak} days</AText>
      <AText variant="sm" color={t.color.textDim} style={{ marginBottom: t.spacing.sm }}>Time meditated</AText>
      <AText variant="lg" style={{ marginBottom: t.spacing.lg }}>{fmtTime(totalSeconds)}</AText>

      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: t.spacing.xl }}>
        <AText>Reminders</AText>
        <Switch value={reminders} onValueChange={async (v) => { setRemindersState(v); await setReminders(v); }} />
      </View>
      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: t.spacing.lg }}>
        <AText>Dark Mode</AText>
        <Switch value={mode !== 'light'} onValueChange={(v) => setMode(v ? 'dark' : 'light')} />
      </View>
      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: t.spacing.lg }}>
        <AText>Downloads</AText>
        <Text onPress={() => nav.navigate('Downloads')} style={{ color: t.color.primary200 }}>Manage</Text>
      </View>
      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: t.spacing.lg }}>
        <AText>Reset Onboarding</AText>
        <Text
          onPress={() => {
            Alert.alert('Reset onboarding', 'This will restart the onboarding flow.', [
              { text: 'Cancel', style: 'cancel' },
              { text: 'Reset', style: 'destructive', onPress: async () => {
                await resetOnboarding();
                toast.show('Onboarding reset');
                nav.reset({ index: 0, routes: [{ name: 'OnboardingWelcome' }] });
              }}
            ]);
          }}
          style={{ color: t.color.primary200 }}
          accessibilityRole="button"
        >
          Reset
        </Text>
      </View>
    </View>
  );
}

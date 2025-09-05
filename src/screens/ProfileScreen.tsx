import React from 'react';
import { View, Text, Switch, Alert, Pressable, ScrollView } from 'react-native';
import { useTokens, useThemeMode } from 'src/theme/ThemeProvider';
import AText from 'src/components/AText';
import { useNavigation } from '@react-navigation/native';
import { reset as resetOnboarding } from 'src/storage/OnboardingStore';
import { useToast } from 'src/components/Toast';
import ProgressRing from 'src/components/ProgressRing';
import { getStats, setReminders, getReminders } from 'src/storage/ProgressStore';
import { loadEntries, JournalEntry } from 'src/storage/JournalStore';
import { isLockEnabled, setLockEnabled } from 'src/privacy/AppLock';

export default function ProfileScreen() {
  const t = useTokens();
  const { mode, setMode } = useThemeMode();
  const nav = useNavigation<any>();
  const toast = useToast();
  const [streak, setStreak] = React.useState(0);
  const [totalSeconds, setTotalSeconds] = React.useState(0);
  const [dailySeconds, setDailySeconds] = React.useState(0);
  const [reminders, setRemindersState] = React.useState(false);
  const [journalLock, setJournalLock] = React.useState(true);
  const [emojiCounts, setEmojiCounts] = React.useState<Record<string, number>>({});
  const [trendMsg, setTrendMsg] = React.useState<string>('');
  const [trendMode, setTrendMode] = React.useState<'weekly' | 'monthly'>('weekly');
  const dailyGoal = 10 * 60; // 10 minutes

  React.useEffect(() => {
    (async () => {
      const s = await getStats();
      setStreak(s.streak);
      setTotalSeconds(s.totalSeconds);
      setDailySeconds(s.dailySeconds);
      setRemindersState(await getReminders());
      // Load journal entries to compute mood stats
      const entries = await loadEntries();
      computeMoodStats(entries);
      computeTrend(entries, trendMode);
      setJournalLock(await isLockEnabled());
    })();
  }, [trendMode]);

  const fmtTime = (secs: number) => {
    const h = Math.floor(secs / 3600);
    const m = Math.floor((secs % 3600) / 60);
    return h > 0 ? `${h}h ${m}m` : `${m}m`;
  };

  const moods = ['😊','🙂','😐','😔','😤','😴'];
  const moodScore: Record<string, number> = { '😊': 5, '🙂': 4, '😐': 3, '😔': 2, '😤': 1, '😴': 3 };

  function computeMoodStats(entries: JournalEntry[]) {
    const counts: Record<string, number> = {};
    for (const m of moods) counts[m] = 0;
    for (const e of entries) {
      if (e.mood && counts.hasOwnProperty(e.mood)) counts[e.mood] += 1;
    }
    setEmojiCounts(counts);
  }

  function computeTrend(entries: JournalEntry[], mode: 'weekly'|'monthly') {
    const now = Date.now();
    const oneDay = 24 * 60 * 60 * 1000;
    const curWindow = mode === 'weekly' ? 7 * oneDay : 30 * oneDay;
    const prevWindow = curWindow;
    const curStart = now - curWindow;
    const prevStart = now - curWindow - prevWindow;
    const prevEnd = now - curWindow;

    const inRange = (t: number | undefined, a: number, b: number) => typeof t === 'number' && t >= a && t < b;
    const curEntries = entries.filter(e => inRange(e.createdAt, curStart, now));
    const prevEntries = entries.filter(e => inRange(e.createdAt, prevStart, prevEnd));

    const avg = (arr: JournalEntry[]) => {
      if (arr.length === 0) return 0;
      let sum = 0, n = 0;
      for (const e of arr) {
        const s = e.mood ? (moodScore[e.mood] || 0) : 0;
        if (s > 0) { sum += s; n++; }
      }
      return n === 0 ? 0 : sum / n;
    };
    const cur = avg(curEntries);
    const prev = avg(prevEntries);
    if (prev === 0 && cur === 0) { setTrendMsg('Your reflections will shape a brighter path.'); return; }
    const delta = cur - prev;
    const eps = 0.1; // small threshold to avoid noise
    if (delta > eps) {
      setTrendMsg(mode === 'weekly'
        ? 'Weekly trend is up — keep nurturing what helps you feel good.'
        : 'Monthly trend is up — beautiful progress. Keep going.');
    } else if (delta < -eps) {
      setTrendMsg(mode === 'weekly'
        ? 'A tougher week — you’re not alone. Small steps forward count.'
        : 'This month had ups and downs — be kind to yourself.');
    } else {
      setTrendMsg(mode === 'weekly'
        ? 'Weekly mood is steady — consistency builds resilience.'
        : 'Monthly mood is steady — keep showing up.');
    }
  }

  return (
    <ScrollView style={{ flex: 1, backgroundColor: t.color.surface }} contentContainerStyle={{ padding: t.spacing.xl, paddingBottom: t.spacing.xl }}>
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

      {/* Mood frequency bar graph */
      }
      <AText variant="sm" color={t.color.textDim} style={{ marginBottom: t.spacing.sm }}>Mood frequency</AText>
      <View style={{ height: 120, flexDirection: 'row', alignItems: 'flex-end', justifyContent: 'space-between', backgroundColor: 'transparent', marginBottom: t.spacing.sm }}>
        {moods.map((m) => {
          const max = Math.max(1, ...moods.map(x => emojiCounts[x] || 0));
          const count = emojiCounts[m] || 0;
          const h = Math.round((count / max) * 100);
          return (
            <View key={m} style={{ alignItems: 'center', width: 44 }}>
              <View style={{ height: 100, width: 28, justifyContent: 'flex-end', backgroundColor: 'transparent', borderRadius: 6, overflow: 'hidden' }}>
                <View style={{ height: h, backgroundColor: t.color.primary200, borderRadius: 6 }} />
              </View>
              <Text style={{ marginTop: 6, fontSize: 18 }}>{m}</Text>
              <AText variant="xs" color={t.color.textDim}>{count}</AText>
            </View>
          );
        })}
      </View>
      {/* Trend toggle + message */}
      <View style={{ flexDirection: 'row', alignItems: 'center', marginTop: t.spacing.md, marginBottom: t.spacing.sm }}>
        {(['weekly','monthly'] as const).map((m) => (
          <Pressable
            key={m}
            onPress={() => setTrendMode(m)}
            style={{
              marginRight: 8,
              paddingVertical: 6,
              paddingHorizontal: 10,
              borderRadius: 999,
              backgroundColor: trendMode === m ? t.color.primary200 : t.color.card,
              borderWidth: trendMode === m ? 0 : 1,
              borderColor: 'rgba(255,255,255,0.15)'
            }}
          >
            <Text style={{ color: t.color.text }}>{m === 'weekly' ? 'Weekly' : 'Monthly'}</Text>
          </Pressable>
        ))}
      </View>
      {!!trendMsg && <AText variant="sm" style={{ marginBottom: t.spacing.lg }}>{trendMsg}</AText>}

      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: t.spacing.xl }}>
        <AText>Reminders</AText>
        <Switch value={reminders} onValueChange={async (v) => { setRemindersState(v); await setReminders(v); }} />
      </View>
      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: t.spacing.lg }}>
        <AText>Dark Mode</AText>
        <Switch value={mode !== 'light'} onValueChange={(v) => setMode(v ? 'dark' : 'light')} />
      </View>
      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: t.spacing.lg }}>
        <AText>Lock Journal with biometrics</AText>
        <Switch
          value={journalLock}
          onValueChange={async (v) => {
            setJournalLock(v);
            await setLockEnabled(v);
          }}
        />
      </View>
      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: t.spacing.lg }}>
        <AText>Downloads</AText>
        <Text onPress={() => nav.navigate('Downloads')} style={{ color: t.color.primary200 }}>Manage</Text>
      </View>
      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: t.spacing.lg }}>
        <AText>Onboarding</AText>
        <Text
          onPress={() => {
            Alert.alert('Restart onboarding', 'This will restart the onboarding flow.', [
              { text: 'Cancel', style: 'cancel' },
              { text: 'Restart', style: 'destructive', onPress: async () => {
                await resetOnboarding();
                toast.show('Onboarding reset');
                nav.reset({ index: 0, routes: [{ name: 'OnboardingWelcome' }] });
              } }
            ]);
          }}
          style={{ color: t.color.primary200 }}
          accessibilityRole="button"
        >
          Reset
        </Text>
      </View>
    </ScrollView>
  );
}

import AsyncStorage from '@react-native-async-storage/async-storage';

const KEYS = {
  totalSeconds: 'emerald:totalSeconds',
  dailySeconds: 'emerald:dailySeconds',
  lastDate: 'emerald:lastDate',
  streak: 'emerald:streak',
  reminders: 'emerald:reminders'
} as const;

const todayKey = () => new Date().toISOString().slice(0, 10); // YYYY-MM-DD
const isYesterday = (iso: string) => {
  const d = new Date(iso);
  const y = new Date();
  y.setDate(y.getDate() - 1);
  return d.toISOString().slice(0,10) === y.toISOString().slice(0,10);
};

export async function getStats() {
  const [total, daily, last, streak, reminders] = await AsyncStorage.multiGet([
    KEYS.totalSeconds,
    KEYS.dailySeconds,
    KEYS.lastDate,
    KEYS.streak,
    KEYS.reminders
  ]);
  const toNum = (v: string | null) => (v ? parseInt(v, 10) || 0 : 0);
  return {
    totalSeconds: toNum(total?.[1] || null),
    dailySeconds: toNum(daily?.[1] || null),
    lastDate: last?.[1] || null,
    streak: toNum(streak?.[1] || null) || 0,
    reminders: (reminders?.[1] || '0') === '1'
  };
}

export async function addSeconds(seconds: number) {
  if (!seconds || seconds <= 0) return;
  const stats = await getStats();
  const today = todayKey();
  let streak = stats.streak;
  let lastDate = stats.lastDate;
  let daily = stats.dailySeconds;
  if (lastDate !== today) {
    streak = lastDate && isYesterday(lastDate) ? Math.max(1, streak + 1) : 1;
    daily = 0;
    lastDate = today;
  }
  const total = stats.totalSeconds + seconds;
  daily += seconds;
  await AsyncStorage.multiSet([
    [KEYS.totalSeconds, String(total)],
    [KEYS.dailySeconds, String(daily)],
    [KEYS.lastDate, lastDate],
    [KEYS.streak, String(streak)]
  ]);
  return { totalSeconds: total, dailySeconds: daily, lastDate, streak };
}

export async function setReminders(enabled: boolean) {
  await AsyncStorage.setItem(KEYS.reminders, enabled ? '1' : '0');
}

export async function getReminders() {
  const v = await AsyncStorage.getItem(KEYS.reminders);
  return (v || '0') === '1';
}


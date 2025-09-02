import AsyncStorage from '@react-native-async-storage/async-storage';

const KEY = 'emerald:onboarding:v1';

export type OnboardingState = {
  completed: boolean;
  goals: string[];
  notificationsEnabled: boolean;
  email?: string;
};

const defaults: OnboardingState = {
  completed: false,
  goals: [],
  notificationsEnabled: false,
};

async function read(): Promise<OnboardingState> {
  const raw = await AsyncStorage.getItem(KEY);
  if (!raw) return { ...defaults };
  try { return { ...defaults, ...(JSON.parse(raw) as OnboardingState) }; } catch { return { ...defaults }; }
}

async function write(state: OnboardingState) {
  await AsyncStorage.setItem(KEY, JSON.stringify(state));
}

export async function isCompleted(): Promise<boolean> {
  const s = await read();
  return !!s.completed;
}

export async function setGoals(goals: string[]) {
  const s = await read();
  s.goals = goals;
  await write(s);
}

export async function setNotificationsEnabled(enabled: boolean) {
  const s = await read();
  s.notificationsEnabled = enabled;
  await write(s);
}

export async function setEmail(email: string) {
  const s = await read();
  s.email = email;
  await write(s);
}

export async function setCompleted(value: boolean) {
  const s = await read();
  s.completed = value;
  await write(s);
}

export async function reset() {
  await AsyncStorage.removeItem(KEY);
}


import AsyncStorage from '@react-native-async-storage/async-storage';
import { Track } from 'src/audio/Track';

const KEY = 'emerald:player:v1';

export type PlayerPersisted = {
  queue: Track[];
  index: number;
  positionMillis: number;
};

export async function loadPlayerState(): Promise<PlayerPersisted | null> {
  try {
    const raw = await AsyncStorage.getItem(KEY);
    if (!raw) return null;
    const obj = JSON.parse(raw) as PlayerPersisted;
    if (!Array.isArray(obj.queue)) return null;
    return obj;
  } catch {
    return null;
  }
}

export async function savePlayerState(state: PlayerPersisted): Promise<void> {
  try {
    await AsyncStorage.setItem(KEY, JSON.stringify(state));
  } catch {}
}

export async function clearPlayerState(): Promise<void> {
  try { await AsyncStorage.removeItem(KEY); } catch {}
}


import AsyncStorage from '@react-native-async-storage/async-storage';
import * as FileSystem from 'expo-file-system';

export type JournalEntry = {
  id: string; // ISO date or uuid
  dateISO: string; // yyyy-mm-dd
  mood?: '😊' | '😐' | '😔' | '😤' | '😴' | string;
  text: string;
  audioUri?: string;
  transcript?: string;
  transcriptionStatus?: 'pending' | 'completed' | 'error';
  moodNote?: string;
  saved?: boolean;
  folder?: string;
  createdAt: number;
  updatedAt: number;
};

const KEY = 'quietly:journals:v1';

export async function loadEntries(): Promise<JournalEntry[]> {
  try {
    const raw = await AsyncStorage.getItem(KEY);
    if (!raw) return [];
    const arr = JSON.parse(raw) as JournalEntry[];
    return Array.isArray(arr) ? arr : [];
  } catch {
    return [];
  }
}

export async function saveEntries(entries: JournalEntry[]) {
  await AsyncStorage.setItem(KEY, JSON.stringify(entries));
}

export async function upsertEntry(entry: JournalEntry) {
  const list = await loadEntries();
  const idx = list.findIndex((e) => e.id === entry.id);
  const now = Date.now();
  if (idx >= 0) {
    const existing = list[idx];
    list[idx] = {
      ...existing,
      ...entry,
      createdAt: existing.createdAt, // preserve original creation time
      updatedAt: now,
    };
  } else {
    list.unshift({ ...entry, createdAt: entry.createdAt ?? now, updatedAt: now });
  }
  await saveEntries(list);
}

export async function deleteEntry(id: string, removeAudio = true) {
  const list = await loadEntries();
  const idx = list.findIndex((e) => e.id === id);
  if (idx < 0) return;
  const entry = list[idx];
  list.splice(idx, 1);
  await saveEntries(list);
  if (removeAudio && entry.audioUri) {
    try { await FileSystem.deleteAsync(entry.audioUri, { idempotent: true }); } catch {}
  }
}

export function todayISO() {
  const d = new Date();
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

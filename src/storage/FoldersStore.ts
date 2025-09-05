import AsyncStorage from '@react-native-async-storage/async-storage';

const KEY = 'quietly:folders:v1';

export async function loadFolders(): Promise<string[]> {
  try {
    const raw = await AsyncStorage.getItem(KEY);
    if (!raw) return [];
    const arr = JSON.parse(raw) as string[];
    return Array.isArray(arr) ? arr : [];
  } catch {
    return [];
  }
}

export async function saveFolders(names: string[]) {
  const uniq = Array.from(new Set(names.map((n) => n.trim()).filter(Boolean)));
  await AsyncStorage.setItem(KEY, JSON.stringify(uniq));
}

export async function addFolder(name: string) {
  const list = await loadFolders();
  const n = name.trim();
  if (!n) return;
  if (list.includes(n)) return;
  list.push(n);
  await saveFolders(list);
}

export async function removeFolder(name: string) {
  const list = await loadFolders();
  const next = list.filter((f) => f !== name);
  await saveFolders(next);
}


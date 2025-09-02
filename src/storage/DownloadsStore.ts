import AsyncStorage from '@react-native-async-storage/async-storage';
import * as FileSystem from 'expo-file-system';
import { Track } from 'src/audio/Track';

const KEY = 'emerald:downloads:v2';

type DownloadEntry = {
  id: string;
  localUri: string | null;
  size?: number;
  updatedAt: number;
};

type DownloadMap = Record<string, DownloadEntry>;

async function readMap(): Promise<DownloadMap> {
  const raw = await AsyncStorage.getItem(KEY);
  if (!raw) return {};
  try { return JSON.parse(raw) as DownloadMap; } catch { return {}; }
}

async function writeMap(map: DownloadMap) {
  await AsyncStorage.setItem(KEY, JSON.stringify(map));
}

function dir() { return FileSystem.documentDirectory + 'downloads/'; }

async function ensureDir() {
  const d = dir();
  const info = await FileSystem.getInfoAsync(d);
  if (!info.exists) await FileSystem.makeDirectoryAsync(d, { intermediates: true });
}

function pathFor(id: string, ext = 'mp3') { return dir() + `${id}.${ext}`; }

export async function getDownloads(): Promise<Set<string>> {
  const map = await readMap();
  return new Set(Object.values(map).filter(e => !!e.localUri).map(e => e.id));
}

export async function setDownloaded(id: string, downloaded: boolean) {
  // Back-compat toggle without actual URL context; if enabling, caller should use downloadTrack
  const map = await readMap();
  const cur = map[id];
  if (downloaded) {
    if (!cur?.localUri) {
      // No-op: without a track URL we cannot download; keep as pending null
      map[id] = { id, localUri: cur?.localUri ?? null, updatedAt: Date.now() };
    }
  } else {
    if (cur?.localUri) {
      try { await FileSystem.deleteAsync(cur.localUri, { idempotent: true }); } catch {}
    }
    delete map[id];
  }
  await writeMap(map);
  return new Set(Object.values(map).filter(e => !!e.localUri).map(e => e.id));
}

export async function getLocalUri(id: string): Promise<string | null> {
  const map = await readMap();
  const entry = map[id];
  if (!entry?.localUri) return null;
  const info = await FileSystem.getInfoAsync(entry.localUri);
  if (info.exists) return entry.localUri;
  // file missing -> clean entry
  delete map[id];
  await writeMap(map);
  return null;
}

export async function downloadTrack(track: Track): Promise<DownloadEntry> {
  await ensureDir();
  const ext = track.url.split('?')[0].split('#')[0].split('.').pop() || 'mp3';
  const dest = pathFor(track.id, ext);
  try { await FileSystem.deleteAsync(dest, { idempotent: true }); } catch {}
  const res = await FileSystem.downloadAsync(track.url, dest);
  const entry: DownloadEntry = { id: track.id, localUri: res.uri, size: res.headers ? Number(res.headers['content-length'] ?? res.headers['Content-Length']) : undefined, updatedAt: Date.now() };
  const map = await readMap();
  map[track.id] = entry;
  await writeMap(map);
  return entry;
}

export async function downloadTrackWithProgress(
  track: Track,
  onProgress: (progress: number) => void
): Promise<{ promise: Promise<DownloadEntry>; cancel: () => Promise<void> }> {
  await ensureDir();
  const ext = track.url.split('?')[0].split('#')[0].split('.').pop() || 'mp3';
  const dest = pathFor(track.id, ext);
  try { await FileSystem.deleteAsync(dest, { idempotent: true }); } catch {}

  const resumable = FileSystem.createDownloadResumable(
    track.url,
    dest,
    {},
    (dp) => {
      const t = dp.totalBytesExpectedToWrite || 0;
      const p = t > 0 ? dp.totalBytesWritten / t : 0;
      onProgress(Math.max(0, Math.min(1, p)));
    }
  );

  const promise = (async () => {
    const res = await resumable.downloadAsync();
    const entry: DownloadEntry = {
      id: track.id,
      localUri: res?.uri ?? dest,
      size: res?.headers ? Number(res.headers['content-length'] ?? res.headers['Content-Length']) : undefined,
      updatedAt: Date.now(),
    };
    const map = await readMap();
    map[track.id] = entry;
    await writeMap(map);
    onProgress(1);
    return entry;
  })();

  const cancel = async () => {
    try { await resumable.pauseAsync(); } catch {}
    try {
      const info = await FileSystem.getInfoAsync(dest);
      if (info.exists) await FileSystem.deleteAsync(dest, { idempotent: true });
    } catch {}
  };

  return { promise, cancel };
}

export async function removeDownload(id: string) {
  const map = await readMap();
  const cur = map[id];
  if (cur?.localUri) { try { await FileSystem.deleteAsync(cur.localUri, { idempotent: true }); } catch {} }
  delete map[id];
  await writeMap(map);
}

export async function listDownloads(): Promise<DownloadEntry[]> {
  const map = await readMap();
  const entries = Object.values(map).filter(e => !!e.localUri);
  // Validate files still exist
  const out: DownloadEntry[] = [];
  for (const e of entries) {
    try {
      const info = await FileSystem.getInfoAsync(e.localUri!);
      if (info.exists) out.push(e);
    } catch {}
  }
  return out.sort((a, b) => b.updatedAt - a.updatedAt);
}

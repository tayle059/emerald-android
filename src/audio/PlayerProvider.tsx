import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { AVPlaybackStatusSuccess } from 'expo-av';
import { audioPlayer } from './AudioPlayer';
import { Track } from './Track';
import { addSeconds } from 'src/storage/ProgressStore';
import { loadPlayerState, savePlayerState } from 'src/storage/PlayerStore';

type PlayerState = {
  track: Track | null;
  isLoaded: boolean;
  isPlaying: boolean;
  positionMillis: number;
  durationMillis: number;
  queue: Track[];
  index: number;
};

type PlayerControls = {
  loadQueue: (tracks: Track[], startIndex?: number, autoplay?: boolean) => Promise<void>;
  play: () => Promise<void>;
  pause: () => Promise<void>;
  toggle: () => Promise<void>;
  seekRatio: (ratio: number) => Promise<void>;
  next: () => Promise<void>;
  prev: () => Promise<void>;
};

const PlayerCtx = createContext<(PlayerState & PlayerControls) | null>(null);

export const PlayerProvider: React.FC<React.PropsWithChildren> = ({ children }) => {
  const [state, setState] = useState<PlayerState>({
    track: null,
    isLoaded: false,
    isPlaying: false,
    positionMillis: 0,
    durationMillis: 0,
    queue: [],
    index: 0
  });

  // Attach status updates
  useEffect(() => {
    audioPlayer.configure();
    const lastPos = { current: 0 } as { current: number };
    const buffer = { current: 0 } as { current: number };
    const lastFlush = { current: Date.now() } as { current: number };
    const lastPersist = { current: 0 } as { current: number };
    const off = audioPlayer.onStatusUpdate((s: AVPlaybackStatusSuccess) => {
      setState((prev) => ({
        ...prev,
        isLoaded: s.isLoaded,
        isPlaying: s.isPlaying ?? false,
        positionMillis: s.positionMillis ?? 0,
        durationMillis: s.durationMillis ?? prev.durationMillis
      }));
      // Accumulate listening time while playing; flush every ~10s
      if (s.isLoaded && s.isPlaying) {
        const delta = Math.max(0, (s.positionMillis ?? 0) - (lastPos.current || 0));
        if (delta > 0) buffer.current += Math.floor(delta / 1000);
        lastPos.current = s.positionMillis ?? lastPos.current;
        const now = Date.now();
        if (buffer.current >= 10 && now - lastFlush.current > 5000) {
          addSeconds(buffer.current).catch(() => {});
          buffer.current = 0;
          lastFlush.current = now;
        }
        // Periodically persist player state (every ~3s)
        const now2 = Date.now();
        if (now2 - lastPersist.current > 3000) {
          lastPersist.current = now2;
          const snapshot = {
            queue: state.queue,
            index: state.index,
            positionMillis: s.positionMillis ?? 0,
          };
          savePlayerState(snapshot).catch(() => {});
        }
      } else {
        // Not playing: flush any remaining small buffer
        if (buffer.current > 0) {
          addSeconds(buffer.current).catch(() => {});
          buffer.current = 0;
        }
        lastPos.current = s.positionMillis ?? lastPos.current;
      }
    });
    return off;
  }, []);

  // Restore last session on mount if available
  useEffect(() => {
    let mounted = true;
    (async () => {
      const saved = await loadPlayerState();
      if (!mounted || !saved || saved.queue.length === 0) return;
      const idx = Math.max(0, Math.min(saved.index, saved.queue.length - 1));
      const track = saved.queue[idx];
      setState((s) => ({ ...s, queue: saved.queue, index: idx, track }));
      await audioPlayer.load(track, false);
      if (saved.positionMillis > 0) {
        await audioPlayer.seek(saved.positionMillis);
        setState((s) => ({ ...s, positionMillis: saved.positionMillis }));
      }
    })();
    return () => { mounted = false; };
  }, []);

  const loadQueue = useCallback(async (tracks: Track[], startIndex = 0, autoplay = false) => {
    const idx = Math.max(0, Math.min(startIndex, tracks.length - 1));
    const track = tracks[idx] ?? null;
    setState((s) => ({ ...s, queue: tracks, index: idx, track }));
    if (track) await audioPlayer.load(track, autoplay);
  }, []);

  const play = useCallback(() => audioPlayer.play(), []);
  const pause = useCallback(() => audioPlayer.pause(), []);
  const toggle = useCallback(() => audioPlayer.toggle(), []);
  const seekRatio = useCallback(async (ratio: number) => {
    const r = Math.max(0, Math.min(1, ratio));
    const pos = Math.floor(r * (state.durationMillis || 0));
    await audioPlayer.seek(pos);
  }, [state.durationMillis]);

  const next = useCallback(async () => {
    if (state.queue.length === 0) return;
    const ni = (state.index + 1) % state.queue.length;
    const nt = state.queue[ni];
    setState((s) => ({ ...s, index: ni, track: nt, positionMillis: 0 }));
    await audioPlayer.load(nt, true);
  }, [state.index, state.queue]);

  const prev = useCallback(async () => {
    if (state.queue.length === 0) return;
    const pi = (state.index - 1 + state.queue.length) % state.queue.length;
    const pt = state.queue[pi];
    setState((s) => ({ ...s, index: pi, track: pt, positionMillis: 0 }));
    await audioPlayer.load(pt, true);
  }, [state.index, state.queue]);

  const value = useMemo(() => ({ ...state, loadQueue, play, pause, toggle, seekRatio, next, prev }), [state, loadQueue, play, pause, toggle, seekRatio, next, prev]);

  return <PlayerCtx.Provider value={value}>{children}</PlayerCtx.Provider>;
};

export const usePlayer = () => {
  const ctx = useContext(PlayerCtx);
  if (!ctx) throw new Error('usePlayer must be used within PlayerProvider');
  return ctx;
};

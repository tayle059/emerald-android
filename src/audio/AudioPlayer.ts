import { Audio, AVPlaybackStatusSuccess, InterruptionModeAndroid, InterruptionModeIOS } from 'expo-av';
import { getLocalUri } from 'src/storage/DownloadsStore';
import { Track } from './Track';

type Listener = (status: AVPlaybackStatusSuccess) => void;

export class AudioPlayer {
  private sound: Audio.Sound | null = null;
  private listeners = new Set<Listener>();
  private current: Track | null = null;

  get currentTrack() {
    return this.current;
  }

  async configure() {
    await Audio.setAudioModeAsync({
      staysActiveInBackground: true,
      shouldDuckAndroid: true,
      playThroughEarpieceAndroid: false,
      allowsRecordingIOS: false,
      interruptionModeAndroid: InterruptionModeAndroid.DoNotMix,
      interruptionModeIOS: InterruptionModeIOS.MixWithOthers
    });
  }

  onStatusUpdate(listener: Listener) {
    this.listeners.add(listener);
    return () => {
      this.listeners.delete(listener);
    };
  }

  private emit(status: AVPlaybackStatusSuccess) {
    this.listeners.forEach((l) => l(status));
  }

  async load(track: Track, shouldPlay = false) {
    if (this.sound) {
      try { await this.sound.unloadAsync(); } catch {}
      this.sound.setOnPlaybackStatusUpdate(null);
      this.sound = null;
    }
    this.current = track;
    const local = await getLocalUri(track.id);
    const { sound } = await Audio.Sound.createAsync(
      { uri: local ?? track.url },
      { shouldPlay, progressUpdateIntervalMillis: 250 },
      (status) => {
        if (!status.isLoaded) return;
        this.emit(status as AVPlaybackStatusSuccess);
      }
    );
    this.sound = sound;
  }

  async play() { if (this.sound) await this.sound.playAsync(); }
  async pause() { if (this.sound) await this.sound.pauseAsync(); }
  async stop() { if (this.sound) await this.sound.stopAsync(); }
  async toggle() {
    if (!this.sound) return;
    const s = await this.sound.getStatusAsync();
    if ('isLoaded' in s && s.isLoaded) {
      if (s.isPlaying) return this.pause();
      return this.play();
    }
  }
  async seek(positionMillis: number) {
    if (this.sound) await this.sound.setPositionAsync(positionMillis);
  }
  async setVolume(vol: number) { if (this.sound) await this.sound.setVolumeAsync(vol); }
}

export const audioPlayer = new AudioPlayer();

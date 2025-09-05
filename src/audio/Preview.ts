import { Audio, AVPlaybackStatusSuccess } from 'expo-av';

class Preview {
  private sound: Audio.Sound | null = null;
  private listeners = new Set<(s: AVPlaybackStatusSuccess) => void>();

  async play(uri: string, volume = 1) {
    await this.stop();
    const { sound } = await Audio.Sound.createAsync(
      { uri },
      { shouldPlay: true, volume, progressUpdateIntervalMillis: 250 },
      (status) => {
        if (!status.isLoaded) return;
        this.listeners.forEach((l) => l(status as AVPlaybackStatusSuccess));
      }
    );
    this.sound = sound;
  }

  async stop() {
    try {
      if (this.sound) {
        await this.sound.stopAsync();
        await this.sound.unloadAsync();
      }
    } catch {}
    this.sound = null;
  }

  async pause() { if (this.sound) await this.sound.pauseAsync(); }
  async resume() { if (this.sound) await this.sound.playAsync(); }
  async toggle() {
    if (!this.sound) return;
    const s = await this.sound.getStatusAsync();
    if ('isLoaded' in s && s.isLoaded) {
      if (s.isPlaying) return this.pause();
      return this.resume();
    }
  }

  onStatusUpdate(listener: (s: AVPlaybackStatusSuccess) => void) {
    this.listeners.add(listener);
    return () => { this.listeners.delete(listener); };
  }
}

export const preview = new Preview();

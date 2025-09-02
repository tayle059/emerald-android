import { Audio } from 'expo-av';

class Preview {
  private sound: Audio.Sound | null = null;

  async play(uri: string, volume = 1) {
    await this.stop();
    const { sound } = await Audio.Sound.createAsync({ uri }, { shouldPlay: true, volume, progressUpdateIntervalMillis: 250 });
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
}

export const preview = new Preview();


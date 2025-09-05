import Constants from 'expo-constants';

type TranscriptionResult = { text: string };

function getConfig() {
  const extra: any = (Constants as any).expoConfig?.extra || (Constants as any).manifest?.extra || {};
  return {
    url: extra.TRANSCRIBE_URL as string | undefined,
    apiKey: extra.TRANSCRIBE_API_KEY as string | undefined,
  };
}

export async function transcribeAudio(uri: string): Promise<TranscriptionResult | null> {
  const { url, apiKey } = getConfig();
  if (!url) return null; // not configured
  const name = uri.split('/').pop() || 'recording.m4a';
  const type = guessMime(name);
  const form = new FormData();
  form.append('file', { uri, name, type } as any);
  try {
    const res = await fetch(url, {
      method: 'POST',
      headers: {
        ...(apiKey ? { Authorization: `Bearer ${apiKey}` } : {}),
        // Let RN set multipart boundary automatically
      } as any,
      body: form as any,
    });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const data = (await res.json()) as { text?: string };
    if (!data || typeof data.text !== 'string') throw new Error('Invalid response');
    return { text: data.text };
  } catch (e) {
    return null;
  }
}

function guessMime(name: string) {
  const lower = name.toLowerCase();
  if (lower.endsWith('.m4a') || lower.endsWith('.mp4')) return 'audio/mp4';
  if (lower.endsWith('.aac')) return 'audio/aac';
  if (lower.endsWith('.wav')) return 'audio/wav';
  if (lower.endsWith('.mp3')) return 'audio/mpeg';
  return 'application/octet-stream';
}


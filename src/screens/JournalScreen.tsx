import React from 'react';
import { View, TextInput, Text, Pressable, Alert } from 'react-native';
import { useNavigation, useRoute } from '@react-navigation/native';
import { useTokens } from 'src/theme/ThemeProvider';
import AText from 'src/components/AText';
import { JournalEntry, todayISO, upsertEntry, loadEntries } from 'src/storage/JournalStore';
import * as Haptics from 'expo-haptics';
import { Audio, InterruptionModeAndroid } from 'expo-av';
import * as FileSystem from 'expo-file-system';
import { transcribeAudio } from 'src/services/transcription';
import { authenticate, isLockEnabled } from 'src/privacy/AppLock';

export default function JournalScreen() {
  const t = useTokens();
  const [mood, setMood] = React.useState<string>('😊');
  const [text, setText] = React.useState('');
  const [moodNote, setMoodNote] = React.useState('');
  const [recording, setRecording] = React.useState<Audio.Recording | null>(null);
  const [isRecording, setIsRecording] = React.useState(false);
  const [entries, setEntries] = React.useState<JournalEntry[]>([]);
  const [lastSavedAt, setLastSavedAt] = React.useState<number | null>(null);
  const [locked, setLocked] = React.useState(false);
  const [dateISO, setDateISO] = React.useState(todayISO());
  const makeId = (d: string) => `${d}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2,7)}`;
  const [entryId, setEntryId] = React.useState<string>(makeId(dateISO));
  const [selection, setSelection] = React.useState<{ start: number; end: number }>({ start: 0, end: 0 });
  const [isTyping, setIsTyping] = React.useState(false);
  const [lastRemoved, setLastRemoved] = React.useState<string | null>(null);
  const [suppressLoadOnce, setSuppressLoadOnce] = React.useState(false);
  const nav = useNavigation<any>();
  const route = useRoute<any>();
  const didInsertRef = React.useRef(false);

  const title = React.useMemo(() => {
    const d = new Date(dateISO);
    return d.toLocaleDateString(undefined, { weekday: 'long', month: 'long', day: 'numeric' });
  }, [dateISO]);
  React.useEffect(() => {
    (async () => {
      // Privacy: app lock gate
      if (await isLockEnabled()) {
        const ok = await authenticate();
        setLocked(!ok);
        if (!ok) return; // hold render behind overlay; still load entries in background below
      }

      const list = await loadEntries();
      const byId = list.find((e) => e.id === entryId);
      let cur = byId;
      if (!cur && !suppressLoadOnce) {
        cur = list.filter((e) => e.dateISO === dateISO).sort((a,b) => (b.createdAt||0)-(a.createdAt||0))[0];
      }
      if (cur) {
        setMood(cur.mood || '😊');
        setText(cur.text || '');
        setMoodNote(cur.moodNote || '');
        setEntryId(cur.id);
        setDateISO(cur.dateISO);
      }
      setEntries(list.sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0)));
      if (suppressLoadOnce) setSuppressLoadOnce(false);
    })();
  }, [entryId, dateISO]);

  // Optional route param to insert text (from Home Daily Prompt CTA)
  React.useEffect(() => {
    const ins = (route.params as any)?.insert as string | undefined;
    if (ins && !didInsertRef.current) {
      setText((prev) => (prev ? prev + '\n\n' : '') + ins);
      didInsertRef.current = true;
    }
  }, [route.params]);

  // removed preview/duration effects for a minimal UI

  // Debounced autosave for text and mood
  React.useEffect(() => {
    const handle = setTimeout(async () => {
      if (locked) return;
      const now = Date.now();
      const entry: JournalEntry = { id: entryId, dateISO, mood, text, moodNote, createdAt: now, updatedAt: now };
      await upsertEntry(entry);
      setLastSavedAt(Date.now());
      const list = await loadEntries();
      setEntries(list.sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0)));
      setIsTyping(false);
    }, 600);
    return () => clearTimeout(handle);
  }, [text, mood, moodNote, entryId, dateISO, locked]);

  const startRecording = async () => {
    Haptics.selectionAsync();
    try {
      const perm = await Audio.requestPermissionsAsync();
      if (!perm.granted) return;
      await Audio.setAudioModeAsync({
        allowsRecordingIOS: true,
        playsInSilentModeIOS: true,
        interruptionModeAndroid: InterruptionModeAndroid.DoNotMix,
      } as any);
      const rec = new Audio.Recording();
      await rec.prepareToRecordAsync(Audio.RecordingOptionsPresets.HIGH_QUALITY);
      await rec.startAsync();
      setRecording(rec);
      setIsRecording(true);
    } catch {}
  };

  // Section helpers: insert/remove Gratitudes and Challenges blocks
  const escapeRegExp = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const hasSection = (txt: string, title: string) => new RegExp(`(^|\\n)${escapeRegExp(title)}\\s*\\n`, 'i').test(txt);
  const insertSection = (title: 'Gratitudes' | 'Challenges' | 'Wins') => {
    setText((prev) => {
      if (hasSection(prev, title)) return prev;
      const block = `${prev ? '\n\n' : ''}${title}\n- \n- \n- `;
      return prev + block;
    });
  };
  const removeSection = (title: 'Gratitudes' | 'Challenges' | 'Wins') => {
    setText((prev) => {
      if (!hasSection(prev, title)) return prev;
      const re = new RegExp(`(^|\\n)(${escapeRegExp(title)}\\s*\\n[\\s\\S]*?)(?=(\\n\\s*\\n|$))`, 'i');
      const match = prev.match(re);
      if (match && match[2]) setLastRemoved(match[2]);
      const next = prev.replace(re, (m, p1) => (p1 ? '\n' : ''))
        .replace(/\n{3,}/g, '\n\n')
        .trimStart();
      return next;
    });
  };

  const stopRecording = async () => {
    Haptics.selectionAsync();
    try {
      if (!recording) return;
      await recording.stopAndUnloadAsync();
      const rawUri = recording.getURI() || undefined;
      setRecording(null);
      setIsRecording(false);
      // Move audio to persistent folder if possible
      let savedUri: string | undefined = undefined;
      if (rawUri) {
        try {
          const dir = FileSystem.documentDirectory + 'journals/';
          const info = await FileSystem.getInfoAsync(dir);
          if (!info.exists) await FileSystem.makeDirectoryAsync(dir, { intermediates: true });
          const stamp = new Date().toISOString().replace(/[:.]/g, '-');
          const dest = dir + `${dateISO}-${stamp}.m4a`;
          await FileSystem.moveAsync({ from: rawUri, to: dest });
          savedUri = dest;
        } catch {
          savedUri = rawUri;
        }
      }
      // Save/update today's journal entry with the captured audio URI; mark transcription pending
      const now = Date.now();
      await upsertEntry({ id: entryId, dateISO, mood, text, moodNote, audioUri: savedUri, transcriptionStatus: savedUri ? 'pending' : undefined, createdAt: now, updatedAt: now });
      const list = await loadEntries();
      setEntries(list.sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0)));

      // Kick off transcription if configured
      if (savedUri) {
        (async () => {
          const res = await transcribeAudio(savedUri);
          if (res && res.text) {
            const appended = text ? text + '\n\n' + res.text : res.text;
            await upsertEntry({ id: entryId, dateISO, mood, text: appended, moodNote, audioUri: savedUri, transcript: res.text, transcriptionStatus: 'completed', createdAt: now, updatedAt: Date.now() });
            const updated = await loadEntries();
            setEntries(updated.sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0)));
          } else {
            await upsertEntry({ id: entryId, dateISO, mood, text, moodNote, audioUri: savedUri, transcriptionStatus: 'error', createdAt: now, updatedAt: Date.now() });
            const updated = await loadEntries();
            setEntries(updated.sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0)));
          }
        })();
      }
    } catch {}
  };

  const toggleSaved = async (id: string) => {
    try {
      const list = await loadEntries();
      const idx = list.findIndex((it) => it.id === id);
      if (idx < 0) return;
      const cur = list[idx];
      await upsertEntry({ ...cur, saved: !cur.saved, updatedAt: Date.now() });
      const refreshed = await loadEntries();
      setEntries(refreshed.sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0)));
    } catch {}
  };

  const save = async () => {
    const entry: JournalEntry = { id: entryId, dateISO, mood, text, createdAt: Date.now(), updatedAt: Date.now() };
    await upsertEntry(entry);
  };

  const moods = ['😊','🙂','😐','😔','😤','😴'];

  return (
    <View style={{ flex: 1, backgroundColor: t.color.surface, padding: t.spacing.xl }}>
      {locked && (
        <View style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: t.color.surface, alignItems: 'center', justifyContent: 'center', zIndex: 10 }}>
          <AText variant="md" style={{ marginBottom: 12 }}>Journal Locked</AText>
          <Pressable onPress={async () => {
            try {
              const ok = await authenticate();
              setLocked(!ok);
              if (!ok) {
                Alert.alert('Unlock failed', 'Could not verify your identity.');
              }
            } catch (e) {
              Alert.alert('Unlock error', 'Something went wrong. Please try again.');
            }
          }} style={{ paddingVertical: 10, paddingHorizontal: 16, borderRadius: 10, backgroundColor: t.color.primary200 }}>
            <AText variant="sm">Unlock</AText>
          </Pressable>
        </View>
      )}
      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: t.spacing.md }}>
        <View>
          <AText variant="lg" style={{ marginBottom: 2 }}>Journal</AText>
          <AText variant="xs" color={t.color.textDim}>{title}</AText>
        </View>
        <View style={{ flexDirection: 'row' }}>
          <Pressable
            accessibilityRole="button"
            onPress={async () => {
              await save();
              setLastSavedAt(Date.now());
            }}
            style={{ marginRight: 8, paddingVertical: 8, paddingHorizontal: 12, borderRadius: 999, backgroundColor: t.color.primary200 }}
          >
            <AText variant="xs">Save</AText>
          </Pressable>
          <Pressable
            accessibilityRole="button"
            onPress={() => nav.navigate('JournalLibrary')}
            style={{ marginRight: 8, paddingVertical: 8, paddingHorizontal: 12, borderRadius: 999, backgroundColor: t.color.card, borderWidth: 1, borderColor: 'rgba(255,255,255,0.12)' }}
          >
            <AText variant="xs">Library</AText>
          </Pressable>
          <Pressable
            accessibilityRole="button"
            onPress={() => {
              const today = todayISO();
              setDateISO(today);
              setEntryId(makeId(today));
              setText('');
              setMoodNote('');
              setSuppressLoadOnce(true);
            }}
            style={{ paddingVertical: 8, paddingHorizontal: 12, borderRadius: 999, backgroundColor: t.color.card, borderWidth: 1, borderColor: 'rgba(255,255,255,0.12)' }}
          >
            <AText variant="xs">New Entry</AText>
          </Pressable>
        </View>
      </View>

      {/* Minimal mood row */}
      <View style={{ flexDirection: 'row', marginBottom: t.spacing.md }}>
        {moods.map((m) => (
          <Pressable key={m} onPress={() => setMood(m)} style={{ paddingVertical: 6, paddingHorizontal: 10, borderRadius: 999, backgroundColor: mood === m ? t.color.primary200 : 'transparent', marginRight: 8 }}>
            <Text style={{ fontSize: 16 }}>{m}</Text>
          </Pressable>
        ))}
      </View>

      {/* Quick sections: Gratitudes / Challenges / Wins with delete capability */}
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', marginBottom: t.spacing.sm }}>
        {(['Gratitudes', 'Challenges', 'Wins'] as const).map((title) => {
          const present = hasSection(text, title);
          return (
            <Pressable
              key={title}
              onPress={() => (present ? removeSection(title) : insertSection(title))}
              accessibilityRole="button"
              style={{
                marginRight: 8,
                marginBottom: 8,
                paddingVertical: 6,
                paddingHorizontal: 10,
                borderRadius: 999,
                backgroundColor: present ? t.color.primary200 : 'transparent',
                borderWidth: present ? 0 : 1,
                borderColor: 'rgba(255,255,255,0.15)'
              }}
            >
              <Text style={{ color: t.color.text }}>
                {present ? `${title} ✕` : `Add ${title}`}
              </Text>
            </Pressable>
          );
        })}
      </View>

      {/* prompts/templates removed for minimal UI */}

      {/* Clean writing area */}
      <View style={{ flex: 1, backgroundColor: t.color.card, borderRadius: t.radii.lg, padding: t.spacing.md, marginBottom: t.spacing.md, borderWidth: 1, borderColor: 'rgba(255,255,255,0.08)' }}>
        <TextInput
          multiline
          placeholder="Write freely…"
          placeholderTextColor={t.color.textDim}
          value={text}
          onChangeText={(v) => {
            // Auto-bullet when pressing enter at end of a bulleted line
            const prev = text;
            const addedNewline = v.length === prev.length + 1 && v.endsWith('\n');
            if (addedNewline && selection.start === prev.length && selection.end === prev.length) {
              const lines = prev.split('\n');
              const last = lines[lines.length - 1] || '';
              const trimmed = last.replace(/^\s+/, '');
              if (trimmed.startsWith('- ') || trimmed.startsWith('• ') || trimmed.startsWith('✓ ')) {
                setText(v + '- ');
                return;
              }
            }
            setText(v);
            setIsTyping(true);
          }}
          onSelectionChange={(e) => setSelection(e.nativeEvent.selection)}
          selection={selection}
          style={{ flex: 1, color: t.color.text, textAlignVertical: 'top', fontSize: 16, lineHeight: 24 }}
          accessibilityLabel="Journal text"
        />
        {/* Word count hint */}
        <View style={{ position: 'absolute', right: 8, bottom: 8, opacity: isTyping ? 0.4 : 0.9 }}>
          <AText variant="xs" color={t.color.textDim}>{(text.trim().match(/\S+/g) || []).length} words</AText>
        </View>
      </View>

      
      {/* Undo removal bar */}
      {lastRemoved && (
        <View style={{ alignSelf: 'center', flexDirection: 'row', alignItems: 'center', marginBottom: t.spacing.sm }}>
          <AText variant="xs" color={t.color.textDim}>Section removed</AText>
          <Pressable
            onPress={() => {
              setText((prev) => prev + (prev ? '\n\n' : '') + lastRemoved);
              setLastRemoved(null);
            }}
            style={{ paddingVertical: 4, paddingHorizontal: 10, borderRadius: 999, backgroundColor: t.color.primary200 }}
          >
            <AText variant="xs">Undo</AText>
          </Pressable>
          <Pressable onPress={() => setLastRemoved(null)} style={{ paddingVertical: 4, paddingHorizontal: 10, borderRadius: 999, backgroundColor: t.color.card }}>
            <AText variant="xs">Dismiss</AText>
          </Pressable>
        </View>
      )}

      {/* Record button */}
      <Pressable onPress={isRecording ? stopRecording : startRecording} accessibilityRole="button" style={{ alignSelf: 'center', paddingVertical: 12, paddingHorizontal: 20, borderRadius: 999, backgroundColor: isRecording ? t.color.accent : t.color.primary200 }}>
        <AText variant="md">{isRecording ? 'Stop & Transcribe' : 'Record Audio'}</AText>
      </Pressable>
      {lastSavedAt && (
        <AText variant="xs" color={t.color.textDim} style={{ alignSelf: 'center', marginBottom: t.spacing.sm }}>
          Saved {new Date(lastSavedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
        </AText>
      )}
      {/* Recents moved to Library. Editor remains full-height. */}

      {/* Saved entries */}
      {/* More menu for entry actions */}
      {/* Entry actions and folder management are available in Library screen */}

      {/* Preview bottom sheet */}
      {/* Preview moved to Library screen */}
    </View>
  );
}

// duration formatting removed with simplified recent list

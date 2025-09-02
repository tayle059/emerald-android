import React, { useEffect, useMemo, useState } from 'react';
import { View, ScrollView, Text, Pressable } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useTokens } from 'src/theme/ThemeProvider';
import Card from 'src/components/Card';
import SectionHeader from 'src/components/SectionHeader';
import Button from 'src/components/Button';
import MiniPlayer from 'src/components/MiniPlayer';
import SearchBar from 'src/components/SearchBar';
import * as Haptics from 'expo-haptics';
import { useNavigation } from '@react-navigation/native';
import { usePlayer } from 'src/audio/PlayerProvider';
import AText from 'src/components/AText';
import { downloadTrackWithProgress, getLocalUri, removeDownload } from 'src/storage/DownloadsStore';
import Skeleton from 'src/components/Skeleton';
import { useThemeMode } from 'src/theme/ThemeProvider';
import { useToast } from 'src/components/Toast';
import { Track } from 'src/audio/Track';

export default function HomeScreen() {
  const t = useTokens();
  const navigation = useNavigation<any>();
  const player = usePlayer();
  const { mode } = useThemeMode();
  const toast = useToast();
  // Dark: deep indigo gradient; Light: aqua-tinted gradient for subtle shadowing
  const gradientColors = mode === 'light'
    ? ['rgba(134,227,206,0.25)', 'rgba(60,184,169,0.55)']
    : ['#0B0F2A', '#24336C'];
  const recommendations: Track[] = useMemo(() => ([
    { id: 'ocean', title: 'Ocean Waves', artist: 'Nature', url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3' },
    { id: 'rain', title: 'Rain on Leaves', artist: 'Nature', url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-2.mp3' },
    { id: 'wind', title: 'Gentle Wind', artist: 'Nature', url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-3.mp3' }
  ]), []);

  const [downState, setDownState] = useState<Record<string, { downloaded: boolean; downloading: boolean; progress: number }>>({});
  const cancelRefs = React.useRef<Record<string, (() => Promise<void>) | null>>({});

  useEffect(() => {
    // Preload default queue without auto-play, only if nothing is loaded
    const queue = recommendations.slice(0, 2);
    if (!player.track) {
      player.loadQueue(queue, 0, false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const [initLoaded, setInitLoaded] = useState(false);
  useEffect(() => {
    let mounted = true;
    (async () => {
      const initial: Record<string, { downloaded: boolean; downloading: boolean; progress: number }> = {};
      for (const t of recommendations) {
        const uri = await getLocalUri(t.id);
        initial[t.id] = { downloaded: !!uri, downloading: false, progress: 0 };
      }
      if (mounted) { setDownState(initial); setInitLoaded(true); }
    })();
    return () => { mounted = false; };
  }, [recommendations]);

  const toggleDownload = async (track: Track) => {
    const st = downState[track.id] ?? { downloaded: false, downloading: false, progress: 0 };
    if (st.downloading) return;
    if (st.downloaded) {
      await removeDownload(track.id);
      setDownState((prev) => ({ ...prev, [track.id]: { downloaded: false, downloading: false, progress: 0 } }));
      toast.show('Removed download');
      return;
    }
    // start download with progress
    setDownState((prev) => ({ ...prev, [track.id]: { downloaded: false, downloading: true, progress: 0 } }));
    const { promise, cancel } = await downloadTrackWithProgress(track, (p) => {
      setDownState((prev) => ({ ...prev, [track.id]: { ...prev[track.id], progress: p } }));
    });
    cancelRefs.current[track.id] = cancel;
    try {
      await promise;
      setDownState((prev) => ({ ...prev, [track.id]: { downloaded: true, downloading: false, progress: 1 } }));
      toast.show('Downloaded for offline');
    } catch {
      setDownState((prev) => ({ ...prev, [track.id]: { downloaded: false, downloading: false, progress: 0 } }));
      toast.show('Download failed');
    } finally {
      cancelRefs.current[track.id] = null;
    }
  };
  return (
    <View style={{ flex: 1, backgroundColor: t.color.surface }}>
      <LinearGradient
        colors={gradientColors}
        style={{ position: 'absolute', top: 0, right: 0, bottom: 0, left: 0 }}
      />
      <ScrollView contentContainerStyle={{ padding: t.spacing.xl, paddingBottom: 120 }}>
        <SearchBar />
        <SectionHeader title="Daily Session" />
        <Card style={{ padding: t.spacing.xl, marginBottom: t.spacing.xl }} blurred>
          <AText size={18} style={{ marginBottom: t.spacing.lg }}>Center yourself in 5 minutes</AText>
          <Button title="Start" />
        </Card>
        <SectionHeader title="Recommended" actionLabel="See all" onActionPress={() => {}} />
        <View>
          {!initLoaded && (
            <>
              {[1,2,3].map((i) => (
                <Card key={`sk-${i}`} style={{ padding: t.spacing.md, marginBottom: t.spacing.md }}>
                  <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                    <Skeleton width={56} height={56} radius={12} style={{ marginRight: t.spacing.md }} />
                    <View style={{ flex: 1 }}>
                      <Skeleton width={'70%'} height={14} style={{ marginBottom: 8 }} />
                      <Skeleton width={'40%'} height={12} />
                    </View>
                  </View>
                </Card>
              ))}
            </>
          )}
          {recommendations.map((tr) => {
            const st = downState[tr.id] ?? { downloaded: false, downloading: false, progress: 0 };
            const isCurrent = player.track?.id === tr.id;
            const itemGradient = mode === 'light'
              ? ['#AEEFE4', '#3CB8A9']
              : ['#1b3358', '#24336C'];
            return (
              <Card key={tr.id} style={{ padding: t.spacing.md, marginBottom: t.spacing.md }} elevated>
                <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                  <LinearGradient
                    colors={itemGradient}
                    style={{ width: 56, height: 56, borderRadius: 12, marginRight: t.spacing.md }}
                  />
                  <View style={{ flex: 1, paddingRight: t.spacing.md }}>
                    <Text style={{ color: t.color.text }} numberOfLines={1}>
                      {tr.title} {st.downloaded ? '⬇︎' : ''}
                    </Text>
                    {!!tr.artist && <Text style={{ color: t.color.textDim }}>{tr.artist}</Text>}
                    {st.downloading && (
                      <Text style={{ color: t.color.textDim }}>{`Downloading ${Math.round(st.progress * 100)}%`}</Text>
                    )}
                  </View>
                  <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                    <Pressable
                      onPress={() => { Haptics.selectionAsync(); toggleDownload(tr); }}
                      accessibilityRole="button"
                      accessibilityLabel={st.downloaded ? 'Remove download' : 'Download'}
                      style={{ marginRight: t.spacing.md }}
                    >
                      <Text style={{ color: t.color.text }}>{st.downloaded ? '✕' : '⇩'}</Text>
                    </Pressable>
                    <Pressable
                      onPress={() => { Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium); player.loadQueue(recommendations, recommendations.findIndex(x => x.id === tr.id), true); }}
                      accessibilityRole="button"
                      accessibilityLabel={isCurrent && player.isPlaying ? 'Pause' : 'Play'}
                    >
                      <Text style={{ color: t.color.text, fontSize: 18 }}>{isCurrent && player.isPlaying ? '⏸' : '▶'}</Text>
                    </Pressable>
                  </View>
                </View>
              </Card>
            );
          })}
        </View>
        <SectionHeader title="Popular" />
        <ScrollView horizontal showsHorizontalScrollIndicator={false}>
          {[1,2,3,4].map((i) => (
            <Card key={i} style={{ width: 220, height: 140, marginRight: t.spacing.lg }} />
          ))}
        </ScrollView>
      </ScrollView>
      <MiniPlayer onExpand={() => { Haptics.selectionAsync(); navigation.navigate('FullPlayer'); }} />
    </View>
  );
}

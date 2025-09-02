import React, { useEffect, useMemo, useRef, useState } from 'react';
import { View, Text, Pressable, Animated } from 'react-native';
import { useTokens } from 'src/theme/ThemeProvider';
import * as Haptics from 'expo-haptics';
import { usePlayer } from 'src/audio/PlayerProvider';
import { getLocalUri, downloadTrack, downloadTrackWithProgress, removeDownload } from 'src/storage/DownloadsStore';
import { useToast } from 'src/components/Toast';

function formatTime(ms?: number) {
  const total = Math.max(0, Math.floor((ms || 0) / 1000));
  const m = Math.floor(total / 60);
  const s = total % 60;
  return `${m}:${s.toString().padStart(2, '0')}`;
}

export default function FullPlayerScreen({ navigation }: any) {
  const t = useTokens();
  const player = usePlayer();
  const [barWidth, setBarWidth] = useState(1);
  const [downloading, setDownloading] = useState(false);
  const [downloaded, setDownloadedState] = useState<boolean>(false);
  const [progress, setProgress] = useState<number>(0);
  const cancelRef = React.useRef<null | (() => Promise<void>)>(null);
  const toast = useToast();
  const artScale = useRef(new Animated.Value(0.95)).current;
  const artOpacity = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(artScale, { toValue: 1, duration: 240, useNativeDriver: true }),
      Animated.timing(artOpacity, { toValue: 1, duration: 240, useNativeDriver: true }),
    ]).start();
  }, [artScale, artOpacity]);
  React.useEffect(() => {
    let mounted = true;
    (async () => {
      const uri = player.track ? await getLocalUri(player.track.id) : null;
      if (mounted) setDownloadedState(!!uri);
    })();
    return () => { mounted = false; };
  }, [player.track?.id]);

  const ratio = useMemo(() => {
    const d = player.durationMillis || 1;
    return Math.max(0, Math.min(1, player.positionMillis / d));
  }, [player.positionMillis, player.durationMillis]);

  const onClose = () => {
    Haptics.selectionAsync();
    navigation.goBack();
  };

  return (
    <View style={{ flex: 1, backgroundColor: t.color.surface, padding: t.spacing.xl }}>
      <Pressable onPress={onClose} accessibilityRole="button" accessibilityLabel="Close player" style={{ alignSelf: 'flex-start' }}>
        <Text style={{ color: t.color.text }}>Close</Text>
      </Pressable>
      <View style={{ alignItems: 'center', justifyContent: 'center', flex: 1 }}>
        <Animated.View style={{ width: 240, height: 240, borderRadius: 16, backgroundColor: t.color.card, marginBottom: t.spacing.xl, opacity: artOpacity, transform: [{ scale: artScale }] }} />
        <Text style={{ color: t.color.text, fontSize: 20, marginBottom: t.spacing.sm }}>{player.track?.title ?? 'No track'}{downloaded ? ' ⬇︎' : ''}</Text>
        <Text style={{ color: t.color.textDim, marginBottom: t.spacing.xl }}>{player.track?.artist ?? ''}</Text>

        {/* Progress bar with scrub */}
        <Pressable
          onLayout={({ nativeEvent }) => setBarWidth(nativeEvent.layout.width || 1)}
          onPress={(e) => {
            const { locationX } = e.nativeEvent as any;
            const r = Math.max(0, Math.min(1, locationX / (barWidth || 1)));
            player.seekRatio(r);
            Haptics.selectionAsync();
          }}
          style={{ width: '100%', height: 10, backgroundColor: t.color.card, borderRadius: 999, overflow: 'hidden', marginBottom: t.spacing.sm }}
          accessibilityLabel="Seek"
        >
          <View style={{ width: `${ratio * 100}%`, height: '100%', backgroundColor: t.color.primary200 }} />
        </Pressable>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', width: '100%', marginBottom: t.spacing.xl }}>
          <Text style={{ color: t.color.textDim }}>{formatTime(player.positionMillis)}</Text>
          <Text style={{ color: t.color.textDim }}>{formatTime(player.durationMillis)}</Text>
        </View>

        {/* Controls */}
        <View style={{ flexDirection: 'row', justifyContent: 'space-around', width: '60%' }}>
          <Pressable onPress={() => { Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light); player.prev(); }} style={{ paddingHorizontal: t.spacing.lg }} accessibilityRole="button" accessibilityLabel="Previous">
            <Text style={{ color: t.color.text, fontSize: 22 }}>⏮</Text>
          </Pressable>
          <Pressable onPress={() => { Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium); player.toggle(); }} style={{ paddingHorizontal: t.spacing.lg }} accessibilityRole="button" accessibilityLabel={player.isPlaying ? 'Pause' : 'Play'}>
            <Text style={{ color: t.color.text, fontSize: 28 }}>{player.isPlaying ? '⏸' : '▶'}</Text>
          </Pressable>
          <Pressable onPress={() => { Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light); player.next(); }} style={{ paddingHorizontal: t.spacing.lg }} accessibilityRole="button" accessibilityLabel="Next">
            <Text style={{ color: t.color.text, fontSize: 22 }}>⏭</Text>
          </Pressable>
        </View>

        {/* Download toggle */}
        {player.track && (
          <>
          <Pressable
            onPress={async () => {
              if (!player.track) return;
              try {
                setDownloading(true);
                if (downloaded) {
                  await removeDownload(player.track.id);
                  setDownloadedState(false);
                  setProgress(0);
                  toast.show('Removed download');
                } else {
                  setProgress(0);
                  const { promise, cancel } = await downloadTrackWithProgress(player.track, (p) => setProgress(p));
                  cancelRef.current = cancel;
                  await promise;
                  setDownloadedState(true);
                  toast.show('Downloaded for offline');
                }
              } finally {
                setDownloading(false);
                cancelRef.current = null;
              }
            }}
            accessibilityRole="button"
            accessibilityLabel={downloaded ? 'Remove download' : 'Download for offline'}
            style={{ marginTop: t.spacing.lg }}
          >
            <Text style={{ color: t.color.text }}>
              {downloading ? `Downloading ${Math.round(progress * 100)}%` : downloaded ? 'Remove Download' : 'Download for Offline'}
            </Text>
          </Pressable>
          {downloading && (
            <Pressable onPress={async () => { const c = cancelRef.current; if (c) { await c(); setDownloading(false); setProgress(0); toast.show('Canceled'); } }} style={{ marginTop: t.spacing.sm }} accessibilityRole="button" accessibilityLabel="Cancel download">
              <Text style={{ color: t.color.textDim }}>Cancel</Text>
            </Pressable>
          )}
          </>
        )}
      </View>
    </View>
  );
}

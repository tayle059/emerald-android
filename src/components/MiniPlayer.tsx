import React, { useEffect, useMemo, useRef, useState } from 'react';
import { View, Text, Pressable, Animated } from 'react-native';
import { useTokens } from 'src/theme/ThemeProvider';
import { usePlayer } from 'src/audio/PlayerProvider';
import * as Haptics from 'expo-haptics';
import { getLocalUri } from 'src/storage/DownloadsStore';

type Props = {
  title?: string;
  onExpand?: () => void;
};

export default function MiniPlayer({ title, onExpand }: Props) {
  const t = useTokens();
  const player = usePlayer();
  const [isDownloaded, setIsDownloaded] = useState(false);
  const scale = useRef(new Animated.Value(1)).current;
  const displayTitle = title ?? player.track?.title ?? 'No track playing';
  const progress = useMemo(() => {
    const d = player.durationMillis || 1;
    return Math.max(0, Math.min(1, player.positionMillis / d));
  }, [player.positionMillis, player.durationMillis]);

  useEffect(() => {
    let mounted = true;
    (async () => {
      const id = player.track?.id;
      if (!id) { if (mounted) setIsDownloaded(false); return; }
      const uri = await getLocalUri(id);
      if (mounted) setIsDownloaded(!!uri);
    })();
    return () => { mounted = false; };
  }, [player.track?.id]);

  return (
    <View
      style={{
        position: 'absolute',
        left: t.spacing.lg,
        right: t.spacing.lg,
        bottom: t.spacing.lg,
        backgroundColor: t.color.card,
        padding: t.spacing.lg,
        borderRadius: t.radii.lg
      }}
      accessibilityLabel="Mini player"
    >
      <Pressable
        onPress={() => {
          Animated.sequence([
            Animated.timing(scale, { toValue: 0.98, duration: 80, useNativeDriver: true }),
            Animated.timing(scale, { toValue: 1, duration: 120, useNativeDriver: true }),
          ]).start(() => onExpand && onExpand());
        }}
        accessibilityRole="button"
      >
        <Animated.View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', transform: [{ scale }] }}>
          <Text style={{ color: t.color.text }} numberOfLines={1}>{displayTitle}{isDownloaded ? ' ⬇︎' : ''}</Text>
          <Pressable
            onPress={() => { Haptics.selectionAsync(); player.toggle(); }}
            accessibilityRole="button"
            accessibilityLabel={player.isPlaying ? 'Pause' : 'Play'}
            hitSlop={{ top: 10, left: 10, right: 10, bottom: 10 }}
          >
            <Text style={{ color: t.color.text, fontSize: 18 }}>{player.isPlaying ? '⏸' : '▶'}</Text>
          </Pressable>
        </Animated.View>
      </Pressable>
      <View style={{ height: 4, backgroundColor: t.color.chip, borderRadius: 2, marginTop: t.spacing.sm, overflow: 'hidden' }}>
        <View style={{ width: `${progress * 100}%`, height: '100%', backgroundColor: t.color.primary200 }} />
      </View>
    </View>
  );
}

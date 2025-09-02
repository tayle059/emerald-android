import React from 'react';
import { View, Text, ScrollView, Pressable } from 'react-native';
import { useTokens } from 'src/theme/ThemeProvider';
import Chip from 'src/components/Chip';
import Card from 'src/components/Card';
import * as Haptics from 'expo-haptics';
import { preview } from 'src/audio/Preview';

export default function SleepScreen() {
  const t = useTokens();
  return (
    <View style={{ flex: 1, backgroundColor: t.color.surface }}>
      <ScrollView contentContainerStyle={{ padding: t.spacing.xl }}>
        <Text style={{ color: t.color.text, fontSize: 28, marginBottom: t.spacing.lg }}>Sleep</Text>
        <View style={{ flexDirection: 'row', marginBottom: t.spacing.lg }}>
          {['All','Stories','Soundscapes','10-20 min'].map((label, idx) => (
            <View key={label} style={{ marginRight: t.spacing.sm }}>
              <Chip label={label} selected={idx===0} />
            </View>
          ))}
        </View>
        <View>
          {[
            { id: 'sleep1', title: 'Ocean Night', url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-3.mp3' },
            { id: 'sleep2', title: 'Forest Crickets', url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-4.mp3' },
            { id: 'sleep3', title: 'Soft Rain', url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-5.mp3' },
            { id: 'sleep4', title: 'Campfire', url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-6.mp3' },
            { id: 'sleep5', title: 'Midnight Wind', url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-7.mp3' }
          ].map((item) => (
            <Pressable
              key={item.id}
              onLongPress={async () => { Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light); await preview.play(item.url, 0.8); }}
              onPressOut={() => preview.stop()}
              accessibilityHint="Long press to preview"
            >
              <Card style={{ height: 120, marginBottom: t.spacing.lg }} />
            </Pressable>
          ))}
        </View>
      </ScrollView>
    </View>
  );
}

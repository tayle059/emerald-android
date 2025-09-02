import React from 'react';
import { View, Text, ScrollView, Switch } from 'react-native';
import { useTokens } from 'src/theme/ThemeProvider';
import Card from 'src/components/Card';
import { getDownloads, setDownloaded } from 'src/storage/DownloadsStore';
import AText from 'src/components/AText';

export default function MusicScreen() {
  const t = useTokens();
  const [downloads, setDownloads] = React.useState<Set<string>>(new Set());

  React.useEffect(() => {
    (async () => setDownloads(await getDownloads()))();
  }, []);
  return (
    <View style={{ flex: 1, backgroundColor: t.color.surface }}>
      <ScrollView contentContainerStyle={{ padding: t.spacing.xl }}>
        <AText variant="xl" style={{ marginBottom: t.spacing.lg }}>Music & Sounds</AText>
        <ScrollView horizontal showsHorizontalScrollIndicator={false}>
          {[1,2,3,4].map((i) => (
            <Card key={i} style={{ width: 220, height: 140, marginRight: t.spacing.lg }} />
          ))}
        </ScrollView>
        <AText variant="sm" color={t.color.textDim} style={{ marginVertical: t.spacing.lg }}>Playlists</AText>
        <View>
          {['focus','relax','nature'].map((id, idx) => (
            <Card key={id} style={{ height: 100, padding: t.spacing.lg, marginBottom: t.spacing.lg }}>
              <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
                <AText>Playlist {idx+1}</AText>
                <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                  <Text style={{ color: t.color.textDim }}>{downloads.has(id) ? 'Downloaded' : 'Download'}</Text>
                  <View style={{ width: t.spacing.sm }} />
                  <Switch
                    value={downloads.has(id)}
                    onValueChange={async (v) => {
                      const set = await setDownloaded(id, v);
                      setDownloads(new Set(set));
                    }}
                  />
                </View>
              </View>
            </Card>
          ))}
        </View>
      </ScrollView>
    </View>
  );
}

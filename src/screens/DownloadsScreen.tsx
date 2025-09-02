import React from 'react';
import { View, Text, FlatList, Pressable } from 'react-native';
import { useTokens } from 'src/theme/ThemeProvider';
import { listDownloads, removeDownload } from 'src/storage/DownloadsStore';
import Card from 'src/components/Card';
import AText from 'src/components/AText';
import * as Haptics from 'expo-haptics';

type Item = Awaited<ReturnType<typeof listDownloads>>[number];

export default function DownloadsScreen() {
  const t = useTokens();
  const [items, setItems] = React.useState<Item[]>([]);
  React.useEffect(() => {
    (async () => setItems(await listDownloads()))();
  }, []);

  const remove = async (id: string) => {
    Haptics.selectionAsync();
    await removeDownload(id);
    setItems(await listDownloads());
  };

  return (
    <View style={{ flex: 1, backgroundColor: t.color.surface, padding: t.spacing.xl }}>
      <AText variant="xl" style={{ marginBottom: t.spacing.lg }}>Downloads</AText>
      {items.length === 0 ? (
        <AText variant="sm" color={t.color.textDim}>No downloads yet</AText>
      ) : (
        <FlatList
          data={items}
          keyExtractor={(it) => it.id}
          ItemSeparatorComponent={() => <View style={{ height: t.spacing.md }} />}
          renderItem={({ item }) => (
            <Card elevated blurred style={{ padding: t.spacing.md }}>
              <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
                <View style={{ flex: 1, paddingRight: t.spacing.md }}>
                  <AText>{item.id}</AText>
                  <AText variant="xs" color={t.color.textDim} numberOfLines={1}>{item.localUri}</AText>
                </View>
                <Pressable onPress={() => remove(item.id)} accessibilityRole="button" accessibilityLabel="Remove download">
                  <Text style={{ color: t.color.text, fontSize: 16 }}>✕</Text>
                </Pressable>
              </View>
            </Card>
          )}
        />
      )}
    </View>
  );
}


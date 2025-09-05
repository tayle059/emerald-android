import React from 'react';
import { View, Text, Pressable, ScrollView, Modal, Alert } from 'react-native';
import { useTokens } from 'src/theme/ThemeProvider';
import AText from 'src/components/AText';
import { JournalEntry, loadEntries, deleteEntry } from 'src/storage/JournalStore';

function localISO(d: Date) {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}
function daysInMonth(year: number, month: number) { return new Date(year, month + 1, 0).getDate(); }
function startOfMonth(year: number, month: number) { return new Date(year, month, 1); }
function getMonthGrid(year: number, month: number): (Date | null)[][] {
  const first = startOfMonth(year, month);
  const dim = daysInMonth(year, month);
  const startWeekday = first.getDay(); // 0-6, Sun first
  const days: (Date|null)[] = [];
  for (let i=0;i<startWeekday;i++) days.push(null);
  for (let d=1; d<=dim; d++) days.push(new Date(year, month, d));
  while (days.length % 7 !== 0) days.push(null);
  const weeks: (Date|null)[][] = [];
  for (let i=0;i<days.length;i+=7) weeks.push(days.slice(i,i+7));
  return weeks;
}

export default function JournalLibraryScreen() {
  const t = useTokens();
  const [entries, setEntries] = React.useState<JournalEntry[]>([]);
  const [month, setMonth] = React.useState(() => { const d = new Date(); return new Date(d.getFullYear(), d.getMonth(), 1); });
  const [selectedISO, setSelectedISO] = React.useState<string>(localISO(new Date()));
  const [openListISO, setOpenListISO] = React.useState<string | null>(null);
  const [detail, setDetail] = React.useState<JournalEntry | null>(null);

  React.useEffect(() => {
    (async () => {
      const list = await loadEntries();
      setEntries(list.sort((a,b) => (b.createdAt||0)-(a.createdAt||0)));
    })();
  }, []);

  const refresh = async () => {
    const list = await loadEntries();
    const sorted = list.sort((a,b) => (b.createdAt||0)-(a.createdAt||0));
    setEntries(sorted);
    if (openListISO) {
      const stillHas = sorted.some(e => {
        const k = e.createdAt ? localISO(new Date(e.createdAt)) : e.dateISO;
        return k === openListISO;
      });
      if (!stillHas) setOpenListISO(null);
    }
  };

  const confirmDelete = (entry: JournalEntry) => {
    Alert.alert('Delete entry?', 'This will remove the entry and its audio.', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: async () => {
          await deleteEntry(entry.id, true);
          if (detail && detail.id === entry.id) setDetail(null);
          await refresh();
        },
      },
    ]);
  };

  const year = month.getFullYear();
  const mon = month.getMonth();
  const weeks = getMonthGrid(year, mon);
  const entriesByDate = React.useMemo(() => {
    const map = new Map<string, JournalEntry[]>();
    for (const e of entries) {
      // Group by local date derived from createdAt when available to avoid UTC off-by-one
      const k = e.createdAt ? localISO(new Date(e.createdAt)) : e.dateISO;
      if (!map.has(k)) map.set(k, []);
      map.get(k)!.push(e);
    }
    return map;
  }, [entries]);

  const selectedEntries = React.useMemo(() => {
    return entriesByDate.get(selectedISO) || [];
  }, [entriesByDate, selectedISO]);
  const monthName = month.toLocaleDateString(undefined, { month: 'long', year: 'numeric' });
  const dayNames = ['S','M','T','W','T','F','S'];

  return (
    <View style={{ flex: 1, backgroundColor: t.color.surface, padding: t.spacing.lg }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: t.spacing.md }}>
        <Pressable onPress={() => setMonth(new Date(year, mon-1, 1))} style={{ padding: 8 }}>
          <AText variant="md">‹</AText>
        </Pressable>
        <AText variant="md">{monthName}</AText>
        <Pressable onPress={() => setMonth(new Date(year, mon+1, 1))} style={{ padding: 8 }}>
          <AText variant="md">›</AText>
        </Pressable>
      </View>

      {/* Day headers */}
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: 6 }}>
        {dayNames.map((d, i) => (
          <View key={`${d}-${i}`} style={{ width: `${100/7}%`, alignItems: 'center' }}>
            <AText variant="xs" color={t.color.textDim}>{d}</AText>
          </View>
        ))}
      </View>

      {/* Calendar grid */}
      {weeks.map((w, wi) => (
        <View key={wi} style={{ flexDirection: 'row' }}>
          {w.map((d, di) => {
            if (!d) return <View key={di} style={{ width: `${100/7}%`, height: 44 }} />;
            const iso = localISO(d);
            const has = (entriesByDate.get(iso)?.length || 0) > 0;
            const bg = has ? 'rgba(0,200,0,0.15)' : 'rgba(200,0,0,0.15)';
            const isSel = selectedISO === iso;
            return (
              <Pressable key={di} onPress={() => setSelectedISO(iso)} style={{ width: `${100/7}%`, height: 44, padding: 4 }}>
                <View style={{ flex:1, borderRadius: 8, backgroundColor: bg, borderWidth: isSel ? 1 : 0, borderColor: t.color.primary200, alignItems: 'center', justifyContent: 'center' }}>
                  <Text style={{ color: t.color.text }}>{d.getDate()}</Text>
                  {has && (
                    <Pressable
                      onPress={() => { setSelectedISO(iso); setOpenListISO(iso); }}
                      style={{ position: 'absolute', right: 4, bottom: 2 }}
                      accessibilityRole="button"
                    >
                      <Text>📁</Text>
                    </Pressable>
                  )}
                </View>
              </Pressable>
            );
          })}
        </View>
      ))}

      {/* Selected day entries (shown when user taps folder icon) */}
      {openListISO === selectedISO && (
        <View style={{ marginTop: t.spacing.lg }}>
          <AText variant="md" style={{ marginBottom: t.spacing.sm }}>{new Date(selectedISO).toLocaleDateString(undefined, { month: 'long', day: 'numeric', year: 'numeric' })}</AText>
          {selectedEntries.length === 0 ? (
            <AText variant="sm" color={t.color.textDim}>No entries for this day</AText>
          ) : (
            <ScrollView style={{ maxHeight: '50%' }}>
              {selectedEntries.map((e) => (
                <View key={e.id} style={{ flexDirection: 'row', alignItems: 'center', borderBottomWidth: 1, borderBottomColor: 'rgba(255,255,255,0.15)' }}>
                  <Pressable onPress={() => setDetail(e)} style={{ flex: 1, paddingVertical: 10 }}>
                    <AText variant="sm" color={t.color.text}>
                      • {(e.text || '').replace(/\s+/g, ' ').slice(0, 140)}{(e.text || '').length > 140 ? '…' : ''}
                    </AText>
                  </Pressable>
                  <Pressable onPress={() => confirmDelete(e)} accessibilityRole="button" style={{ paddingVertical: 6, paddingHorizontal: 10, borderRadius: 8, backgroundColor: 'rgba(255,0,0,0.12)', marginLeft: 8 }}>
                    <Text style={{ fontSize: 16, color: '#ff6b6b' }}>🗑️</Text>
                  </Pressable>
                </View>
              ))}
            </ScrollView>
          )}
        </View>
      )}

      {/* Entry detail popup */}
      <Modal visible={!!detail} transparent animationType="slide" onRequestClose={() => setDetail(null)}>
        <Pressable style={{ flex: 1, backgroundColor: 'rgba(0,0,0,0.4)' }} onPress={() => setDetail(null)} />
        <View style={{ position: 'absolute', left: 16, right: 16, top: '20%', bottom: '20%', backgroundColor: t.color.surface, borderRadius: 12, padding: 16 }}>
          {detail && (
            <>
              <AText variant="md" style={{ marginBottom: 8 }}>{new Date(detail.createdAt || Date.now()).toLocaleDateString(undefined, { year: 'numeric', month: 'long', day: 'numeric' })}</AText>
              <ScrollView style={{ flex: 1 }}>
                <Text style={{ color: t.color.text }}>{detail.text || ''}</Text>
              </ScrollView>
              <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginTop: 12 }}>
                <Pressable onPress={() => detail && confirmDelete(detail)} style={{ paddingVertical: 8, paddingHorizontal: 12, borderRadius: 8, backgroundColor: 'rgba(255,0,0,0.12)' }}>
                  <AText variant="sm" style={{ color: '#ff6b6b' }}>🗑️ Delete</AText>
                </Pressable>
                <Pressable onPress={() => setDetail(null)} style={{ paddingVertical: 8, paddingHorizontal: 12, borderRadius: 8, backgroundColor: t.color.card }}>
                  <AText variant="sm">Close</AText>
                </Pressable>
              </View>
            </>
          )}
        </View>
      </Modal>
    </View>
  );
}

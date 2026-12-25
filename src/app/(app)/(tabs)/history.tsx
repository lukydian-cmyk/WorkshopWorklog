import { useCallback, useState } from 'react';
import { Alert, ActivityIndicator, FlatList, Pressable, StyleSheet, Text, View } from 'react-native';
import { router, useFocusEffect } from 'expo-router';
import { AppButton } from '@/components/AppButton';
import { AppInput } from '@/components/AppInput';
import { Screen } from '@/components/Screen';
import { SectionTitle } from '@/components/SectionTitle';
import { colors } from '@/theme/colors';
import { useAppSelector } from '@/store/hooks';
import { listLocalSessions, markSessionSynced } from '@/storage/database';
import { upsertCloudSession } from '@/services/cloudSessions';
import type { WorkSession } from '@/types';
import { formatDateTime, formatDuration } from '@/utils/format';

export default function HistoryScreen() {
  const user = useAppSelector((state) => state.auth.user)!;
  const [search, setSearch] = useState('');
  const [items, setItems] = useState<WorkSession[]>([]);
  const [loading, setLoading] = useState(true);
  const [syncingId, setSyncingId] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      setItems(await listLocalSessions(user.uid, search));
    } catch (error) {
      console.error('[history:load]', error);
      Alert.alert('Gagal memuat riwayat', 'Silakan coba kembali.');
    } finally {
      setLoading(false);
    }
  }, [search, user.uid]);

  useFocusEffect(useCallback(() => {
    load();
  }, [load]));

  async function sync(item: WorkSession) {
    setSyncingId(item.id);
    try {
      await upsertCloudSession(item);
      await markSessionSynced(item.id);
      await load();
    } catch (error) {
      console.error('[history:sync]', error);
      Alert.alert('Sinkronisasi gagal', 'Data lokal tetap tersedia. Coba kembali saat terhubung internet.');
    } finally {
      setSyncingId(null);
    }
  }

  return (
    <Screen scroll={false}>
      <View style={styles.container}>
        <SectionTitle title="Riwayat pekerjaan" subtitle="Data lokal tetap tersedia setelah aplikasi ditutup. Tekan sesi untuk melihat atau mengoreksi jumlah hasil." />
        <AppInput label="Cari kode atau nama produk" value={search} onChangeText={setSearch} returnKeyType="search" />
        {loading ? (
          <View style={styles.center}><ActivityIndicator color={colors.primary} /></View>
        ) : (
          <FlatList
            data={items}
            keyExtractor={(item) => item.id}
            contentContainerStyle={items.length ? styles.list : styles.emptyList}
            keyboardShouldPersistTaps="handled"
            ListEmptyComponent={<Text style={styles.empty}>Belum ada sesi kerja yang tersimpan.</Text>}
            renderItem={({ item }) => (
              <View style={styles.card}>
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel={`Buka detail ${item.productName}`}
                  onPress={() => router.push({ pathname: '/(app)/session/[id]', params: { id: item.id } })}
                  style={({ pressed }) => [styles.cardMain, pressed && styles.pressed]}
                >
                  <View style={styles.cardTop}>
                    <View style={styles.cardTitleWrap}>
                      <Text style={styles.code}>{item.productCode}</Text>
                      <Text style={styles.title}>{item.productName}</Text>
                    </View>
                    <Text style={[styles.sync, item.syncStatus === 'pending' && styles.pending]}>{item.syncStatus === 'synced' ? 'Cloud OK' : 'Pending'}</Text>
                  </View>
                  <Text style={styles.meta}>{formatDateTime(item.startedAt)} · {item.shift}</Text>
                  <Text style={styles.result}>{item.quantity} unit · {formatDuration(item.durationSec)} · {item.unitsPerHour.toFixed(1)} unit/jam</Text>
                </Pressable>
                {item.syncStatus === 'pending' ? (
                  <View style={styles.syncButton}>
                    <AppButton label="Sinkronkan" variant="secondary" onPress={() => sync(item)} loading={syncingId === item.id} />
                  </View>
                ) : null}
              </View>
            )}
          />
        )}
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 20, paddingBottom: 8, gap: 14 },
  center: { flex: 1, justifyContent: 'center' },
  list: { gap: 12, paddingBottom: 24 },
  emptyList: { flexGrow: 1, justifyContent: 'center' },
  empty: { color: colors.inkMuted, textAlign: 'center', lineHeight: 21 },
  card: { backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border, borderRadius: 12, overflow: 'hidden' },
  cardMain: { padding: 16, gap: 8, minHeight: 112 },
  pressed: { backgroundColor: colors.surfaceMuted },
  cardTop: { flexDirection: 'row', justifyContent: 'space-between', gap: 12 },
  cardTitleWrap: { flex: 1 },
  code: { color: colors.accent, fontSize: 12, fontWeight: '900' },
  title: { color: colors.ink, fontSize: 17, fontWeight: '800', marginTop: 2 },
  sync: { color: colors.primary, fontSize: 12, fontWeight: '800' },
  pending: { color: colors.accent },
  meta: { color: colors.inkMuted, fontSize: 13 },
  result: { color: colors.ink, fontSize: 14, fontWeight: '700' },
  syncButton: { paddingHorizontal: 16, paddingBottom: 14 }
});

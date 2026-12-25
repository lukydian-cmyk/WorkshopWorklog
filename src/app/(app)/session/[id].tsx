import { useCallback, useState } from 'react';
import { Alert, StyleSheet, Text, View } from 'react-native';
import { router, useFocusEffect, useLocalSearchParams } from 'expo-router';
import { AppButton } from '@/components/AppButton';
import { AppInput } from '@/components/AppInput';
import { MetricRow } from '@/components/MetricRow';
import { Screen } from '@/components/Screen';
import { SectionTitle } from '@/components/SectionTitle';
import { deleteCloudSession, updateCloudQuantity } from '@/services/cloudSessions';
import { deleteLocalSession, getLocalSession, markSessionSynced, updateLocalQuantity } from '@/storage/database';
import { useAppSelector } from '@/store/hooks';
import { colors } from '@/theme/colors';
import type { WorkSession } from '@/types';
import { formatDateTime, formatDuration } from '@/utils/format';

export default function SessionDetailScreen() {
  const uid = useAppSelector((state) => state.auth.user?.uid);
  const { id } = useLocalSearchParams<{ id: string }>();
  const [item, setItem] = useState<WorkSession | null>(null);
  const [quantity, setQuantity] = useState('');
  const [saving, setSaving] = useState(false);

  const load = useCallback(async () => {
    if (!id || !uid) return;
    const session = await getLocalSession(id);
    const found = session?.userId === uid ? session : null;
    setItem(found);
    setQuantity(found ? String(found.quantity) : '');
  }, [id, uid]);

  useFocusEffect(useCallback(() => { load().catch((error) => console.error('[session:detail]', error)); }, [load]));

  async function saveQuantity() {
    if (!item) return;
    const parsed = Number(quantity);
    if (!Number.isInteger(parsed) || parsed <= 0) return Alert.alert('Jumlah belum valid', 'Masukkan bilangan bulat lebih dari 0.');
    setSaving(true);
    try {
      const updated = await updateLocalQuantity(item.id, parsed);
      try {
        await updateCloudQuantity(updated.id, updated.userId, parsed, updated.unitsPerHour);
        await markSessionSynced(updated.id);
      } catch (cloudError) {
        console.error('[session:update-cloud]', cloudError);
        Alert.alert('Tersimpan lokal', 'Koreksi tersimpan di SQLite, tetapi sinkronisasi cloud tertunda.');
      }
      await load();
    } catch (error) {
      console.error('[session:update]', error);
      Alert.alert('Gagal mengoreksi', 'Perubahan belum dapat disimpan.');
    } finally {
      setSaving(false);
    }
  }

  function remove() {
    if (!item) return;
    Alert.alert('Hapus sesi?', 'Sesi akan dihapus dari perangkat dan cloud.', [
      { text: 'Batal', style: 'cancel' },
      { text: 'Hapus', style: 'destructive', onPress: async () => {
        try {
          await deleteCloudSession(item.id);
          await deleteLocalSession(item.id);
          router.back();
        } catch (error) {
          console.error('[session:delete]', error);
          Alert.alert('Gagal menghapus', 'Data tidak dihapus agar salinan lokal dan cloud tetap konsisten.');
        }
      }}
    ]);
  }

  if (!item) {
    return <Screen><Text style={styles.empty}>Sesi tidak ditemukan.</Text></Screen>;
  }

  return (
    <Screen>
      <SectionTitle title={`${item.productCode} · ${item.productName}`} subtitle="Detail sesi lokal dengan koreksi jumlah hasil dan sinkronisasi cloud." />
      <View style={styles.card}>
        <MetricRow label="Pekerja" value={item.workerName} />
        <MetricRow label="Shift" value={item.shift} />
        <MetricRow label="Mulai" value={formatDateTime(item.startedAt)} />
        <MetricRow label="Selesai" value={formatDateTime(item.endedAt)} />
        <MetricRow label="Durasi" value={formatDuration(item.durationSec)} />
        <MetricRow label="Produktivitas" value={`${item.unitsPerHour.toFixed(1)} unit/jam`} />
        <MetricRow label="Sinkronisasi" value={item.syncStatus === 'synced' ? 'Cloud OK' : 'Pending'} />
      </View>
      <View style={styles.form}>
        <AppInput label="Koreksi jumlah produk" value={quantity} onChangeText={setQuantity} keyboardType="number-pad" />
        <AppButton label="Simpan koreksi" onPress={saveQuantity} loading={saving} />
      </View>
      <AppButton label="Hapus sesi" variant="danger" onPress={remove} />
    </Screen>
  );
}

const styles = StyleSheet.create({
  empty: { color: colors.inkMuted, textAlign: 'center', marginTop: 40 },
  card: { backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border, borderRadius: 12, padding: 16, gap: 10 },
  form: { backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border, borderRadius: 12, padding: 16, gap: 12 }
});

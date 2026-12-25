import { useCallback, useEffect, useMemo, useState } from 'react';
import { Alert, Modal, Pressable, StyleSheet, Text, View } from 'react-native';
import { router, useFocusEffect } from 'expo-router';
import { AppButton } from '@/components/AppButton';
import { AppInput } from '@/components/AppInput';
import { MetricRow } from '@/components/MetricRow';
import { Screen } from '@/components/Screen';
import { SectionTitle } from '@/components/SectionTitle';
import { colors } from '@/theme/colors';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { finishActiveSession, persistActiveSession } from '@/store/sessionSlice';
import { getPersonalSummaryToday, insertLocalSession, markSessionSynced } from '@/storage/database';
import { upsertCloudSession } from '@/services/cloudSessions';
import type { PersonalSummary, WorkSession } from '@/types';
import { formatDuration, makeSessionId, productivity } from '@/utils/format';

export default function WorkScreen() {
  const dispatch = useAppDispatch();
  const user = useAppSelector((state) => state.auth.user)!;
  const settings = useAppSelector((state) => state.settings.value);
  const storedActive = useAppSelector((state) => state.session.active);
  const active = storedActive?.userId === user.uid ? storedActive : null;
  const [productCode, setProductCode] = useState(settings.defaultProductCode);
  const [productName, setProductName] = useState(settings.defaultProductName);
  const [now, setNow] = useState(Date.now());
  const [quantity, setQuantity] = useState('');
  const [stopVisible, setStopVisible] = useState(false);
  const [saving, setSaving] = useState(false);
  const [summary, setSummary] = useState<PersonalSummary>({ sessions: 0, totalQuantity: 0, totalDurationSec: 0 });

  useEffect(() => {
    if (!active) {
      setProductCode(settings.defaultProductCode);
      setProductName(settings.defaultProductName);
    }
  }, [active, settings.defaultProductCode, settings.defaultProductName]);

  useFocusEffect(useCallback(() => {
    getPersonalSummaryToday(user.uid).then(setSummary).catch((error) => console.error('[summary:today]', error));
  }, [user.uid]));

  useFocusEffect(useCallback(() => {
    const timer = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(timer);
  }, []));

  const elapsed = useMemo(() => active
    ? Math.max(0, Math.floor((now - new Date(active.startedAt).getTime()) / 1000))
    : 0, [active, now]);

  async function startWork() {
    if (storedActive) {
      Alert.alert('Sesi masih aktif', 'Selesaikan sesi menggunakan akun pemiliknya terlebih dahulu.');
      return;
    }
    if (!productCode.trim() || !productName.trim()) {
      Alert.alert('Produk belum lengkap', 'Isi kode dan nama produk sebelum memulai pekerjaan.');
      return;
    }
    await dispatch(persistActiveSession({
      id: makeSessionId(),
      userId: user.uid,
      workerName: user.displayName || user.email,
      shift: settings.shift,
      productCode: productCode.trim(),
      productName: productName.trim(),
      startedAt: new Date().toISOString()
    })).unwrap();
  }

  async function stopWork() {
    const parsed = Number(quantity);
    if (!Number.isInteger(parsed) || parsed <= 0) {
      Alert.alert('Jumlah belum valid', 'Masukkan jumlah produk berupa bilangan bulat lebih dari 0.');
      return;
    }
    if (!active) return;
    setSaving(true);
    const endedAt = new Date().toISOString();
    const durationSec = Math.max(1, Math.floor((new Date(endedAt).getTime() - new Date(active.startedAt).getTime()) / 1000));
    const session: WorkSession = {
      ...active,
      endedAt,
      durationSec,
      quantity: parsed,
      unitsPerHour: productivity(parsed, durationSec),
      syncStatus: 'pending',
      createdAt: endedAt
    };
    try {
      await insertLocalSession(session);
      try {
        await upsertCloudSession(session);
        await markSessionSynced(session.id);
      } catch (cloudError) {
        console.error('[session:cloud-save]', cloudError);
        Alert.alert('Tersimpan lokal', 'Data pekerjaan aman di perangkat, tetapi sinkronisasi cloud tertunda. Coba lagi dari Riwayat.');
      }
      await dispatch(finishActiveSession()).unwrap();
      setQuantity('');
      setStopVisible(false);
      setSummary(await getPersonalSummaryToday(user.uid));
    } catch (error) {
      console.error('[session:stop]', error);
      Alert.alert('Gagal menyimpan', 'Data belum dapat disimpan. Jangan tutup sesi sampai masalah diperbaiki.');
    } finally {
      setSaving(false);
    }
  }

  return (
    <Screen>
      <View style={styles.headerRow}>
        <View style={styles.headerText}>
          <Text style={styles.kicker}>SHIFT {settings.shift.toUpperCase()}</Text>
          <Text style={styles.name}>{user.displayName || 'Pekerja Workshop'}</Text>
          <Text style={styles.email}>{user.email}</Text>
        </View>
        <Pressable accessibilityRole="button" onPress={() => router.push('/(app)/profile')} style={styles.profileButton}>
          <Text style={styles.profileLabel}>Profil</Text>
        </Pressable>
      </View>

      <View style={[styles.workPanel, active && styles.workPanelActive]}>
        <Text style={styles.status}>{active ? 'PEKERJAAN BERJALAN' : 'SIAP MEMULAI'}</Text>
        <Text style={styles.timer}>{formatDuration(elapsed)}</Text>
        <Text style={styles.product}>{active ? `${active.productCode}  ${active.productName}` : 'Pilih produk lalu tekan START'}</Text>
        {active ? (
          <AppButton label="STOP PEKERJAAN" variant="danger" onPress={() => setStopVisible(true)} accessibilityHint="Mengakhiri timer dan membuka form jumlah hasil" />
        ) : (
          <AppButton label="START PEKERJAAN" onPress={startWork} accessibilityHint="Memulai pencatatan waktu pekerjaan" />
        )}
      </View>

      {!active ? (
        <View style={styles.formCard}>
          <SectionTitle title="Produk yang dikerjakan" subtitle="Produk tersimpan di sesi bersama waktu mulai, pekerja, dan shift." />
          <AppInput label="Kode produk" value={productCode} onChangeText={setProductCode} autoCapitalize="characters" />
          <AppInput label="Nama produk" value={productName} onChangeText={setProductName} />
        </View>
      ) : null}

      <View style={styles.summaryCard}>
        <SectionTitle title="Ringkasan hari ini" subtitle="Dihitung dari SQLite lokal dengan query agregat." />
        <MetricRow label="Sesi selesai" value={String(summary.sessions)} />
        <MetricRow label="Total produk" value={`${summary.totalQuantity} unit`} />
        <MetricRow label="Durasi tercatat" value={formatDuration(summary.totalDurationSec)} />
      </View>

      <Modal visible={stopVisible} transparent animationType="fade" onRequestClose={() => setStopVisible(false)}>
        <View style={styles.modalBackdrop}>
          <View style={styles.modalCard}>
            <SectionTitle title="Akhiri pekerjaan" subtitle="Masukkan jumlah produk yang benar-benar selesai diproses pada sesi ini." />
            <AppInput label="Jumlah produk" value={quantity} onChangeText={setQuantity} keyboardType="number-pad" />
            <View style={styles.modalActions}>
              <AppButton label="Batal" variant="secondary" onPress={() => setStopVisible(false)} disabled={saving} />
              <AppButton label="Simpan & Stop" variant="danger" onPress={stopWork} loading={saving} />
            </View>
          </View>
        </View>
      </Modal>
    </Screen>
  );
}

const styles = StyleSheet.create({
  headerRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 12 },
  headerText: { flex: 1 },
  kicker: { color: colors.accent, fontSize: 12, fontWeight: '900', letterSpacing: 0.5 },
  name: { color: colors.ink, fontSize: 22, fontWeight: '900', marginTop: 4 },
  email: { color: colors.inkMuted, fontSize: 13, marginTop: 2 },
  profileButton: { minWidth: 64, minHeight: 44, alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: colors.border, borderRadius: 10, backgroundColor: colors.surface },
  profileLabel: { color: colors.ink, fontWeight: '700' },
  workPanel: { backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border, borderRadius: 16, padding: 20, gap: 16 },
  workPanelActive: { borderColor: colors.accent, borderWidth: 2 },
  status: { color: colors.inkMuted, fontSize: 12, fontWeight: '900', letterSpacing: 0.5 },
  timer: { color: colors.ink, fontSize: 48, fontVariant: ['tabular-nums'], fontWeight: '900', textAlign: 'center' },
  product: { color: colors.ink, fontSize: 15, fontWeight: '700', textAlign: 'center' },
  formCard: { backgroundColor: colors.surface, padding: 18, borderWidth: 1, borderColor: colors.border, borderRadius: 14, gap: 14 },
  summaryCard: { backgroundColor: colors.surfaceMuted, padding: 18, borderRadius: 12, gap: 12 },
  modalBackdrop: { flex: 1, backgroundColor: 'rgba(23, 33, 27, 0.48)', justifyContent: 'center', padding: 20 },
  modalCard: { backgroundColor: colors.surface, borderRadius: 14, padding: 18, gap: 16 },
  modalActions: { gap: 10 }
});

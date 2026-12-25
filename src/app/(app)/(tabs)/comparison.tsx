import { useCallback, useMemo, useState } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, Text, View } from 'react-native';
import { useFocusEffect } from 'expo-router';
import { AppInput } from '@/components/AppInput';
import { Screen } from '@/components/Screen';
import { SectionTitle } from '@/components/SectionTitle';
import { fetchCloudSessionsSince } from '@/services/cloudSessions';
import { colors } from '@/theme/colors';
import type { WorkSession } from '@/types';
import { compareWorkers } from '@/utils/metrics';
import { formatDuration } from '@/utils/format';

type Period = 1 | 7 | 30;

export default function ComparisonScreen() {
  const [period, setPeriod] = useState<Period>(7);
  const [search, setSearch] = useState('');
  const [sessions, setSessions] = useState<WorkSession[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    const since = new Date(Date.now() - period * 24 * 3600 * 1000).toISOString();
    try {
      setSessions(await fetchCloudSessionsSince(since));
    } catch (e) {
      console.error('[comparison:load]', e);
      setError('Data perbandingan belum dapat dimuat. Periksa koneksi dan konfigurasi Firestore.');
    } finally {
      setLoading(false);
    }
  }, [period]);

  useFocusEffect(useCallback(() => { load(); }, [load]));

  const filtered = useMemo(() => {
    const term = search.trim().toLowerCase();
    return term
      ? sessions.filter((item) => `${item.productCode} ${item.productName}`.toLowerCase().includes(term))
      : sessions;
  }, [search, sessions]);
  const workers = useMemo(() => compareWorkers(filtered), [filtered]);

  return (
    <Screen>
      <SectionTitle title="Perbandingan pekerja" subtitle="Semua pekerja dibandingkan pada rentang waktu yang sama. Produktivitas dihitung dari total unit dibagi total durasi kerja." />
      <View style={styles.periods}>
        {[1, 7, 30].map((value) => (
          <Pressable key={value} onPress={() => setPeriod(value as Period)} style={[styles.period, period === value && styles.periodActive]}>
            <Text style={[styles.periodLabel, period === value && styles.periodLabelActive]}>{value === 1 ? 'Hari ini' : `${value} hari`}</Text>
          </Pressable>
        ))}
      </View>
      <AppInput label="Filter produk" value={search} onChangeText={setSearch} placeholder="Contoh: PANEL-01" />
      <Text style={styles.note}>Gunakan produk yang sama saat membandingkan pekerja agar hasil tidak bias oleh tingkat kesulitan produk yang berbeda.</Text>
      {loading ? <ActivityIndicator color={colors.primary} size="large" /> : null}
      {error ? <Text style={styles.error}>{error}</Text> : null}
      {!loading && !error && workers.length === 0 ? <Text style={styles.empty}>Belum ada data cloud pada periode dan filter ini.</Text> : null}
      <View style={styles.list}>
        {workers.map((worker, index) => (
          <View key={worker.userId} style={styles.card}>
            <View style={styles.rank}><Text style={styles.rankText}>{index + 1}</Text></View>
            <View style={styles.workerBody}>
              <Text style={styles.worker}>{worker.workerName}</Text>
              <Text style={styles.meta}>{worker.sessions} sesi · {worker.totalQuantity} unit · {formatDuration(worker.totalDurationSec)}</Text>
              <Text style={styles.rate}>{worker.unitsPerHour.toFixed(1)} unit/jam</Text>
            </View>
          </View>
        ))}
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  periods: { flexDirection: 'row', gap: 8 },
  period: { minHeight: 44, flex: 1, borderWidth: 1, borderColor: colors.border, borderRadius: 10, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.surface },
  periodActive: { backgroundColor: colors.primary, borderColor: colors.primary },
  periodLabel: { color: colors.ink, fontWeight: '700', fontSize: 13 },
  periodLabelActive: { color: '#FFFFFF' },
  note: { color: colors.inkMuted, fontSize: 13, lineHeight: 19 },
  error: { color: colors.danger, backgroundColor: colors.dangerSoft, padding: 14, borderRadius: 10, lineHeight: 20 },
  empty: { color: colors.inkMuted, textAlign: 'center', paddingVertical: 30 },
  list: { gap: 10 },
  card: { flexDirection: 'row', gap: 12, backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border, padding: 14, borderRadius: 12 },
  rank: { width: 36, height: 36, borderRadius: 8, backgroundColor: colors.surfaceMuted, alignItems: 'center', justifyContent: 'center' },
  rankText: { color: colors.ink, fontWeight: '900' },
  workerBody: { flex: 1, gap: 4 },
  worker: { color: colors.ink, fontSize: 16, fontWeight: '800' },
  meta: { color: colors.inkMuted, fontSize: 13 },
  rate: { color: colors.primary, fontSize: 18, fontWeight: '900' }
});

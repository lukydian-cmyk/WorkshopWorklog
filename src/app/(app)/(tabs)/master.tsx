import { useCallback, useMemo, useState } from 'react';
import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';
import { useFocusEffect } from 'expo-router';
import { AppInput } from '@/components/AppInput';
import { Screen } from '@/components/Screen';
import { SectionTitle } from '@/components/SectionTitle';
import { fetchCloudSessionsSince } from '@/services/cloudSessions';
import { colors } from '@/theme/colors';
import type { WorkSession } from '@/types';
import { buildProductMaster } from '@/utils/metrics';
import { formatDuration } from '@/utils/format';

export default function MasterScreen() {
  const [sessions, setSessions] = useState<WorkSession[]>([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useFocusEffect(useCallback(() => {
    let active = true;
    setLoading(true);
    setError('');
    fetchCloudSessionsSince()
      .then((data) => active && setSessions(data))
      .catch((e) => {
        console.error('[master:load]', e);
        if (active) setError('Master data belum dapat dihitung karena data cloud tidak tersedia.');
      })
      .finally(() => active && setLoading(false));
    return () => { active = false; };
  }, []));

  const items = useMemo(() => {
    const term = search.trim().toLowerCase();
    return buildProductMaster(sessions).filter((item) =>
      !term || `${item.productCode} ${item.productName}`.toLowerCase().includes(term)
    );
  }, [search, sessions]);

  return (
    <Screen>
      <SectionTitle title="Master waktu produksi" subtitle="Ringkasan historis produk serupa. Gunakan jumlah sampel sebagai konteks sebelum menjadikannya acuan estimasi." />
      <AppInput label="Cari produk" value={search} onChangeText={setSearch} />
      {loading ? <ActivityIndicator color={colors.primary} size="large" /> : null}
      {error ? <Text style={styles.error}>{error}</Text> : null}
      {!loading && !error && items.length === 0 ? <Text style={styles.empty}>Belum ada data yang cukup untuk membentuk master produksi.</Text> : null}
      <View style={styles.list}>
        {items.map((item) => (
          <View key={`${item.productCode}:${item.productName}`} style={styles.card}>
            <Text style={styles.code}>{item.productCode}</Text>
            <Text style={styles.title}>{item.productName}</Text>
            <Text style={styles.statement}>Berdasarkan {item.sessions} sesi, {item.totalQuantity} unit diproses dalam total {formatDuration(item.totalDurationSec)}.</Text>
            <View style={styles.metrics}>
              <Text style={styles.metric}>Rata-rata/sesi  {formatDuration(item.averageDurationSec)}</Text>
              <Text style={styles.metric}>Rata-rata/unit  {formatDuration(item.secondsPerUnit)}</Text>
              <Text style={styles.primaryMetric}>{item.unitsPerHour.toFixed(1)} unit/jam</Text>
            </View>
          </View>
        ))}
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  error: { color: colors.danger, backgroundColor: colors.dangerSoft, padding: 14, borderRadius: 10, lineHeight: 20 },
  empty: { color: colors.inkMuted, textAlign: 'center', paddingVertical: 30 },
  list: { gap: 12 },
  card: { backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border, borderRadius: 12, padding: 16, gap: 8 },
  code: { color: colors.accent, fontSize: 12, fontWeight: '900' },
  title: { color: colors.ink, fontSize: 18, fontWeight: '900' },
  statement: { color: colors.inkMuted, fontSize: 14, lineHeight: 20 },
  metrics: { borderTopWidth: 1, borderTopColor: colors.border, paddingTop: 10, gap: 5 },
  metric: { color: colors.ink, fontSize: 14, fontWeight: '700' },
  primaryMetric: { color: colors.primary, fontSize: 20, fontWeight: '900', marginTop: 2 }
});

import { useEffect, useState } from 'react';
import { Alert, Pressable, StyleSheet, Text, View } from 'react-native';
import { AppButton } from '@/components/AppButton';
import { AppInput } from '@/components/AppInput';
import { Screen } from '@/components/Screen';
import { SectionTitle } from '@/components/SectionTitle';
import { logoutAccount, updateDisplayName } from '@/services/auth';
import { colors } from '@/theme/colors';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { saveSettings } from '@/store/settingsSlice';
import { authResolved } from '@/store/authSlice';
import type { Shift } from '@/types';
import { useRouter } from 'expo-router';

const shifts: Shift[] = ['Pagi', 'Siang', 'Malam'];

export default function ProfileScreen() {
  const router = useRouter();
  const dispatch = useAppDispatch();
  const user = useAppSelector((state) => state.auth.user)!;
  const stored = useAppSelector((state) => state.settings.value);
  const saving = useAppSelector((state) => state.settings.saving);
  const [name, setName] = useState(user.displayName);
  const [shift, setShift] = useState<Shift>(stored.shift);
  const [defaultProductCode, setDefaultProductCode] = useState(stored.defaultProductCode);
  const [defaultProductName, setDefaultProductName] = useState(stored.defaultProductName);

  useEffect(() => {
    setShift(stored.shift);
    setDefaultProductCode(stored.defaultProductCode);
    setDefaultProductName(stored.defaultProductName);
  }, [stored]);

  async function save() {
    if (name.trim().length < 3) return Alert.alert('Nama belum valid', 'Nama minimal 3 karakter.');
    try {
      if (name.trim() !== user.displayName) {
        await updateDisplayName(name);
        dispatch(authResolved({ ...user, displayName: name.trim() }));
      }
      await dispatch(saveSettings({ shift, defaultProductCode: defaultProductCode.trim(), defaultProductName: defaultProductName.trim() })).unwrap();
      Alert.alert('Profil tersimpan', 'Profil Firebase dan preferensi lokal telah diperbarui.');
    } catch (error) {
      console.error('[profile:save]', error);
      Alert.alert('Gagal menyimpan', 'Periksa koneksi lalu coba lagi.');
    }
  }

  async function handleLogout() {
  try {
    await logoutAccount();
    router.replace('/(auth)/login');
  } catch (error) {
    console.error('[auth:logout]', error);
    Alert.alert('Logout gagal', 'Silakan coba kembali.');
  }
}

  return (
    <Screen>
      <SectionTitle title="Profil pekerja" subtitle="Nama akun tersimpan di Firebase. Shift dan produk default disimpan lokal dengan AsyncStorage." />
      <View style={styles.card}>
        <AppInput label="Nama tampilan" value={name} onChangeText={setName} />
        <Text style={styles.label}>Shift</Text>
        <View style={styles.shifts}>
          {shifts.map((item) => (
            <Pressable key={item} onPress={() => setShift(item)} style={[styles.shift, shift === item && styles.shiftActive]}>
              <Text style={[styles.shiftLabel, shift === item && styles.shiftLabelActive]}>{item}</Text>
            </Pressable>
          ))}
        </View>
        <AppInput label="Kode produk default" value={defaultProductCode} onChangeText={setDefaultProductCode} autoCapitalize="characters" />
        <AppInput label="Nama produk default" value={defaultProductName} onChangeText={setDefaultProductName} />
        <AppButton label="Simpan profil" onPress={save} loading={saving} />
      </View>
      <View style={styles.logout}>
        <AppButton
  label="Logout"
  variant="danger"
  onPress={handleLogout}
/>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  card: { gap: 14, backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border, padding: 18, borderRadius: 14 },
  label: { color: colors.ink, fontWeight: '700', fontSize: 14 },
  shifts: { flexDirection: 'row', gap: 8 },
  shift: { flex: 1, minHeight: 44, borderRadius: 10, borderWidth: 1, borderColor: colors.border, alignItems: 'center', justifyContent: 'center' },
  shiftActive: { backgroundColor: colors.primary, borderColor: colors.primary },
  shiftLabel: { color: colors.ink, fontWeight: '700' },
  shiftLabelActive: { color: '#FFFFFF' },
  logout: { marginTop: 6 }
});

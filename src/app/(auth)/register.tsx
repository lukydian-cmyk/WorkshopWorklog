import { useState } from 'react';
import { Alert, StyleSheet, Text, View } from 'react-native';
import { Link } from 'expo-router';
import { AppButton } from '@/components/AppButton';
import { AppInput } from '@/components/AppInput';
import { Screen } from '@/components/Screen';
import { registerAccount } from '@/services/auth';
import { colors } from '@/theme/colors';

export default function RegisterScreen() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [loading, setLoading] = useState(false);

  async function submit() {
    if (name.trim().length < 3) return Alert.alert('Nama belum valid', 'Nama minimal 3 karakter.');
    if (!email.includes('@')) return Alert.alert('Email belum valid', 'Masukkan alamat email yang benar.');
    if (password.length < 6) return Alert.alert('Password terlalu pendek', 'Password minimal 6 karakter.');
    if (password !== confirm) return Alert.alert('Password tidak sama', 'Ulangi password dengan nilai yang sama.');
    setLoading(true);
    try {
      await registerAccount(name, email, password);
      Alert.alert('Akun dibuat', 'Tautan verifikasi email telah dikirim.');
    } catch (error) {
      console.error('[auth:register]', error);
      Alert.alert('Pendaftaran gagal', 'Email mungkin sudah digunakan atau koneksi sedang bermasalah.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <Screen>
      <View style={styles.heading}>
        <Text style={styles.title}>Daftar pekerja</Text>
        <Text style={styles.subtitle}>Gunakan akun dummy untuk pengujian proyek dan hindari data pribadi rekan kerja.</Text>
      </View>
      <View style={styles.form}>
        <AppInput label="Nama tampilan" value={name} onChangeText={setName} />
        <AppInput label="Email" autoCapitalize="none" keyboardType="email-address" value={email} onChangeText={setEmail} />
        <AppInput label="Password" secureTextEntry value={password} onChangeText={setPassword} />
        <AppInput label="Ulangi password" secureTextEntry value={confirm} onChangeText={setConfirm} />
        <AppButton label="Daftar" onPress={submit} loading={loading} />
        <Link href="/(auth)/login" style={styles.link}>Sudah punya akun? Masuk</Link>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  heading: { gap: 8 },
  title: { color: colors.ink, fontSize: 28, fontWeight: '900' },
  subtitle: { color: colors.inkMuted, fontSize: 14, lineHeight: 21 },
  form: { gap: 14, backgroundColor: colors.surface, padding: 18, borderRadius: 14, borderWidth: 1, borderColor: colors.border },
  link: { color: colors.primary, fontWeight: '700', fontSize: 14, minHeight: 44, textAlignVertical: 'center' }
});

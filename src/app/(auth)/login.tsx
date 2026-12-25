import { useState } from 'react';
import { Alert, Pressable, StyleSheet, Text, View } from 'react-native';
import { Link, useRouter } from 'expo-router';
import { AppButton } from '@/components/AppButton';
import { AppInput } from '@/components/AppInput';
import { Screen } from '@/components/Screen';
import { loginAccount } from '@/services/auth';
import { colors } from '@/theme/colors';

export default function LoginScreen() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);

  async function submit() {
    if (!email.trim() || !password) {
      Alert.alert('Data belum lengkap', 'Isi email dan password.');
      return;
    }
    setLoading(true);
    try {
      await loginAccount(email, password);
      router.replace('/(app)/(tabs)');
    } catch (error) {
      console.error('[auth:login]', error);
      Alert.alert('Tidak dapat masuk', 'Email atau password salah, atau koneksi sedang bermasalah.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <Screen contentStyle={styles.content}>
      <View style={styles.heading}>
        <Text style={styles.kicker}>WORKSHOP WORKLOG</Text>
        <Text style={styles.title}>Masuk untuk mencatat pekerjaan</Text>
        <Text style={styles.subtitle}>Durasi dan output dicatat per sesi agar hasil kerja dapat dibandingkan pada periode yang sama.</Text>
      </View>
      <View style={styles.form}>
        <AppInput label="Email" autoCapitalize="none" keyboardType="email-address" value={email} onChangeText={setEmail} />
        <AppInput label="Password" secureTextEntry={!showPassword} value={password} onChangeText={setPassword} />
        <Pressable onPress={() => setShowPassword((value) => !value)} style={styles.textButton}>
          <Text style={styles.link}>{showPassword ? 'Sembunyikan password' : 'Tampilkan password'}</Text>
        </Pressable>
        <AppButton label="Masuk" onPress={submit} loading={loading} />
        <View style={styles.inlineLinks}>
          <Link href="/(auth)/forgot-password" style={styles.link}>Lupa password</Link>
          <Link href="/(auth)/register" style={styles.link}>Daftar akun</Link>
        </View>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: { flexGrow: 1, justifyContent: 'center' },
  heading: { gap: 10 },
  kicker: { color: colors.accent, fontWeight: '800', fontSize: 13, letterSpacing: 0.4 },
  title: { color: colors.ink, fontSize: 30, lineHeight: 36, fontWeight: '900' },
  subtitle: { color: colors.inkMuted, fontSize: 15, lineHeight: 22 },
  form: { gap: 14, backgroundColor: colors.surface, padding: 18, borderRadius: 14, borderWidth: 1, borderColor: colors.border },
  textButton: { minHeight: 44, justifyContent: 'center', alignSelf: 'flex-start' },
  link: { color: colors.primary, fontWeight: '700', fontSize: 14 },
  inlineLinks: { flexDirection: 'row', justifyContent: 'space-between', minHeight: 44, alignItems: 'center' }
});

import { useState } from 'react';
import { Alert, StyleSheet, Text, View } from 'react-native';
import { Link } from 'expo-router';
import { AppButton } from '@/components/AppButton';
import { AppInput } from '@/components/AppInput';
import { Screen } from '@/components/Screen';
import { resetPassword } from '@/services/auth';
import { colors } from '@/theme/colors';

export default function ForgotPasswordScreen() {
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);

  async function submit() {
    if (!email.includes('@')) return Alert.alert('Email belum valid', 'Masukkan alamat email yang benar.');
    setLoading(true);
    try {
      await resetPassword(email);
    } catch (error) {
      console.error('[auth:reset-password]', error);
    } finally {
      setLoading(false);
      Alert.alert('Lupa password', 'Jika email tersebut terdaftar, tautan reset password sudah dikirim.');
    }
  }

  return (
    <Screen contentStyle={styles.content}>
      <View style={styles.heading}>
        <Text style={styles.title}>Reset password</Text>
        <Text style={styles.subtitle}>Masukkan email akun. Pesan hasil dibuat netral agar tidak mengungkap apakah suatu email terdaftar.</Text>
      </View>
      <View style={styles.form}>
        <AppInput label="Email" autoCapitalize="none" keyboardType="email-address" value={email} onChangeText={setEmail} />
        <AppButton label="Kirim tautan reset" onPress={submit} loading={loading} />
        <Link href="/(auth)/login" style={styles.link}>Kembali ke Masuk</Link>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: { flexGrow: 1, justifyContent: 'center' },
  heading: { gap: 8 },
  title: { color: colors.ink, fontSize: 28, fontWeight: '900' },
  subtitle: { color: colors.inkMuted, fontSize: 14, lineHeight: 21 },
  form: { gap: 14, backgroundColor: colors.surface, padding: 18, borderRadius: 14, borderWidth: 1, borderColor: colors.border },
  link: { color: colors.primary, fontWeight: '700', minHeight: 44, textAlignVertical: 'center' }
});

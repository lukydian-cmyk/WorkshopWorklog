import { Stack } from 'expo-router';
import { colors } from '@/theme/colors';

export default function AppLayout() {
  return (
    <Stack screenOptions={{
      headerStyle: { backgroundColor: colors.surface },
      headerTintColor: colors.ink,
      contentStyle: { backgroundColor: colors.background }
    }}>
      <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
      <Stack.Screen name="profile" options={{ title: 'Profil Pekerja' }} />
      <Stack.Screen name="session/[id]" options={{ title: 'Detail Sesi' }} />
    </Stack>
  );
}

import { useEffect } from 'react';
import { ActivityIndicator, StyleSheet, View } from 'react-native';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { onAuthStateChanged } from 'firebase/auth';
import { Provider } from 'react-redux';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { auth } from '@/config/firebase';
import { colors } from '@/theme/colors';
import { initDatabase } from '@/storage/database';
import { store } from '@/store/store';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { authResolved } from '@/store/authSlice';
import { loadSettings } from '@/store/settingsSlice';
import { restoreActiveSession } from '@/store/sessionSlice';

function AppNavigator() {
  const dispatch = useAppDispatch();
  const { user, ready } = useAppSelector((state) => state.auth);

  useEffect(() => {
    initDatabase().catch((error) => console.error('[db:init]', error));
    dispatch(loadSettings());
    dispatch(restoreActiveSession());
    return onAuthStateChanged(auth, (firebaseUser) => {
      dispatch(authResolved(firebaseUser ? {
        uid: firebaseUser.uid,
        email: firebaseUser.email ?? '',
        displayName: firebaseUser.displayName ?? 'Pekerja',
        emailVerified: firebaseUser.emailVerified
      } : null));
    });
  }, [dispatch]);

  if (!ready) {
    return (
      <View style={styles.loading}>
        <ActivityIndicator color={colors.primary} size="large" />
      </View>
    );
  }

  return (
    <>
      <StatusBar style="dark" />
      <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: colors.background } }}>
        <Stack.Protected guard={!user}>
          <Stack.Screen name="(auth)" />
        </Stack.Protected>
        <Stack.Protected guard={Boolean(user)}>
          <Stack.Screen name="(app)" />
        </Stack.Protected>
      </Stack>
    </>
  );
}

export default function RootLayout() {
  return (
    <Provider store={store}>
      <SafeAreaProvider>
        <AppNavigator />
      </SafeAreaProvider>
    </Provider>
  );
}

const styles = StyleSheet.create({
  loading: { flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.background }
});

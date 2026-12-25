import AsyncStorage from '@react-native-async-storage/async-storage';
import type { ActiveSession, WorkerSettings } from '@/types';

const SETTINGS_KEY = '@workshop/settings';
const ACTIVE_SESSION_KEY = '@workshop/active-session';

export const defaultSettings: WorkerSettings = {
  shift: 'Pagi',
  defaultProductCode: '',
  defaultProductName: ''
};

export async function readSettings(): Promise<WorkerSettings> {
  const raw = await AsyncStorage.getItem(SETTINGS_KEY);
  if (!raw) return defaultSettings;
  return { ...defaultSettings, ...JSON.parse(raw) } as WorkerSettings;
}

export async function writeSettings(value: WorkerSettings) {
  await AsyncStorage.setItem(SETTINGS_KEY, JSON.stringify(value));
}

export async function readActiveSession(): Promise<ActiveSession | null> {
  const raw = await AsyncStorage.getItem(ACTIVE_SESSION_KEY);
  return raw ? JSON.parse(raw) as ActiveSession : null;
}

export async function writeActiveSession(value: ActiveSession) {
  await AsyncStorage.setItem(ACTIVE_SESSION_KEY, JSON.stringify(value));
}

export async function removeActiveSession() {
  await AsyncStorage.removeItem(ACTIVE_SESSION_KEY);
}

import AsyncStorage from '@react-native-async-storage/async-storage';

const KEY = 'quietly:journalLockEnabled:v1';
const DEFAULT_ENABLED = true;

export async function isLockEnabled(): Promise<boolean> {
  try {
    const v = await AsyncStorage.getItem(KEY);
    if (v === null) return DEFAULT_ENABLED;
    return v === '1';
  } catch { return DEFAULT_ENABLED; }
}

export async function setLockEnabled(enabled: boolean) {
  try { await AsyncStorage.setItem(KEY, enabled ? '1' : '0'); } catch {}
}

export async function authenticate(): Promise<boolean> {
  let LA: any;
  try {
    LA = require('expo-local-authentication');
  } catch {
    return true; // module not available; skip lock
  }
  try {
    const compatible = await LA.hasHardwareAsync();
    const enrolled = await LA.isEnrolledAsync();
    if (!compatible || !enrolled) return true;
    const res = await LA.authenticateAsync({ promptMessage: 'Unlock Journal', cancelLabel: 'Cancel' });
    return !!res.success;
  } catch {
    return false;
  }
}


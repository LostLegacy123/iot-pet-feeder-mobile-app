import AsyncStorage from '@react-native-async-storage/async-storage';

export async function getNotificationSetting(): Promise<boolean> {
  const value = await AsyncStorage.getItem('notificationsEnabled');
  return value === 'true'; // default to true if not set
}

export async function setNotificationSetting(enabled: boolean) {
  await AsyncStorage.setItem('notificationsEnabled', enabled ? 'true' : 'false');
}

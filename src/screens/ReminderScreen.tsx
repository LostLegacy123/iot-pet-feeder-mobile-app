import React, { useContext } from 'react';
import { View, Text, Button, StyleSheet, Alert } from 'react-native';
import { ThemeContext } from '../context/ThemeContext';
import notifee, {
  AndroidImportance,
  TriggerType,
  RepeatFrequency,
} from '@notifee/react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';

export default function ReminderScreen() {
  const { theme } = useContext(ThemeContext);

  // Create Android notification channel
  const createNotificationChannel = async () => {
    await notifee.createChannel({
      id: 'default',
      name: 'Default Channel',
      sound: 'default',
      importance: AndroidImportance.HIGH,
    });
  };

  // Calculate the timestamp for a future reminder
  const getNextReminderTimestamp = (hour: number, minute: number, isPM: boolean = false) => {
    const now = new Date();
    let reminderTime = new Date(now);

    reminderTime.setHours(isPM ? hour + 12 : hour, minute, 0, 0);

    if (now.getTime() > reminderTime.getTime()) {
      reminderTime.setDate(reminderTime.getDate() + 1); // Schedule for the next day
    }

    return reminderTime.getTime();
  };

  // Update badge count and persist in AsyncStorage
  const updateBadgeCount = async () => {
    try {
      const scheduled = await notifee.getTriggerNotifications();
      const reminders = scheduled.filter(
        (n) => n.notification?.title?.toLowerCase().includes('reminder')
      );
      const count = reminders.length;
      await AsyncStorage.setItem('badgeCount', count.toString());
    } catch (e) {
      console.error('Failed to update badge count:', e);
    }
  };

  // Set up a reminder at a given time and update badge
  const setupReminder = async (hour: number, minute: number, isPM: boolean = false) => {
    try {
      await createNotificationChannel();

      const reminderTimestamp = getNextReminderTimestamp(hour, minute, isPM);

      await notifee.createTriggerNotification(
        {
          title: 'Reminder',
          body: `It's time for your reminder!`,
          android: {
            channelId: 'default',
            smallIcon: 'ic_launcher',
          },
        },
        {
          type: TriggerType.TIMESTAMP,
          timestamp: reminderTimestamp,
          repeatFrequency: RepeatFrequency.DAILY,
        }
      );

      await notifee.incrementBadgeCount(); // Optional: OS-level badge
      await updateBadgeCount(); // ✅ Persist updated badge count

      const formattedTime = `${hour}:${String(minute).padStart(2, '0')} ${isPM ? 'PM' : 'AM'}`;
      Alert.alert('Reminder', `Reminder set for ${formattedTime} daily!`);
    } catch (error) {
      console.error('Error setting reminder:', error);
      Alert.alert('Error', 'Failed to set reminder.');
    }
  };

  return (
    <View style={[styles.container, { backgroundColor: theme.colors.background }]}>
      <Text style={[styles.title, { color: theme.colors.text }]}>Reminder Setup</Text>

      <View style={styles.buttonContainer}>
        <Button
          title="Set Reminder for 8 AM"
          onPress={() => setupReminder(8, 0)}
          color={theme.colors.button}
        />
      </View>

      <View style={styles.buttonContainer}>
        <Button
          title="Set Reminder for 12 PM"
          onPress={() => setupReminder(12, 0, true)}
          color={theme.colors.button}
        />
      </View>

      <View style={styles.buttonContainer}>
        <Button
          title="Set Reminder for 6 AM"
          onPress={() => setupReminder(6, 0)}
          color={theme.colors.button}
        />
      </View>

      <View style={styles.buttonContainer}>
        <Button
          title="Set Reminder for 6 PM"
          onPress={() => setupReminder(6, 0, true)}
          color={theme.colors.button}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 30,
  },
  buttonContainer: {
    marginTop: 20,
    width: '80%',
    borderRadius: 10,
    overflow: 'hidden',
  },
});

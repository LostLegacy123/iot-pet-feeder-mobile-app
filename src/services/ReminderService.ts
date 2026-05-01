// src/services/ReminderService.ts
import notifee, { TimestampTrigger, TriggerType, RepeatFrequency } from '@notifee/react-native';
import { getNotificationSetting } from '../utils/StorageUtils'; // <--- we'll create this simple utility

export default {
  scheduleReminder: async () => {
    // Check first if notifications are enabled
    const notificationsEnabled = await getNotificationSetting();
    if (!notificationsEnabled) {
      console.log('Notifications are disabled. No reminder scheduled.');
      return;
    }

    // Create a notification channel (required for Android 8.0+)
    const channelId = await notifee.createChannel({
      id: 'default',
      name: 'Default Channel',
    });

    const trigger: TimestampTrigger = {
      type: TriggerType.TIMESTAMP,
      timestamp: getNextTriggerTime(8, 0),
      repeatFrequency: RepeatFrequency.DAILY,
      alarmManager: true,
    };

    await notifee.createTriggerNotification(
      {
        title: 'PawFeeder Reminder!',
        body: 'Time to feed your pet!',
        android: {
          channelId,
          smallIcon: 'ic_launcher',
        },
      },
      trigger
    );
  },

  cancelAllReminders: async () => {
    // This cancels ALL scheduled notifications
    await notifee.cancelAllNotifications();
    console.log('All scheduled reminders cancelled.');
  },
};

// Helper function
function getNextTriggerTime(hour: number, minute: number): number {
  const now = new Date();
  const triggerDate = new Date(
    now.getFullYear(),
    now.getMonth(),
    now.getDate(),
    hour,
    minute,
    0
  );

  if (triggerDate.getTime() <= now.getTime()) {
    triggerDate.setDate(triggerDate.getDate() + 1);
  }

  return triggerDate.getTime();
}

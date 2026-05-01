import { createContext, useContext, useState, useEffect } from 'react';
import { getNotificationSetting, setNotificationSetting } from '../utils/StorageUtils';
import ReminderService from '../services/ReminderService';

interface Notification {
  id: string;
  title: string;
  message: string;
  timestamp: number;
}

interface NotificationContextType {
  notificationsEnabled: boolean;
  toggleNotifications: () => void;
  notifications: Notification[];
  addNotification: (notification: Notification) => void;
  clearNotifications: () => void;
}

export const NotificationContext = createContext<NotificationContextType>({
  notificationsEnabled: true,
  toggleNotifications: () => {},
  notifications: [],
  addNotification: () => {},
  clearNotifications: () => {},
});

export const NotificationProvider = ({ children }: { children: React.ReactNode }) => {
  const [notificationsEnabled, setNotificationsEnabled] = useState(true);
  const [notifications, setNotifications] = useState<Notification[]>([]);

  useEffect(() => {
    async function loadSettings() {
      const saved = await getNotificationSetting();
      setNotificationsEnabled(saved);
    }
    loadSettings();
  }, []);

  const toggleNotifications = async () => {
    const newValue = !notificationsEnabled;
    setNotificationsEnabled(newValue);
    await setNotificationSetting(newValue);

    if (!newValue) {
      await ReminderService.cancelAllReminders(); // cancel reminders if turned OFF
    } else {
      await ReminderService.scheduleReminder(); // reschedule when turned ON
    }
  };

  const addNotification = (notification: Notification) => {
    setNotifications((prevNotifications) => [...prevNotifications, notification]);
  };

  const clearNotifications = () => {
    setNotifications([]);
  };

  return (
    <NotificationContext.Provider
      value={{
        notificationsEnabled,
        toggleNotifications,
        notifications,
        addNotification,
        clearNotifications,
      }}
    >
      {children}
    </NotificationContext.Provider>
  );
};

export const useNotification = () => useContext(NotificationContext);

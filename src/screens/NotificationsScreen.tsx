import React, { useEffect, useState, useContext } from 'react';
import { View, Text, FlatList, StyleSheet, RefreshControl, Button, Alert } from 'react-native'; // Import Alert from react-native
import notifee, { TriggerNotification } from '@notifee/react-native';
import { ThemeContext } from '../context/ThemeContext'; // Access theme

export default function NotificationsScreen() {
  const { theme } = useContext(ThemeContext);
  const [notifications, setNotifications] = useState<TriggerNotification[]>([]);
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    fetchScheduledNotifications();
  }, []);

  const fetchScheduledNotifications = async () => {
    try {
      const scheduled = await notifee.getTriggerNotifications();
      console.log('Scheduled Trigger Notifications:', JSON.stringify(scheduled, null, 2));
      setNotifications(scheduled);
    } catch (error) {
      console.error('Failed to fetch notifications:', error);
    }
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await fetchScheduledNotifications();
    setRefreshing(false);
  };

  const deleteAllNotifications = async () => {
    try {
      await notifee.cancelAllNotifications(); // Cancel all notifications
      setNotifications([]); // Clear the notifications from state
      Alert.alert('Success', 'All notifications have been deleted.'); // Use Alert.alert() for notifications
    } catch (error) {
      console.error('Failed to delete notifications:', error);
      Alert.alert('Error', 'Failed to delete notifications.'); // Use Alert.alert() for error
    }
  };

  return (
    <View style={[styles.container, { backgroundColor: theme.colors.background }]}>
      <Text style={[styles.title, { color: theme.colors.text }]}>Scheduled Notifications</Text>

      <FlatList
        data={notifications}
        keyExtractor={(item) => item.notification.id!}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
        renderItem={({ item }) => {
          const date = new Date((item.trigger as any).timestamp);
          return (
            <View style={styles.notificationItem}>
              <Text style={[styles.notificationTitle, { color: theme.colors.text }]}>
                {item.notification.title}
              </Text>
              <Text style={{ color: theme.colors.text }}>
                Scheduled for: {date.toLocaleString()}
              </Text>
            </View>
          );
        }}
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Text style={{ color: theme.colors.text }}>No scheduled notifications.</Text>
          </View>
        }
      />

      {/* Button to delete all notifications */}
      <View style={styles.deleteButtonContainer}>
        <Button title="Delete All Notifications" onPress={deleteAllNotifications} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 20 },
  title: { fontSize: 26, fontWeight: 'bold', marginBottom: 15, alignSelf: 'center' },
  notificationItem: {
    padding: 15,
    marginBottom: 10,
    backgroundColor: '#6C63FF20',
    borderRadius: 10,
  },
  notificationTitle: { fontSize: 18, fontWeight: '600', marginBottom: 5 },
  emptyContainer: { flex: 1, justifyContent: 'center', alignItems: 'center', marginTop: 50 },
  deleteButtonContainer: {
    marginTop: 20,
    width: '100%',
    alignItems: 'center',
  },
});

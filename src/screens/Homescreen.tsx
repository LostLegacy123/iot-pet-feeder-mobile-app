import React, { useContext, useState, useEffect } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Alert } from 'react-native';
import IoTService from '../services/IoTService';
import { ThemeContext } from '../context/ThemeContext';
import notifee, { EventType } from '@notifee/react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';

export default function HomeScreen({ navigation }: any) {
  const { theme } = useContext(ThemeContext);
  const [showBadge, setShowBadge] = useState(false);

  useEffect(() => {
    const getStoredBadgeState = async () => {
      const badgeFlag = await AsyncStorage.getItem('badgeActive');
      if (badgeFlag === 'true') {
        setShowBadge(true);
      }
    };

    getStoredBadgeState();

    const notificationListener = notifee.onForegroundEvent((event) => {
      if (event.type === EventType.DELIVERED) {
        // optional future use
      }
    });

    const unsubscribeFocus = navigation.addListener('focus', () => {});
    const unsubscribeBlur = navigation.addListener('blur', () => {});

    return () => {
      notificationListener();
      unsubscribeFocus();
      unsubscribeBlur();
    };
  }, [navigation]);

  const activateBadge = async () => {
    await AsyncStorage.setItem('badgeActive', 'true');
    setShowBadge(true);
  };

  const clearBadge = async () => {
    await AsyncStorage.removeItem('badgeActive');
    setShowBadge(false);
  };

  const handleBellPress = async () => {
    await clearBadge();
    navigation.navigate('Notifications');
  };

  const handleReminderPress = async () => {
    await activateBadge();
    navigation.navigate('Reminder');
  };

  const handleDispense = async () => {
    await IoTService.dispenseFood();
    await notifee.displayNotification({
      title: 'Food Dispensed',
      body: 'Your pet has been fed.',
      android: {
        channelId: 'default',
        smallIcon: 'ic_launcher',
      },
    });
    Alert.alert('Success', 'Food dispensed!');
  };

  const handleAutoFeed = async () => {
    await IoTService.autoFeed();
    await notifee.displayNotification({
      title: 'Auto Feed Triggered',
      body: 'Automatic feeding activated.',
      android: {
        channelId: 'default',
        smallIcon: 'ic_launcher',
      },
    });
    Alert.alert('Success', 'Auto feed triggered!');
  };

  return (
    <View style={[styles.container, { backgroundColor: theme.colors.background }]}>
      <Text style={[styles.title, { color: theme.colors.text }]}>PawFeeder Control</Text>

      <TouchableOpacity style={[styles.button, { backgroundColor: '#6C63FF' }]} onPress={() => navigation.navigate('Camera')}>
        <Text style={[styles.buttonText, { color: theme.colors.text }]}>View Camera Stream</Text>
      </TouchableOpacity>

      <TouchableOpacity style={[styles.button, { backgroundColor: '#6C63FF' }]} onPress={handleDispense}>
        <Text style={[styles.buttonText, { color: theme.colors.text }]}>Dispense Food</Text>
      </TouchableOpacity>

      <TouchableOpacity style={styles.bellButton} onPress={handleBellPress}>
        <Text style={[styles.bellEmoji, { color: theme.colors.text }]}>🔔</Text>
        {showBadge && (
          <View style={styles.badge}>
            <Text style={styles.badgeText}>!</Text>
          </View>
        )}
      </TouchableOpacity>

      <TouchableOpacity style={[styles.button, { backgroundColor: '#6C63FF' }]} onPress={() => navigation.navigate('RecentFeeds')}>
        <Text style={[styles.buttonText, { color: theme.colors.text }]}>Recent Feeds</Text>
      </TouchableOpacity>

      <TouchableOpacity style={[styles.button, { backgroundColor: '#6C63FF' }]} onPress={handleReminderPress}>
        <Text style={[styles.buttonText, { color: theme.colors.text }]}>Reminder</Text>
      </TouchableOpacity>

      <TouchableOpacity style={[styles.button, { backgroundColor: '#6C63FF' }]} onPress={handleAutoFeed}>
        <Text style={[styles.buttonText, { color: theme.colors.text }]}>Auto Feed</Text>
      </TouchableOpacity>

      <TouchableOpacity style={[styles.button, { backgroundColor: '#6C63FF' }]} onPress={() => navigation.navigate('Settings')}>
        <Text style={[styles.buttonText, { color: theme.colors.text }]}>Settings</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, alignItems: 'center', padding: 20 },
  title: { fontSize: 28, fontWeight: 'bold', marginVertical: 20 },
  button: {
    padding: 15,
    marginVertical: 8,
    borderRadius: 10,
    width: '80%',
    alignItems: 'center',
  },
  buttonText: { fontSize: 18 },
  bellButton: {
    position: 'absolute',
    top: 10,
    right: 10,
    padding: 10,
    zIndex: 999,
  },
  badge: {
    position: 'absolute',
    top: -5,
    right: -5,
    backgroundColor: 'red',
    borderRadius: 10,
    width: 20,
    height: 20,
    justifyContent: 'center',
    alignItems: 'center',
  },
  badgeText: {
    fontSize: 14,
    color: 'white',
    fontWeight: 'bold',
  },
  bellEmoji: {
    fontSize: 20,
  },
});

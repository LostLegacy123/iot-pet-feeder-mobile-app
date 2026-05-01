// App.tsx
import 'react-native-gesture-handler';
import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createStackNavigator } from '@react-navigation/stack';
import HomeScreen from './src/screens/Homescreen';
import SettingsScreen from './src/screens/SettingsScreen';
import RecentFeedsScreen from './src/screens/RecentFeedsScreen';
import ReminderScreen from './src/screens/ReminderScreen';
import { ThemeProvider, useThemeContext } from './src/context/ThemeContext';
import NotificationsScreen from './src/screens/NotificationsScreen';
import CameraScreen from './src/screens/CameraScreen';
import { NotificationProvider } from './src/context/NotificationContext';

// ✅ Buffer polyfill
import { Buffer } from 'buffer';
if (typeof global.Buffer === 'undefined') {
  global.Buffer = Buffer;
}
import notifee from '@notifee/react-native';

async function setupChannel() {
  await notifee.createChannel({
    id: 'default',
    name: 'Default Channel',
    importance: 4,
  });
}

setupChannel();

const Stack = createStackNavigator();

function Navigation() {
  const { theme } = useThemeContext(); // use theme from context

  return (
    <NavigationContainer theme={theme}>
      <Stack.Navigator initialRouteName="Home">
        <Stack.Screen name="Home" component={HomeScreen} />
        <Stack.Screen name="Settings" component={SettingsScreen} />
        <Stack.Screen name="RecentFeeds" component={RecentFeedsScreen} />
        <Stack.Screen name="Reminder" component={ReminderScreen} />
        <Stack.Screen name="Notifications" component={NotificationsScreen} />
        <Stack.Screen name="Camera" component={CameraScreen} />
      </Stack.Navigator>
    </NavigationContainer>
  );
}

export default function App() {
  return (
    <ThemeProvider>
      <Navigation />
    </ThemeProvider>
  );
}

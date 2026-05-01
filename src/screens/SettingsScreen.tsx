import React, { useState, useContext } from 'react';
import { View, Text, StyleSheet, Switch, ScrollView } from 'react-native';
import { ThemeContext } from '../context/ThemeContext';
import { useNotification } from '../context/NotificationContext'; // import your notification context

export default function SettingsScreen() {
  const { darkMode, toggleDarkMode, theme } = useContext(ThemeContext);
  const { notificationsEnabled, toggleNotifications } = useNotification(); // use global notification context

  return (
    <ScrollView contentContainerStyle={[styles.container, { backgroundColor: theme.colors.background }]}>
      <Text style={[styles.title, { color: theme.colors.text }]}>Settings</Text>

      {/* Dark Mode Toggle */}
      <View style={styles.option}>
        <Text style={[styles.optionText, { color: theme.colors.text }]}>Dark Mode</Text>
        <Switch value={darkMode} onValueChange={toggleDarkMode} />
      </View>

      {/* Notifications Toggle */}
      <View style={styles.option}>
        <Text style={[styles.optionText, { color: theme.colors.text }]}>Notifications</Text>
        <Switch value={notificationsEnabled} onValueChange={toggleNotifications} />
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flexGrow: 1,
    padding: 20,
    alignItems: 'flex-start',
    justifyContent: 'flex-start',
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    marginBottom: 30,
    alignSelf: 'center',
  },
  option: {
    width: '100%',
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 15,
    borderBottomColor: '#ccc',
    borderBottomWidth: 1,
  },
  optionText: {
    fontSize: 18,
  },
});

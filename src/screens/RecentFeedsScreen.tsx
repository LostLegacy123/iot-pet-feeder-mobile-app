import React, { useEffect, useState, useContext, useCallback } from 'react';
import { View, Text, FlatList, StyleSheet, Button, Alert } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { ThemeContext } from '../context/ThemeContext'; // Import ThemeContext
import IoTService from '../services/IoTService';

export default function RecentFeedsScreen() {
  const { theme } = useContext(ThemeContext); // Access theme from context
  const [feeds, setFeeds] = useState<{ timestamp: string; action: string }[]>([]);

  // Fetch recent feeds when screen is focused
  useFocusEffect(
    useCallback(() => {
      const fetchFeeds = async () => {
        const data = await IoTService.getRecentFeeds();
        setFeeds(data);
      };
      fetchFeeds();
    }, [])
  );

  // Function to handle the deletion of all recent feeds
  const clearAllFeeds = async () => {
    try {
      await IoTService.clearRecentFeeds();  // Clear the data in AsyncStorage
      setFeeds([]);  // Clear the feed list in state
      Alert.alert("Success", "All recent feeds have been deleted.");
    } catch (error) {
      console.error("Error clearing feeds:", error);
      Alert.alert("Error", "There was an issue clearing the recent feeds.");
    }
  };

  return (
    <View style={[styles.container, { backgroundColor: theme.colors.background }]}>
      <Text style={[styles.title, { color: theme.colors.text }]}>Recent Feed Actions</Text>
      <FlatList
        data={feeds}
        keyExtractor={(item, index) => index.toString()}
        renderItem={({ item }) => (
          <View style={[styles.feedItem, { backgroundColor: theme.colors.card, borderColor: theme.colors.border }]}>
            <Text style={[styles.feedText, { color: theme.colors.text }]}>
              {item.action} at {new Date(item.timestamp).toLocaleString()}
            </Text>
          </View>
        )}
        ListEmptyComponent={<Text style={[styles.emptyText, { color: theme.colors.text }]}>No Feeds Yet</Text>}
      />
      <Button title="Clear All Feeds" onPress={clearAllFeeds} color={theme.colors.primary} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 20,
  },
  title: {
    fontSize: 26,
    fontWeight: 'bold',
    marginBottom: 15,
  },
  feedItem: {
    padding: 15,
    borderBottomWidth: 1,
    marginBottom: 10,
    borderRadius: 8,
  },
  feedText: {
    fontSize: 18,
  },
  emptyText: {
    fontSize: 18,
    textAlign: 'center',
    marginTop: 20,
  },
});

import React, { useEffect, useState } from 'react';
import { View, StyleSheet } from 'react-native';
import { WebView } from 'react-native-webview';
import IoTService from '../services/IoTService'; // Import IoTService

export default function CameraScreen() {
  const [camStreamUrl, setCamStreamUrl] = useState<string | null>(null);

  useEffect(() => {
    const fetchCamStreamUrl = async () => {
      try {
        const url = await IoTService.getCamStreamUrl(); // Fetch the camera stream URL from IoTService
        setCamStreamUrl(url);
      } catch (error) {
        console.error('Error fetching cam stream URL:', error);
      }
    };

    fetchCamStreamUrl();
  }, []);

  if (!camStreamUrl) {
    return (
      <View style={styles.container}>
        {/* You can add a loading spinner here */}
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <WebView
        originWhitelist={['*']}
        javaScriptEnabled={true}
        allowFileAccess={true}
        mixedContentMode="always"
        source={{
          uri: `${camStreamUrl}?cacheBust=${Date.now()}`, // Cache busting added here
        }}
        style={styles.webview}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: 'black' },
  webview: { flex: 1 }
});

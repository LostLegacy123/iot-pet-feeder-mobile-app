import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';
import dgram from 'react-native-udp';

const DISCOVERY_PORT = 4210;
const DISCOVERY_MESSAGE = 'who_is_cam';
const HARDCODED_FEEDER_IP = '192.168.222.213'; // ✅ Your correct fallback

// CAM-specific constants
const CAM_DISCOVERY_MESSAGE = 'who_is_feeder';
const HARDCODED_CAM_IP = '192.168.222.40';

let BASE_URL = `http://${HARDCODED_FEEDER_IP}`;

// Optional: force reset cached IP for debugging (remove in production)
// await AsyncStorage.removeItem('feeder_ip');

const discoverFeeder = (): Promise<string> => {
  return new Promise((resolve, reject) => {
    let socket: any;

    try {
      socket = dgram.createSocket({ type: 'udp4' });
    } catch (err) {
      console.error('Failed to create UDP socket:', err);
      return reject('Socket creation failed');
    }

    let resolvedOrRejected = false;

    const closeSocket = () => {
      if (socket) {
        try {
          socket.close();
        } catch (e) {
          console.warn('Socket already closed or error closing:', e);
        }
      }
    };

    const timeout = setTimeout(() => {
      if (!resolvedOrRejected) {
        resolvedOrRejected = true;
        closeSocket();
        reject('Feeder discovery timeout');
      }
    }, 3000);

    socket.once('error', (err: any) => {
      if (!resolvedOrRejected) {
        resolvedOrRejected = true;
        clearTimeout(timeout);
        console.error('UDP socket error:', err);
        closeSocket();
        reject('UDP socket error');
      }
    });

    socket.once('message', (msg: any, rinfo: any) => {
      if (!resolvedOrRejected) {
        resolvedOrRejected = true;
        clearTimeout(timeout);
        const ip = rinfo.address;
        BASE_URL = `http://${ip}`;
        AsyncStorage.setItem('feeder_ip', BASE_URL);
        console.log('[DISCOVERY] Feeder discovered at:', BASE_URL);
        closeSocket();
        resolve(BASE_URL);
      }
    });

    socket.bind(0, () => {
      try {
        socket.setBroadcast(true);
        const message = Buffer.from(DISCOVERY_MESSAGE);
        socket.send(
          message,
          0,
          message.length,
          DISCOVERY_PORT,
          '255.255.255.255',
          (err: any) => {
            if (err && !resolvedOrRejected) {
              resolvedOrRejected = true;
              clearTimeout(timeout);
              console.error('Failed to send UDP broadcast:', err);
              closeSocket();
              reject('Failed to send UDP broadcast');
            }
          }
        );
      } catch (err) {
        if (!resolvedOrRejected) {
          resolvedOrRejected = true;
          clearTimeout(timeout);
          console.error('Broadcast error:', err);
          closeSocket();
          reject('Broadcast error');
        }
      }
    });
  });
};

const discoverCam = (): Promise<string> => {
  return new Promise((resolve, reject) => {
    let socket: any;

    try {
      socket = dgram.createSocket({ type: 'udp4' });
      console.log('Socket created');
    } catch (err) {
      console.error('Failed to create UDP socket for CAM:', err);
      return reject('Socket creation failed');
    }

    let resolvedOrRejected = false;

    const closeSocket = () => {
      if (socket) {
        try {
          console.log('Closing socket...');
          socket.close();
        } catch (e) {
          console.warn('CAM socket already closed or error closing:', e);
        }
      }
    };

    // Increase timeout to 5 seconds or more if needed
    const timeout = setTimeout(() => {
      if (!resolvedOrRejected) {
        resolvedOrRejected = true;
        console.log('CAM discovery timeout');
        clearTimeout(timeout);
        closeSocket();
        reject('CAM discovery timeout');
      }
    }, 5000); // Increased timeout

    socket.once('error', (err: any) => {
      if (!resolvedOrRejected) {
        resolvedOrRejected = true;
        clearTimeout(timeout);
        console.error('UDP socket error for CAM:', err);
        closeSocket();
        reject('UDP socket error');
      }
    });

    socket.once('message', async (msg: any, rinfo: any) => {
      if (!resolvedOrRejected) {
        resolvedOrRejected = true;
        clearTimeout(timeout);
        const ip = rinfo.address;
        const camUrl = `http://${ip}`;
        await AsyncStorage.setItem('cam_ip', camUrl);
        console.log('[DISCOVERY] CAM discovered at:', camUrl);
        closeSocket();
        resolve(camUrl);
      }
    });

    socket.bind(0, () => {
      try {
        console.log('Binding socket to port...');
        socket.setBroadcast(true);  // Make sure broadcasting is allowed
        const message = Buffer.from(CAM_DISCOVERY_MESSAGE);
        socket.send(
          message,
          0,
          message.length,
          DISCOVERY_PORT,
          '255.255.255.255',
          (err: any) => {
            if (err && !resolvedOrRejected) {
              resolvedOrRejected = true;
              clearTimeout(timeout);
              console.error('Failed to send UDP broadcast for CAM:', err);
              closeSocket();
              reject('Broadcast error');
            } else {
              console.log('Broadcast sent');
            }
          }
        );
      } catch (err) {
        if (!resolvedOrRejected) {
          resolvedOrRejected = true;
          clearTimeout(timeout);
          console.error('Broadcast error for CAM:', err);
          closeSocket();
          reject('Broadcast error');
        }
      }
    });
  });
};


const isIpReachable = async (ip: string): Promise<boolean> => {
  try {
    const response = await axios.get(`${ip}/health-check`, { timeout: 2000 });
    return response.status === 200;
  } catch (err) {
    console.error('IP not reachable:', err);
    return false;
  }
};

const getBaseUrl = async (): Promise<string> => {
  try {
    // Clear the cache to force a fresh lookup
    await AsyncStorage.removeItem('feeder_ip');
    console.log('[INFO] Cache cleared before fetching new base URL.');

    const cached = await AsyncStorage.getItem('feeder_ip');

    if (cached && cached.startsWith('http://')) {
      console.log('[INFO] Using cached IP:', cached);
      if (await isIpReachable(cached)) {
        return cached;
      }
      console.warn('[WARN] Cached IP not reachable:', cached);
      await AsyncStorage.removeItem('feeder_ip');
    }

    const discovered = await discoverFeeder();
    return discovered;
  } catch (e) {
    console.error('[ERROR] getBaseUrl failed, falling back:', e);
    const fallback = `http://${HARDCODED_FEEDER_IP}`;
    console.warn('[FALLBACK] Using fallback IP:', fallback);
    await AsyncStorage.setItem('feeder_ip', fallback);
    return fallback;
  }
};


// New: Get CAM stream URL
const getCamUrl = async (): Promise<string> => {
  try {
    await AsyncStorage.removeItem('cam_ip');
    console.log('[INFO] Cache cleared before fetching CAM base URL.');

    const cached = await AsyncStorage.getItem('cam_ip');
    if (cached && cached.startsWith('http://')) {
      console.log('[INFO] Using cached CAM IP:', cached);
      if (await isIpReachable(cached)) {
        return cached;
      }
      console.warn('[WARN] Cached CAM IP not reachable:', cached);
      await AsyncStorage.removeItem('cam_ip');
    }

    const discovered = await discoverCam();
    return discovered;
  } catch (e) {
    console.error('[ERROR] getCamUrl failed, falling back:', e);
    const fallback = `http://${HARDCODED_CAM_IP}`;
    console.warn('[FALLBACK] Using fallback CAM IP:', fallback);
    await AsyncStorage.setItem('cam_ip', fallback);
    return fallback;
  }
};

const logFeedTimestamp = async (action: string) => {
  try {
    const timestamp = new Date().toISOString();
    const existing = await AsyncStorage.getItem('recentFeeds');
    const feeds = existing ? JSON.parse(existing) : [];

    feeds.unshift({ timestamp, action });
    await AsyncStorage.setItem('recentFeeds', JSON.stringify(feeds.slice(0, 10)));
    console.log(`[LOG] ${action} at ${timestamp}`);
  } catch (err) {
    console.error('Feed log error:', err);
  }
};

const IoTService = {
  dispenseFood: async () => {
    try {
      await AsyncStorage.removeItem('feeder_ip');
      console.log('[INFO] Cache cleared before dispensing food.');

      const url = await getBaseUrl();
      if (!url.startsWith('http://')) throw new Error('Invalid feeder URL');
      console.log('[ACTION] Sending dispense to:', `${url}/dispense`);
      const response = await axios.get(`${url}/dispense`, { timeout: 5000 });
      console.log('[SUCCESS] Dispense response:', response.data);
      await logFeedTimestamp('Food Dispensed');
    } catch (err) {
      console.error('[ERROR] Dispense failed:', err);
    }
  },

  autoFeed: async () => {
    try {
      await AsyncStorage.removeItem('feeder_ip');
      console.log('[INFO] Cache cleared before auto-feeding.');

      const url = await getBaseUrl();
      await axios.get(`${url}/auto_feed`, { timeout: 5000 });
      await logFeedTimestamp('Auto Feed Scheduled');
    } catch (err) {
      console.error('Auto-feed error:', err);
    }
  },

  clearRecentFeeds: async () => {
    try {
      await AsyncStorage.removeItem('recentFeeds');
      console.log('Cleared recent feeds');
    } catch (err) {
      console.error('Clear feed error:', err);
    }
  },

  getRecentFeeds: async () => {
    const raw = await AsyncStorage.getItem('recentFeeds');
    return raw ? JSON.parse(raw) : [];
  },

  resetFeederIp: async () => {
    await AsyncStorage.removeItem('feeder_ip');
    console.log('Reset saved feeder IP');
  },

  logDummyFeed: async () => {
    await logFeedTimestamp('Dummy Feed Logged');
  },

  // ✅ Added for ESP32-CAM
  getCamStreamUrl: async () => {
    const base = await getCamUrl();
    return `${base}/stream`;
  },
};

export default IoTService;

// feeder-backend.js
const dgram = require('dgram');
const express = require('express');
const cors = require('cors');

const DISCOVERY_PORT = 4210;
const DISCOVERY_MESSAGE = 'who_is_cam';
const HARDCODED_CAM_IP = '192.168.222.40';
const DISCOVERY_TIMEOUT = 3000;

const app = express();
const PORT = 3001;

app.use(cors());

function discoverCamIP() {
  return new Promise((resolve, reject) => {
    const socket = dgram.createSocket('udp4');
    let resolved = false;

    const timer = setTimeout(() => {
      if (!resolved) {
        resolved = true;
        socket.close();
        resolve(HARDCODED_CAM_IP);
      }
    }, DISCOVERY_TIMEOUT);

    socket.on('message', (msg, rinfo) => {
      if (!resolved) {
        resolved = true;
        clearTimeout(timer);
        socket.close();
        console.log('[DISCOVERY] Found CAM at:', rinfo.address);
        resolve(rinfo.address);
      }
    });

    socket.bind(() => {
      socket.setBroadcast(true);
      const message = Buffer.from(DISCOVERY_MESSAGE);
      socket.send(message, 0, message.length, DISCOVERY_PORT, '255.255.255.255', (err) => {
        if (err && !resolved) {
          resolved = true;
          clearTimeout(timer);
          socket.close();
          reject('Broadcast failed');
        }
      });
    });
  });
}

app.get('/cam-stream', async (req, res) => {
    try {
      const ip = await discoverCamIP();
      const streamUrl = `http://${ip}/stream?cacheBust=${Date.now()}`; // Added cache-busting timestamp
      console.log('[INFO] Redirecting to stream URL:', streamUrl);
      res.redirect(streamUrl); // redirect to actual stream with a fresh URL
    } catch (err) {
      console.error('[ERROR] CAM stream discovery failed:', err);
      res.status(500).send('CAM discovery failed');
    }
  });
  

app.listen(PORT, () => {
  console.log(`[SERVER] Backend running on http://localhost:${PORT}`);
});

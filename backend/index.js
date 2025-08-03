import express from 'express';
import http from 'http';
import { WebSocketServer } from 'ws';
import dotenv from 'dotenv';
import {geminiHandler }from './src/geminiHandler.js';

dotenv.config();

const app = express();
const server = http.createServer(app);
const wss = new WebSocketServer({ server });



wss.on('connection', async (ws) => {
  console.log('🔗 WebSocket client connected');

  const responseQueue = [];

  let session;
    session = await geminiHandler(ws);

  ws.on('message', (data) => {
    if (Buffer.isBuffer(data)) {
      // Audio data from frontend (16-bit PCM, 16kHz mono)
      session.sendRealtimeInput({
        audio: {
          data: data.toString('base64'),
          mimeType: "audio/pcm;rate=16000"
        }
      });
    }
  });

  ws.on('close', () => {
    console.log('❌ WebSocket client disconnected');
    session?.close();
  });
});

server.listen(3000, () => {
  console.log('🚀 Server running at http://localhost:3000');
});

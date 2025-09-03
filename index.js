require('dotenv').config();
const WebSocket = require('ws');
const { v4: uuidv4 } = require('uuid');

const PORT = process.env.WS_PORT || 8080;
const wss = new WebSocket.Server({ port: PORT });

// Simpan client dengan ID di Map
const clients = new Map();

wss.on('connection', (ws) => {
  const id = uuidv4();
  ws.id = id;

  // Simpan koneksi ke Map
  clients.set(id, ws);
  console.log(`connected ID: ${id}`);

  ws.send(JSON.stringify({ type: 0, message: 'Welcome to WebSocket server!', id }));

  ws.on('message', (message) => {
    console.log(`Received dari client ${ws.id}:`, message);

    // Broadcast ke semua client kecuali sender
    clients.forEach((client, clientId) => {
      if (clientId !== ws.id && client.readyState === WebSocket.OPEN) {
        client.send(JSON.stringify({ type: 'broadcast', from: ws.id, message }));
      }
    });
  });

  ws.on('close', () => {
    clients.delete(ws.id);
    console.log(`disconnected ID ${ws.id}`);
  });
});

console.log(`WebSocket server running on ws://localhost:${PORT}`);

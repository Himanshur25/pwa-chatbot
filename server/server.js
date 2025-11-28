const express = require("express");
const { WebSocketServer } = require("ws");
const http = require("http");
const { v4: uuidv4 } = require("uuid");
const cors = require("cors");

const app = express();
app.use(cors());

const server = http.createServer(app);

// Initialize WebSocket Server
const wss = new WebSocketServer({ server });

// Store connected clients
// Map<userId, { ws, user }>
const clients = new Map();

// Store messages in memory (for MVP)
const messages = [];

wss.on("connection", (ws) => {
  const connectionId = uuidv4();
  console.log(`New connection: ${connectionId}`);

  ws.on("message", (data) => {
    try {
      const message = JSON.parse(data);
      handleMessage(ws, connectionId, message);
    } catch (error) {
      console.error("Failed to parse message:", error);
    }
  });

  ws.on("close", () => {
    handleDisconnect(connectionId);
  });

  ws.on("error", (error) => {
    console.error(`WebSocket error for ${connectionId}:`, error);
  });
});

function handleMessage(ws, connectionId, message) {
  const { type, payload } = message;

  switch (type) {
    case "LOGIN":
      handleLogin(ws, connectionId, payload);
      break;
    case "SEND_MESSAGE":
      handleSendMessage(connectionId, payload);
      break;
    case "TYPING":
      broadcast(
        {
          type: "USER_TYPING",
          payload: { userId: clients.get(connectionId)?.user.id },
        },
        connectionId
      ); // Don't send back to sender
      break;
    default:
      console.warn("Unknown message type:", type);
  }
}

function handleLogin(ws, connectionId, userPayload) {
  const { username } = userPayload;
  const userId = uuidv4();

  const user = {
    id: userId,
    username,
    isOnline: true,
    avatar: `https://api.dicebear.com/7.x/avataaars/svg?seed=${username}`,
  };

  clients.set(connectionId, { ws, user });

  // Send success login response
  send(ws, {
    type: "LOGIN_SUCCESS",
    payload: { user, history: messages.slice(-50) }, // Send last 50 messages
  });

  // Broadcast to others that user joined
  broadcast(
    {
      type: "USER_JOINED",
      payload: { user },
    },
    connectionId
  );

  // Send list of online users to the new user
  const onlineUsers = Array.from(clients.values()).map((c) => c.user);
  send(ws, {
    type: "ONLINE_USERS",
    payload: { users: onlineUsers },
  });
}

function handleSendMessage(connectionId, payload) {
  const client = clients.get(connectionId);
  if (!client) return;

  const { content } = payload;

  const newMessage = {
    id: uuidv4(),
    senderId: client.user.id,
    senderName: client.user.username,
    senderAvatar: client.user.avatar,
    content,
    timestamp: new Date().toISOString(),
    status: "sent",
  };

  messages.push(newMessage);
  if (messages.length > 100) messages.shift(); // Keep memory usage low

  // Broadcast to ALL, including sender (to confirm receipt)
  broadcast({
    type: "NEW_MESSAGE",
    payload: { message: newMessage },
  });
}

function handleDisconnect(connectionId) {
  const client = clients.get(connectionId);
  if (client) {
    clients.delete(connectionId);
    broadcast({
      type: "USER_LEFT",
      payload: { userId: client.user.id },
    });
    console.log(`User disconnected: ${client.user.username}`);
  }
}

function send(ws, message) {
  if (ws.readyState === ws.OPEN) {
    ws.send(JSON.stringify(message));
  }
}

function broadcast(message, excludeConnectionId = null) {
  const data = JSON.stringify(message);
  for (const [id, client] of clients) {
    if (id !== excludeConnectionId && client.ws.readyState === client.ws.OPEN) {
      client.ws.send(data);
    }
  }
}

const PORT = process.env.PORT || 3001;
server.listen(PORT, () => {
  console.log(`WebSocket server is running on port ${PORT}`);
});

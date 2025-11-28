import React, {
  createContext,
  useContext,
  useEffect,
  useRef,
  useState,
  useCallback,
} from "react";

const WebSocketContext = createContext(null);

export const useWebSocket = () => useContext(WebSocketContext);

export const WebSocketProvider = ({ children }) => {
  const [socket, setSocket] = useState(null);
  const [isConnected, setIsConnected] = useState(false);
  const [messages, setMessages] = useState([]);
  const [currentUser, setCurrentUser] = useState(null);
  const [onlineUsers, setOnlineUsers] = useState([]);
  const [typingUsers, setTypingUsers] = useState(new Set());

  const wsRef = useRef(null);
  const reconnectTimeoutRef = useRef(null);
  const connectRef = useRef(null);

  const handleMessage = useCallback((message) => {
    const { type, payload } = message;

    switch (type) {
      case "LOGIN_SUCCESS":
        setCurrentUser(payload.user);
        setMessages(payload.history || []);
        break;
      case "NEW_MESSAGE":
        setMessages((prev) => [...prev, payload.message]);
        break;
      case "ONLINE_USERS":
        setOnlineUsers(payload.users);
        break;
      case "USER_JOINED":
        setOnlineUsers((prev) => {
          if (prev.find((u) => u.id === payload.user.id)) return prev;
          return [...prev, payload.user];
        });
        break;
      case "USER_LEFT":
        setOnlineUsers((prev) => prev.filter((u) => u.id !== payload.userId));
        break;
      case "USER_TYPING":
        setTypingUsers((prev) => {
          const newSet = new Set(prev);
          newSet.add(payload.userId);
          setTimeout(() => {
            setTypingUsers((current) => {
              const updated = new Set(current);
              updated.delete(payload.userId);
              return updated;
            });
          }, 3000);
          return newSet;
        });
        break;
      default:
        console.warn("Unknown message type:", type);
    }
  }, []);

  const connect = useCallback(
    (username) => {
      if (wsRef.current?.readyState === WebSocket.OPEN) return;

      const ws = new WebSocket("ws://localhost:3001");
      wsRef.current = ws;

      ws.onopen = () => {
        console.log("Connected to WebSocket");
        setIsConnected(true);
        setSocket(ws);

        ws.send(
          JSON.stringify({
            type: "LOGIN",
            payload: { username },
          })
        );
      };

      ws.onclose = () => {
        console.log("Disconnected from WebSocket");
        setIsConnected(false);
        setSocket(null);
        wsRef.current = null;

        if (currentUser) {
          reconnectTimeoutRef.current = setTimeout(() => {
            if (connectRef.current) connectRef.current(username);
          }, 3000);
        }
      };

      ws.onerror = (error) => {
        console.error("WebSocket error:", error);
      };

      ws.onmessage = (event) => {
        try {
          const message = JSON.parse(event.data);
          handleMessage(message);
        } catch (error) {
          console.error("Failed to parse message:", error);
        }
      };
    },
    [currentUser, handleMessage]
  );

  // Update ref whenever connect changes
  useEffect(() => {
    connectRef.current = connect;
  }, [connect]);

  const sendMessage = (content) => {
    if (socket?.readyState === WebSocket.OPEN) {
      socket.send(
        JSON.stringify({
          type: "SEND_MESSAGE",
          payload: { content },
        })
      );
    }
  };

  const sendTyping = () => {
    if (socket?.readyState === WebSocket.OPEN) {
      socket.send(
        JSON.stringify({
          type: "TYPING",
          payload: {},
        })
      );
    }
  };

  useEffect(() => {
    return () => {
      if (wsRef.current) {
        wsRef.current.close();
      }
      if (reconnectTimeoutRef.current) {
        clearTimeout(reconnectTimeoutRef.current);
      }
    };
  }, []);

  const value = {
    isConnected,
    messages,
    currentUser,
    onlineUsers,
    typingUsers,
    connect,
    sendMessage,
    sendTyping,
  };

  return (
    <WebSocketContext.Provider value={value}>
      {children}
    </WebSocketContext.Provider>
  );
};

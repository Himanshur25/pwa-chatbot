import React from "react";
import { WebSocketProvider, useWebSocket } from "./contexts/WebSocketContext";
import LoginScreen from "./components/LoginScreen";
import ChatWindow from "./components/ChatWindow";
import "./App.css";

const AppContent = () => {
  const { currentUser } = useWebSocket();

  return (
    <div className="app-container">
      {!currentUser ? <LoginScreen /> : <ChatWindow />}
    </div>
  );
};

function App() {
  return (
    <WebSocketProvider>
      <AppContent />
    </WebSocketProvider>
  );
}

export default App;

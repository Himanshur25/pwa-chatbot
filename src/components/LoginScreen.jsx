import React, { useState } from "react";
import { useWebSocket } from "../contexts/WebSocketContext";

const LoginScreen = () => {
  const [username, setUsername] = useState("");
  const { connect } = useWebSocket();

  const handleSubmit = (e) => {
    e.preventDefault();
    if (username.trim()) {
      connect(username);
    }
  };

  return (
    <div className="login-screen">
      <form onSubmit={handleSubmit} className="login-form">
        <h2>Welcome to Chat</h2>
        <input
          type="text"
          placeholder="Enter your username"
          value={username}
          onChange={(e) => setUsername(e.target.value)}
          required
          autoFocus
        />
        <button type="submit">Join Chat</button>
      </form>
    </div>
  );
};

export default LoginScreen;

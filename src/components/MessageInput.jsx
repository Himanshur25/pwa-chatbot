import React, { useState } from "react";
import { useWebSocket } from "../contexts/WebSocketContext";

const MessageInput = () => {
  const [message, setMessage] = useState("");
  const { sendMessage, sendTyping } = useWebSocket();

  const handleSubmit = (e) => {
    e.preventDefault();
    if (message.trim()) {
      sendMessage(message);
      setMessage("");
    }
  };

  const handleChange = (e) => {
    setMessage(e.target.value);
    sendTyping();
  };

  return (
    <form className="message-input-form" onSubmit={handleSubmit}>
      <input
        type="text"
        placeholder="Type a message..."
        value={message}
        onChange={handleChange}
      />
      <button type="submit">Send</button>
    </form>
  );
};

export default MessageInput;

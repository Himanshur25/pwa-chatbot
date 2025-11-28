import React, { useRef, useEffect } from "react";
import { useWebSocket } from "../contexts/WebSocketContext";
import MessageBubble from "./MessageBubble";
import MessageInput from "./MessageInput";
import ChatList from "./ChatList";
import UserProfile from "./UserProfile";

const ChatWindow = () => {
  const { messages, currentUser, onlineUsers, typingUsers } = useWebSocket();
  const messagesEndRef = useRef(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, typingUsers]);

  return (
    <div className="chat-window">
      <div className="chat-sidebar">
        <UserProfile user={currentUser} />
        <h3>Online Users ({onlineUsers.length})</h3>
        <ChatList users={onlineUsers} />
      </div>
      <div className="chat-main">
        <div className="messages-container">
          {messages.map((msg) => (
            <MessageBubble
              key={msg.id}
              message={msg}
              isOwnMessage={msg.senderId === currentUser.id}
            />
          ))}
          {typingUsers.size > 0 && (
            <div className="typing-indicator">Someone is typing...</div>
          )}
          <div ref={messagesEndRef} />
        </div>
        <MessageInput />
      </div>
    </div>
  );
};

export default ChatWindow;

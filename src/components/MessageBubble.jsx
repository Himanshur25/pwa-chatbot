import React from "react";

const MessageBubble = ({ message, isOwnMessage }) => {
  const { senderName, senderAvatar, content, timestamp } = message;
  const time = new Date(timestamp).toLocaleTimeString([], {
    hour: "2-digit",
    minute: "2-digit",
  });

  return (
    <div
      className={`message-bubble ${
        isOwnMessage ? "own-message" : "other-message"
      }`}
    >
      {!isOwnMessage && (
        <img src={senderAvatar} alt={senderName} className="avatar" />
      )}
      <div className="message-content">
        {!isOwnMessage && <div className="sender-name">{senderName}</div>}
        <div className="text">{content}</div>
        <div className="timestamp">{time}</div>
      </div>
    </div>
  );
};

export default MessageBubble;

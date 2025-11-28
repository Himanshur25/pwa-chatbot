import React from "react";

const ChatList = ({ users }) => {
  return (
    <div className="chat-list">
      {users.map((user) => (
        <div key={user.id} className="user-item">
          <img src={user.avatar} alt={user.username} className="avatar-small" />
          <span className="username">{user.username}</span>
          <span className="status-dot online"></span>
        </div>
      ))}
    </div>
  );
};

export default ChatList;

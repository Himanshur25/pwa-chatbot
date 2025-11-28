import React from "react";

const UserProfile = ({ user }) => {
  if (!user) return null;

  return (
    <div className="user-profile">
      <img src={user.avatar} alt={user.username} className="avatar-medium" />
      <div className="user-info">
        <div className="username">{user.username}</div>
        <div className="status">Online</div>
      </div>
    </div>
  );
};

export default UserProfile;

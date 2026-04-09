export default function UsersSidebar({
  username,
  searchTerm,
  setSearchTerm,
  users,
  activeUsers,
  selectedUser,
  onSelectUser,
  onLogout
}) {
  const onlineCount = users.filter((user) => activeUsers.includes(user.username)).length;

  return (
    <aside className="users-panel">
      <div className="panel-head">
        <div>
          <h3>Chats</h3>
          <p className="panel-subtitle">{onlineCount} online</p>
        </div>
        <div className="panel-actions">
          <span className="me-chip">@{username}</span>
          <button className="logout-btn" onClick={onLogout}>
            Logout
          </button>
        </div>
      </div>
      <input
        className="search-input"
        placeholder="Search users"
        value={searchTerm}
        onChange={(event) => setSearchTerm(event.target.value)}
      />
      <div className="users-list">
        {users.length === 0 ? (
          <div className="users-empty">No users found</div>
        ) : (
          users.map((user) => {
            const isOnline = activeUsers.includes(user.username);
            return (
              <button
                key={user.username}
                className={`user-item ${selectedUser === user.username ? "active" : ""}`}
                onClick={() => onSelectUser(user.username)}
              >
                <span className="user-left">
                  <span className={`avatar ${isOnline ? "avatar-online" : ""}`}>
                    {user.username.slice(0, 1).toUpperCase()}
                  </span>
                  <span className="user-texts">
                    <span className="user-name">{user.username}</span>
                    <span className={`presence-text ${isOnline ? "online" : "offline"}`}>
                      {isOnline ? "Online now" : "Offline"}
                    </span>
                  </span>
                </span>
                <span
                  className={`dot ${isOnline ? "on" : "off"}`}
                  title={isOnline ? "Online" : "Offline"}
                />
              </button>
            );
          })
        )}
      </div>
    </aside>
  );
}

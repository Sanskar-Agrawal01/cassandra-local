export default function ConversationPanel({
  currentUsername,
  selectedUser,
  activeUsers,
  selectedMessages,
  messagesEndRef,
  messageInput,
  setMessageInput,
  onSendMessage
}) {
  return (
    <section className="conversation-panel">
      <div className="room-banner">
        <span>
          <strong>{selectedUser || "Select a user to start chat"}</strong>
        </span>
        {selectedUser ? (
          <span className={`status ${activeUsers.includes(selectedUser) ? "online" : "offline"}`}>
            {activeUsers.includes(selectedUser) ? "Online" : "Offline"}
          </span>
        ) : null}
      </div>

      <div className="messages">
        {selectedMessages.length === 0 ? (
          <p className="empty">No messages yet.</p>
        ) : (
          selectedMessages.map((msg, idx) => (
            <div
              className={`message ${msg.sender === currentUsername ? "mine" : "their"}`}
              key={`${msg.messageId || idx}-${idx}`}
            >
              <div className="meta">
                <strong>{msg.sender}</strong>
                <span>{new Date(msg.timestamp).toLocaleTimeString()}</span>
              </div>
              <div>{msg.content}</div>
            </div>
          ))
        )}
        <div ref={messagesEndRef} />
      </div>

      <form className="send-form" onSubmit={onSendMessage}>
        <input
          value={messageInput}
          onChange={(event) => setMessageInput(event.target.value)}
          placeholder="Type a message..."
          disabled={!selectedUser}
        />
        <button type="submit" disabled={!selectedUser}>
          Send Message
        </button>
      </form>
    </section>
  );
}

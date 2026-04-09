import AuthCard from "./components/auth/AuthCard";
import ConversationPanel from "./components/chat/ConversationPanel";
import UsersSidebar from "./components/chat/UsersSidebar";
import { useChatApp } from "./hooks/useChatApp";

export default function App() {
  const {
    mode,
    setMode,
    username,
    setUsername,
    password,
    setPassword,
    activeUsers,
    filteredUsers,
    searchTerm,
    setSearchTerm,
    selectedUser,
    selectedMessages,
    messageInput,
    setMessageInput,
    error,
    loadingAuth,
    canAuth,
    isLoggedIn,
    messagesEndRef,
    authenticate,
    selectUserAndLoad,
    sendMessage,
    logout
  } = useChatApp();

  return (
    <div className="app">
      <div className="chat-shell">
        {!isLoggedIn ? (
          <AuthCard
            mode={mode}
            setMode={setMode}
            username={username}
            setUsername={setUsername}
            password={password}
            setPassword={setPassword}
            canAuth={canAuth}
            loadingAuth={loadingAuth}
            onAuthenticate={authenticate}
          />
        ) : (
          <div className="chat-layout">
            <UsersSidebar
              username={username}
              searchTerm={searchTerm}
              setSearchTerm={setSearchTerm}
              users={filteredUsers}
              activeUsers={activeUsers}
              selectedUser={selectedUser}
              onSelectUser={selectUserAndLoad}
              onLogout={logout}
            />
            <ConversationPanel
              currentUsername={username}
              selectedUser={selectedUser}
              activeUsers={activeUsers}
              selectedMessages={selectedMessages}
              messagesEndRef={messagesEndRef}
              messageInput={messageInput}
              setMessageInput={setMessageInput}
              onSendMessage={sendMessage}
            />
          </div>
        )}
        {error ? <p className="error">{error}</p> : null}
      </div>
    </div>
  );
}

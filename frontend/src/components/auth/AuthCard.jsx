export default function AuthCard({
  mode,
  setMode,
  username,
  setUsername,
  password,
  setPassword,
  canAuth,
  loadingAuth,
  onAuthenticate
}) {
  return (
    <div className="auth-card">
      <h1>ConnectChat</h1>
      <p className="subtitle">Private messaging with live online status</p>
      <div className="auth-form">
        <input
          placeholder="Username"
          value={username}
          onChange={(event) => setUsername(event.target.value.toLowerCase())}
        />
        <input
          type="password"
          placeholder="Password"
          value={password}
          onChange={(event) => setPassword(event.target.value)}
        />
        <div className="auth-actions">
          <button disabled={!canAuth || loadingAuth} onClick={onAuthenticate}>
            {mode === "signup" ? "Create Account" : "Login"}
          </button>
          <button
            className="secondary"
            onClick={() => setMode((prev) => (prev === "signup" ? "login" : "signup"))}
          >
            {mode === "signup" ? "Have an account?" : "Create account"}
          </button>
        </div>
      </div>
    </div>
  );
}

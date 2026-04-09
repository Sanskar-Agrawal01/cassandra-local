import { useEffect, useMemo, useRef, useState } from "react";
import { authRequest, getChatMessages, getUsers } from "../services/api";
import { createSocketConnection } from "../services/socket";

export function useChatApp() {
  const socketRef = useRef(null);
  const currentUserRef = useRef("");
  const tokenRef = useRef("");
  const messagesEndRef = useRef(null);
  const sessionKey = "chatapp_session_v1";
  const storage = sessionStorage;
  const tabIdRef = useRef("");

  const [mode, setMode] = useState("login");
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [token, setToken] = useState("");
  const [activeUsers, setActiveUsers] = useState([]);
  const [allUsers, setAllUsers] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedUser, setSelectedUser] = useState("");
  const [messageInput, setMessageInput] = useState("");
  const [messagesByUser, setMessagesByUser] = useState({});
  const [error, setError] = useState("");
  const [loadingAuth, setLoadingAuth] = useState(false);

  const canAuth = useMemo(
    () => username.trim().length > 2 && password.trim().length > 3,
    [username, password]
  );

  const filteredUsers = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    if (!q) {
      return allUsers;
    }
    return allUsers.filter((user) => user.username.includes(q));
  }, [allUsers, searchTerm]);

  const selectedMessages = messagesByUser[selectedUser] || [];
  const isLoggedIn = Boolean(token);

  useEffect(() => {
    if (!window.name) {
      window.name = `chat-tab-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
    }
    tabIdRef.current = window.name;
  }, []);

  useEffect(() => {
    currentUserRef.current = username;
  }, [username]);

  useEffect(() => {
    tokenRef.current = token;
  }, [token]);

  function saveSession(nextUsername, nextToken) {
    storage.setItem(
      sessionKey,
      JSON.stringify({
        username: nextUsername,
        token: nextToken,
        tabId: tabIdRef.current
      })
    );
  }

  function logout() {
    storage.removeItem(sessionKey);
    setToken("");
    tokenRef.current = "";
    setUsername("");
    currentUserRef.current = "";
    setPassword("");
    setActiveUsers([]);
    setAllUsers([]);
    setSelectedUser("");
    setSearchTerm("");
    setMessageInput("");
    setMessagesByUser({});
    setMode("login");
  }

  useEffect(() => {
    const socket = createSocketConnection();
    socketRef.current = socket;

    socket.on("auth_success", async ({ activeUsers: active }) => {
      setActiveUsers(Array.isArray(active) ? active : []);
      if (tokenRef.current) {
        try {
          await loadUsers(tokenRef.current, currentUserRef.current);
        } catch (_err) {
          setError("Failed to refresh users.");
        }
      }
    });

    socket.on("active_users", async (active) => {
      setActiveUsers(Array.isArray(active) ? active : []);
      if (tokenRef.current) {
        try {
          await loadUsers(tokenRef.current, currentUserRef.current);
        } catch (_err) {
          setError("Failed to refresh users.");
        }
      }
    });

    socket.on("private_message", (message) => {
      const me = currentUserRef.current;
      const otherUser = message.sender === me ? message.recipient : message.sender;
      setMessagesByUser((prev) => ({
        ...prev,
        [otherUser]: [...(prev[otherUser] || []), message]
      }));
    });

    socket.on("error_message", (msg) => {
      setError(msg);
      setTimeout(() => setError(""), 3000);
    });

    socket.on("auth_error", (msg) => {
      setError(msg || "Authentication failed.");
      setTimeout(() => setError(""), 3000);
    });

    return () => {
      socket.disconnect();
    };
  }, []);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messagesByUser, selectedUser]);

  useEffect(() => {
    try {
      const raw = storage.getItem(sessionKey);
      if (!raw || !socketRef.current) {
        return;
      }
      const session = JSON.parse(raw);
      if (!session?.token || !session?.username) {
        storage.removeItem(sessionKey);
        return;
      }

      // Prevent copied session data from auto-logging in new tabs.
      if (session.tabId !== tabIdRef.current) {
        storage.removeItem(sessionKey);
        return;
      }
      setUsername(session.username);
      setToken(session.token);
      currentUserRef.current = session.username;
      tokenRef.current = session.token;
      socketRef.current.emit("authenticate", { token: session.token });
      loadUsers(session.token, session.username).catch(() => {
        storage.removeItem(sessionKey);
      });
    } catch (_err) {
      storage.removeItem(sessionKey);
    }
  }, []);

  async function loadMessagesWithUser(otherUser, authToken = token, selfUsername = username) {
    const data = await getChatMessages(authToken, otherUser, 100);
    setMessagesByUser((prev) => ({
      ...prev,
      [otherUser]: data.map((msg) => ({
        ...msg,
        sender: msg.sender || selfUsername
      }))
    }));
  }

  async function loadUsers(authToken, selfUsername) {
    const data = await getUsers(authToken);
    setAllUsers(data);
    const hasSelected = data.some((user) => user.username === selectedUser);
    const initialUser = hasSelected ? selectedUser : data[0]?.username;
    if (initialUser) {
      setSelectedUser(initialUser);
      await loadMessagesWithUser(initialUser, authToken, selfUsername);
    }
  }

  async function authenticate() {
    if (!canAuth || !socketRef.current) {
      return;
    }
    setLoadingAuth(true);

    try {
      const data = await authRequest(mode, username, password);
      setUsername(data.username);
      setToken(data.token);
      currentUserRef.current = data.username;
      tokenRef.current = data.token;
      saveSession(data.username, data.token);
      socketRef.current.emit("authenticate", { token: data.token });
      await loadUsers(data.token, data.username);
    } catch (_err) {
      setError("Authentication failed.");
      setTimeout(() => setError(""), 3000);
    } finally {
      setLoadingAuth(false);
    }
  }

  async function selectUserAndLoad(user) {
    setSelectedUser(user);
    if (token) {
      try {
        await loadMessagesWithUser(user);
      } catch (_err) {
        setError("Failed to load chat.");
      }
    }
  }

  function sendMessage(event) {
    event.preventDefault();
    if (!selectedUser || !messageInput.trim() || !socketRef.current) {
      return;
    }

    socketRef.current.emit("send_private_message", {
      to: selectedUser,
      content: messageInput.trim()
    });
    setMessageInput("");
  }

  return {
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
  };
}

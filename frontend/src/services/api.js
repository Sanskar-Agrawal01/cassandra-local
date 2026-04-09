const apiUrl = import.meta.env.VITE_API_URL || "http://localhost:4000";

async function parseJson(response) {
  const data = await response.json();
  if (!response.ok) {
    throw new Error(data.error || "Request failed");
  }
  return data;
}

export async function authRequest(mode, username, password) {
  const endpoint = mode === "signup" ? "signup" : "login";
  const response = await fetch(`${apiUrl}/api/auth/${endpoint}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      username: username.trim().toLowerCase(),
      password
    })
  });
  return parseJson(response);
}

export async function getUsers(token) {
  const response = await fetch(`${apiUrl}/api/users`, {
    headers: { Authorization: `Bearer ${token}` }
  });
  return parseJson(response);
}

export async function getChatMessages(token, otherUser, limit = 100) {
  const response = await fetch(
    `${apiUrl}/api/chats/${encodeURIComponent(otherUser)}/messages?limit=${limit}`,
    { headers: { Authorization: `Bearer ${token}` } }
  );
  return parseJson(response);
}

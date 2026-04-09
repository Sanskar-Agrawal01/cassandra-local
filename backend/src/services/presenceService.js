const onlineUsers = new Map();

function addSocket(username, socketId) {
  if (!onlineUsers.has(username)) {
    onlineUsers.set(username, new Set());
  }
  onlineUsers.get(username).add(socketId);
}

function removeSocket(username, socketId) {
  if (!username || !onlineUsers.has(username)) {
    return;
  }
  const sockets = onlineUsers.get(username);
  sockets.delete(socketId);
  if (sockets.size === 0) {
    onlineUsers.delete(username);
  }
}

function isOnline(username) {
  return onlineUsers.has(username);
}

function getOnlineList() {
  return Array.from(onlineUsers.keys());
}

function getUserSocketIds(username) {
  return onlineUsers.get(username) || new Set();
}

module.exports = {
  addSocket,
  removeSocket,
  isOnline,
  getOnlineList,
  getUserSocketIds
};

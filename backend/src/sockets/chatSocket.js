const { cassandra } = require("../config/database");
const { saveDirectMessage } = require("../models/messageModel");
const {
  addSocket,
  removeSocket,
  getOnlineList,
  getUserSocketIds
} = require("../services/presenceService");
const { normalizeUsername, verifyToken } = require("../utils/auth");

function registerChatSocket(io) {
  function emitPresence() {
    io.emit("active_users", getOnlineList());
  }

  io.on("connection", (socket) => {
    socket.on("authenticate", ({ token }) => {
      try {
        const payload = verifyToken(String(token || ""));
        const username = normalizeUsername(payload.username);
        socket.data.username = username;
        addSocket(username, socket.id);
        socket.emit("auth_success", { username, activeUsers: getOnlineList() });
        emitPresence();
      } catch (_err) {
        socket.emit("auth_error", "Authentication failed");
      }
    });

    socket.on("send_private_message", async ({ to, content }) => {
      const from = socket.data.username;
      const recipient = normalizeUsername(to);
      const text = String(content || "").trim();

      if (!from || !recipient || !text) {
        return;
      }

      try {
        const message = {
          timestamp: new Date(),
          messageId: cassandra.types.TimeUuid.now().toString(),
          sender: from,
          recipient,
          content: text
        };

        await saveDirectMessage({
          sender: from,
          recipient,
          content: text,
          ts: message.timestamp,
          messageId: cassandra.types.TimeUuid.fromString(message.messageId)
        });

        socket.emit("private_message", message);
        const targetSockets = getUserSocketIds(recipient);
        for (const socketId of targetSockets) {
          io.to(socketId).emit("private_message", message);
        }
      } catch (error) {
        console.error("Failed to save direct message:", error);
        socket.emit("error_message", "Failed to send message.");
      }
    });

    socket.on("disconnect", () => {
      removeSocket(socket.data.username, socket.id);
      emitPresence();
    });
  });
}

module.exports = registerChatSocket;

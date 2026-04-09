const http = require("http");
const express = require("express");
const cors = require("cors");
const { Server } = require("socket.io");
const { frontendUrl } = require("./config/env");
const healthRoutes = require("./routes/healthRoutes");
const authRoutes = require("./routes/authRoutes");
const userRoutes = require("./routes/userRoutes");
const chatRoutes = require("./routes/chatRoutes");
const registerChatSocket = require("./sockets/chatSocket");

function createApp() {
  const app = express();
  app.use(cors({ origin: frontendUrl }));
  app.use(express.json());

  app.use("/", healthRoutes);
  app.use("/api/auth", authRoutes);
  app.use("/api/users", userRoutes);
  app.use("/api/chats", chatRoutes);

  return app;
}

function createServer() {
  const app = createApp();
  const server = http.createServer(app);
  const io = new Server(server, {
    cors: {
      origin: frontendUrl
    }
  });

  registerChatSocket(io);
  return { app, server, io };
}

module.exports = {
  createApp,
  createServer
};

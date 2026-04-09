const express = require("express");
const authMiddleware = require("../middleware/authMiddleware");
const { listUsers } = require("../models/userModel");
const { isOnline } = require("../services/presenceService");

const router = express.Router();

router.get("/", authMiddleware, async (req, res) => {
  try {
    const rows = await listUsers(500);
    const self = req.user.username;
    const users = rows
      .map((row) => row.username)
      .filter((username) => username !== self)
      .sort()
      .map((username) => ({
        username,
        online: isOnline(username)
      }));

    res.json(users);
  } catch (error) {
    console.error("Failed to list users:", error);
    res.status(500).json({ error: "Failed to list users" });
  }
});

module.exports = router;

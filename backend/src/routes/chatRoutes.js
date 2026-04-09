const express = require("express");
const authMiddleware = require("../middleware/authMiddleware");
const { normalizeUsername } = require("../utils/auth");
const { getDirectMessages } = require("../models/messageModel");

const router = express.Router();

router.get("/:otherUsername/messages", authMiddleware, async (req, res) => {
  try {
    const otherUsername = normalizeUsername(req.params.otherUsername);
    const self = req.user.username;
    const limit = Math.min(Number(req.query.limit || 100), 300);
    const rows = await getDirectMessages({ userA: self, userB: otherUsername, limit });
    const messages = rows
      .map((row) => ({
        timestamp: row.ts,
        messageId: row.message_id.toString(),
        sender: row.sender,
        recipient: row.recipient,
        content: row.content
      }))
      .reverse();

    res.json(messages);
  } catch (error) {
    console.error("Failed to fetch chat messages:", error);
    res.status(500).json({ error: "Failed to fetch chat messages" });
  }
});

module.exports = router;

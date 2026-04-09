const express = require("express");
const bcrypt = require("bcryptjs");
const { createUser, getUserByUsername } = require("../models/userModel");
const { normalizeUsername, signToken } = require("../utils/auth");

const router = express.Router();

router.post("/signup", async (req, res) => {
  try {
    const username = normalizeUsername(req.body.username);
    const password = String(req.body.password || "");
    if (username.length < 3 || password.length < 4) {
      return res.status(400).json({ error: "Username or password too short" });
    }

    const passwordHash = await bcrypt.hash(password, 10);
    const created = await createUser({ username, passwordHash });
    if (!created) {
      return res.status(409).json({ error: "Username already exists" });
    }

    res.status(201).json({ token: signToken(username), username });
  } catch (error) {
    console.error("Signup failed:", error);
    res.status(500).json({ error: "Signup failed" });
  }
});

router.post("/login", async (req, res) => {
  try {
    const username = normalizeUsername(req.body.username);
    const password = String(req.body.password || "");
    const user = await getUserByUsername(username);
    if (!user) {
      return res.status(401).json({ error: "Invalid credentials" });
    }

    const isValid = await bcrypt.compare(password, user.password_hash);
    if (!isValid) {
      return res.status(401).json({ error: "Invalid credentials" });
    }

    res.json({ token: signToken(username), username });
  } catch (error) {
    console.error("Login failed:", error);
    res.status(500).json({ error: "Login failed" });
  }
});

module.exports = router;

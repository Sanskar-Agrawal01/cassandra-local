const jwt = require("jsonwebtoken");
const { jwtSecret } = require("../config/env");

function normalizeUsername(value) {
  return String(value || "").trim().toLowerCase();
}

function signToken(username) {
  return jwt.sign({ username }, jwtSecret, { expiresIn: "7d" });
}

function verifyToken(token) {
  return jwt.verify(token, jwtSecret);
}

module.exports = {
  normalizeUsername,
  signToken,
  verifyToken
};

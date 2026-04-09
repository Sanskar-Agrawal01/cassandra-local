const { client, keyspace } = require("../config/database");

async function createUser({ username, passwordHash }) {
  const existing = await getUserByUsername(username);
  if (existing) {
    return null;
  }

  const query = `INSERT INTO ${keyspace}.users
    (username, password_hash, created_at)
    VALUES (?, ?, ?)`;
  await client.execute(query, [username, passwordHash, new Date()], { prepare: true });
  return { username };
}

async function getUserByUsername(username) {
  const query = `SELECT username, password_hash, created_at
    FROM ${keyspace}.users
    WHERE username = ?`;
  const result = await client.execute(query, [username], { prepare: true });
  return result.first() || null;
}

async function listUsers(limit = 500) {
  const query = `SELECT username, created_at
    FROM ${keyspace}.users
    LIMIT ?`;
  const result = await client.execute(query, [limit], { prepare: true });
  return result.rows;
}

module.exports = {
  createUser,
  getUserByUsername,
  listUsers
};

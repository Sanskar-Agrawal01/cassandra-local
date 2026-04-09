const { client, keyspace } = require("../config/database");

function getConversationId(userA, userB) {
  return [userA.toLowerCase(), userB.toLowerCase()].sort().join("#");
}

async function saveDirectMessage({ sender, recipient, content, ts, messageId }) {
  const conversationId = getConversationId(sender, recipient);
  const query = `INSERT INTO ${keyspace}.dm_messages
    (conversation_id, ts, message_id, sender, recipient, content)
    VALUES (?, ?, ?, ?, ?, ?)`;
  await client.execute(
    query,
    [conversationId, ts, messageId, sender, recipient, content],
    { prepare: true }
  );
}

async function getDirectMessages({ userA, userB, limit = 100 }) {
  const conversationId = getConversationId(userA, userB);
  const query = `SELECT conversation_id, ts, message_id, sender, recipient, content
    FROM ${keyspace}.dm_messages
    WHERE conversation_id = ?
    LIMIT ?`;
  const result = await client.execute(query, [conversationId, limit], { prepare: true });
  return result.rows;
}

module.exports = {
  saveDirectMessage,
  getDirectMessages,
  getConversationId
};

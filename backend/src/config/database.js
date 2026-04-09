const cassandra = require("cassandra-driver");
const { contactPoints, localDataCenter, keyspace } = require("./env");

const client = new cassandra.Client({
  contactPoints,
  localDataCenter
});

async function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function connectWithRetry(maxRetries = 30) {
  let lastError = null;
  for (let attempt = 1; attempt <= maxRetries; attempt += 1) {
    try {
      await client.connect();
      return;
    } catch (error) {
      lastError = error;
      console.error(`Cassandra connection attempt ${attempt} failed:`, error.message);
      await sleep(2000);
    }
  }
  throw lastError;
}

async function ensureSchema() {
  await client.execute(
    `CREATE KEYSPACE IF NOT EXISTS ${keyspace} WITH REPLICATION = {'class':'SimpleStrategy','replication_factor':1};`
  );

  await client.execute(
    `CREATE TABLE IF NOT EXISTS ${keyspace}.users (
      username TEXT PRIMARY KEY,
      password_hash TEXT,
      created_at TIMESTAMP
    );`
  );

  await client.execute(
    `CREATE TABLE IF NOT EXISTS ${keyspace}.dm_messages (
      conversation_id TEXT,
      ts TIMESTAMP,
      message_id TIMEUUID,
      sender TEXT,
      recipient TEXT,
      content TEXT,
      PRIMARY KEY ((conversation_id), ts, message_id)
    ) WITH CLUSTERING ORDER BY (ts DESC, message_id DESC);`
  );
}

module.exports = {
  cassandra,
  client,
  keyspace,
  connectWithRetry,
  ensureSchema
};

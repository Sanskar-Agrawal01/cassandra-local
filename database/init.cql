CREATE KEYSPACE IF NOT EXISTS chatapp
WITH REPLICATION = {'class':'SimpleStrategy', 'replication_factor': 1};

USE chatapp;

CREATE TABLE IF NOT EXISTS users (
  username TEXT PRIMARY KEY,
  password_hash TEXT,
  created_at TIMESTAMP
);

CREATE TABLE IF NOT EXISTS dm_messages (
  conversation_id TEXT,
  ts TIMESTAMP,
  message_id TIMEUUID,
  sender TEXT,
  recipient TEXT,
  content TEXT,
  PRIMARY KEY ((conversation_id), ts, message_id)
) WITH CLUSTERING ORDER BY (ts DESC, message_id DESC);

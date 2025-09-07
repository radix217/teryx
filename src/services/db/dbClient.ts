import { createClient, Client } from "@libsql/client";

export type DB = Client;

const url = process.env.LIBSQL_URL || "file:database.sqlite";
const authToken = process.env.LIBSQL_AUTH_TOKEN;

const db = createClient({ url, authToken });

export const dbReady = (async () => {
  await db.execute(`PRAGMA foreign_keys = ON`);

  await db.execute(`
    CREATE TABLE IF NOT EXISTS chats (
      id TEXT PRIMARY KEY,
      title TEXT,
      client_id TEXT,
      created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now'))
    )
  `);

  await db.execute(`
    CREATE TABLE IF NOT EXISTS messages (
      id TEXT PRIMARY KEY,
      chat_id TEXT NOT NULL REFERENCES chats(id) ON DELETE CASCADE,
      role TEXT NOT NULL,
      content TEXT NOT NULL CHECK (json_valid(content)),
      created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now'))
    )
  `);

  await db.execute(`
    CREATE INDEX IF NOT EXISTS messages_chat_id_created_at
    ON messages(chat_id, created_at)
  `);

  await db.execute(`
    CREATE INDEX IF NOT EXISTS chats_client_id_created_at
    ON chats(client_id, created_at)
  `);

  await db.execute(`
    CREATE TABLE IF NOT EXISTS chat_state (
      chat_id TEXT PRIMARY KEY REFERENCES chats(id) ON DELETE CASCADE,
      state_json TEXT NOT NULL CHECK (json_valid(state_json)),
      created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
      updated_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now'))
    )
  `);

  await db.execute(`
    CREATE TRIGGER IF NOT EXISTS chat_state_touch_updated_at
    AFTER UPDATE ON chat_state
    FOR EACH ROW
    BEGIN
      UPDATE chat_state
      SET updated_at = (strftime('%Y-%m-%dT%H:%M:%fZ','now'))
      WHERE chat_id = NEW.chat_id;
    END;
  `);
})();

export default db;

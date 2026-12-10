
import Database from "better-sqlite3";
import fs from "node:fs";

fs.mkdirSync("./data", { recursive: true });

const db = new Database("./data/laguna.sqlite");

db.pragma("journal_mode = WAL");

db.exec(`
CREATE TABLE IF NOT EXISTS verifications (
  discord_id TEXT PRIMARY KEY,
  character_id TEXT UNIQUE NOT NULL,
  character_name TEXT,
  server TEXT NOT NULL,
  verified_at TEXT NOT NULL
);
`);

export function findByDiscord(id) {
  return db.prepare(
    "SELECT * FROM verifications WHERE discord_id = ?"
  ).get(id);
}

export function findByCharacter(id) {
  return db.prepare(
    "SELECT * FROM verifications WHERE character_id = ?"
  ).get(id);
}

export function saveVerification(data) {
  db.prepare(`
    INSERT INTO verifications
    (discord_id, character_id, character_name, server, verified_at)
    VALUES (?, ?, ?, ?, ?)
  `).run(
    data.discordId,
    data.characterId,
    data.characterName,
    data.server,
    new Date().toISOString()
  );
}


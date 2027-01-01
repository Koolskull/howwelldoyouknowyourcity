import { Database } from "bun:sqlite";

export function migrate(db: Database): void {
  db.exec(`
    CREATE TABLE IF NOT EXISTS users (
      id TEXT PRIMARY KEY,
      email TEXT UNIQUE NOT NULL,
      password_hash TEXT NOT NULL,
      display_name TEXT NOT NULL,
      email_verified INTEGER NOT NULL DEFAULT 0,
      totp_secret TEXT,
      totp_enabled INTEGER NOT NULL DEFAULT 0,
      wallet TEXT,
      solo_rating INTEGER NOT NULL DEFAULT 1000,
      battle_rating INTEGER NOT NULL DEFAULT 1000,
      created_at TEXT NOT NULL
    );
    CREATE TABLE IF NOT EXISTS sessions (
      token TEXT PRIMARY KEY,
      user_id TEXT NOT NULL,
      expires_at INTEGER NOT NULL
    );
    CREATE TABLE IF NOT EXISTS email_codes (
      email TEXT NOT NULL,
      purpose TEXT NOT NULL,
      code_hash TEXT NOT NULL,
      expires_at INTEGER NOT NULL
    );
    CREATE TABLE IF NOT EXISTS attempts (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL,
      question_id TEXT NOT NULL,
      landmark_id TEXT NOT NULL,
      correct INTEGER NOT NULL,
      mode TEXT NOT NULL,
      at INTEGER NOT NULL
    );
    CREATE TABLE IF NOT EXISTS submissions (
      id TEXT PRIMARY KEY,
      created_at TEXT NOT NULL,
      status TEXT NOT NULL,
      author TEXT NOT NULL,
      city_id TEXT NOT NULL,
      landmark_id TEXT NOT NULL,
      topic TEXT NOT NULL,
      prompt TEXT NOT NULL,
      choices TEXT NOT NULL,
      correct INTEGER NOT NULL,
      fact TEXT NOT NULL,
      source_url TEXT NOT NULL
    );
    CREATE TABLE IF NOT EXISTS artwork (
      id TEXT PRIMARY KEY,
      created_at TEXT NOT NULL,
      status TEXT NOT NULL,
      name TEXT NOT NULL,
      neighborhood_id TEXT NOT NULL,
      lat REAL NOT NULL,
      lng REAL NOT NULL,
      blurb TEXT NOT NULL,
      slot TEXT NOT NULL,
      file_path TEXT NOT NULL
    );
    CREATE TABLE IF NOT EXISTS nonces (
      id TEXT PRIMARY KEY,
      nonce TEXT NOT NULL,
      user_id TEXT,
      expires_at INTEGER NOT NULL
    );
  `);
}

export type UserRow = {
  id: string;
  email: string;
  password_hash: string;
  display_name: string;
  email_verified: number;
  totp_secret: string | null;
  totp_enabled: number;
  wallet: string | null;
  solo_rating: number;
  battle_rating: number;
};

const Database = require('better-sqlite3');
const path = require('path');

const DB_PATH = path.join(__dirname, 'smr.db');
const db = new Database(DB_PATH);

db.pragma('journal_mode = WAL');
db.pragma('foreign_keys = ON');

// ── Schema ────────────────────────────────────────────────────────────────────

db.exec(`
  CREATE TABLE IF NOT EXISTS students (
    id                  TEXT PRIMARY KEY,
    firstName           TEXT NOT NULL,
    lastName            TEXT NOT NULL,
    grade               TEXT,
    homeroom            TEXT,
    dob                 TEXT,
    guardianName        TEXT,
    guardianPhone       TEXT,
    emergencyContacts   TEXT DEFAULT '[]',
    healthConditions    TEXT DEFAULT '[]',
    flags               TEXT DEFAULT '[]',
    createdAt           TEXT DEFAULT (datetime('now')),
    updatedAt           TEXT DEFAULT (datetime('now'))
  );

  CREATE TABLE IF NOT EXISTS medications (
    id          TEXT PRIMARY KEY,
    studentId   TEXT NOT NULL REFERENCES students(id) ON DELETE CASCADE,
    name        TEXT NOT NULL,
    dose        TEXT,
    route       TEXT,
    schedule    TEXT,
    requiresLog INTEGER DEFAULT 0,
    startDate   TEXT,
    endDate     TEXT
  );

  CREATE TABLE IF NOT EXISTS action_plans (
    id                    TEXT PRIMARY KEY,
    studentId             TEXT NOT NULL REFERENCES students(id) ON DELETE CASCADE,
    type                  TEXT NOT NULL,
    providerName          TEXT,
    providerSignatureDate TEXT,
    parentSignatureDate   TEXT,
    expiresAt             TEXT,
    documentId            TEXT
  );

  CREATE TABLE IF NOT EXISTS physicals_immunizations (
    id               TEXT PRIMARY KEY,
    studentId        TEXT NOT NULL REFERENCES students(id) ON DELETE CASCADE,
    examDate         TEXT,
    expiresAt        TEXT,
    vaccineName      TEXT,
    doseNumber       TEXT,
    dateAdministered TEXT
  );

  CREATE TABLE IF NOT EXISTS notes (
    id          TEXT PRIMARY KEY,
    studentId   TEXT NOT NULL REFERENCES students(id) ON DELETE CASCADE,
    content     TEXT NOT NULL,
    createdAt   TEXT DEFAULT (datetime('now'))
  );

  CREATE TABLE IF NOT EXISTS documents (
    id              TEXT PRIMARY KEY,
    formType        TEXT NOT NULL,
    thumbnail       TEXT,
    status          TEXT DEFAULT 'unreviewed',
    filePath        TEXT,
    linkedStudentId TEXT REFERENCES students(id) ON DELETE SET NULL,
    createdAt       TEXT DEFAULT (datetime('now'))
  );

  CREATE TABLE IF NOT EXISTS encounters (
    id          TEXT PRIMARY KEY,
    studentId   TEXT NOT NULL REFERENCES students(id) ON DELETE CASCADE,
    reason      TEXT,
    outcome     TEXT,
    needsRecheck INTEGER DEFAULT 0,
    createdAt   TEXT DEFAULT (datetime('now'))
  );
`);

module.exports = db;

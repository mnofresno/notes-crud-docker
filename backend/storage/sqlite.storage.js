const Database = require('better-sqlite3');
const path = require('path');
const fs = require('fs');

const DATA_DIR = path.join(__dirname, '..', '..', 'data');
const DB_PATH = path.join(DATA_DIR, 'notes.db');

let db;

/**
 * Initialize the database and create the notes table if it doesn't exist
 */
function initialize() {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }

  db = new Database(DB_PATH);
  db.pragma('journal_mode = WAL');

  db.exec(`
    CREATE TABLE IF NOT EXISTS notes (
      id TEXT PRIMARY KEY,
      title TEXT NOT NULL,
      content TEXT NOT NULL,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );
  `);
}

/**
 * Read all notes from the database
 */
function readAll() {
  const stmt = db.prepare('SELECT * FROM notes');
  return stmt.all().map(rowToNote);
}

/**
 * Write all notes to the database (full replace)
 */
function writeAll(notes) {
  const insert = db.prepare(`
    INSERT OR REPLACE INTO notes (id, title, content, created_at, updated_at)
    VALUES (@id, @title, @content, @createdAt, @updatedAt)
  `);

  const transaction = db.transaction((notes) => {
    db.exec('DELETE FROM notes');
    notes.forEach((note) => insert.run(note));
  });

  transaction(notes);
}

/**
 * Get a single note by ID
 */
function readById(id) {
  const stmt = db.prepare('SELECT * FROM notes WHERE id = ?');
  const row = stmt.get(id);
  return row ? rowToNote(row) : null;
}

/**
 * Insert a single note
 */
function insertNote(note) {
  const stmt = db.prepare(`
    INSERT INTO notes (id, title, content, created_at, updated_at)
    VALUES (?, ?, ?, ?, ?)
  `);
  stmt.run(note.id, note.title, note.content, note.createdAt, note.updatedAt);
}

/**
 * Update a single note
 */
function updateNote(id, updates) {
  const fields = [];
  const values = [];

  if (updates.title !== undefined) {
    fields.push('title = ?');
    values.push(updates.title);
  }
  if (updates.content !== undefined) {
    fields.push('content = ?');
    values.push(updates.content);
  }
  if (updates.updatedAt !== undefined) {
    fields.push('updated_at = ?');
    values.push(updates.updatedAt);
  }

  if (fields.length === 0) return;

  values.push(id);
  const stmt = db.prepare(`UPDATE notes SET ${fields.join(', ')} WHERE id = ?`);
  stmt.run(...values);
}

/**
 * Delete a note by ID
 */
function deleteById(id) {
  const stmt = db.prepare('DELETE FROM notes WHERE id = ?');
  stmt.run(id);
}

/**
 * Map a database row to the note object format expected by the service layer
 */
function rowToNote(row) {
  return {
    id: row.id,
    title: row.title,
    content: row.content,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

module.exports = {
  initialize,
  readAll,
  writeAll,
  readById,
  insertNote,
  updateNote,
  deleteById,
};

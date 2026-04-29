const fs = require('fs');
const path = require('path');

const DATA_DIR = path.join(__dirname, '..', '..', 'data');
const NOTES_FILE = path.join(DATA_DIR, 'notes.json');

// Simple file lock using a flag file to prevent race corruption
const LOCK_FILE = path.join(DATA_DIR, '.notes.lock');
const LOCK_TIMEOUT_MS = 5000;

/**
 * Ensure data directory and notes file exist
 */
function initialize() {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  if (!fs.existsSync(NOTES_FILE)) {
    fs.writeFileSync(NOTES_FILE, JSON.stringify([], null, 2), 'utf-8');
  }
}

/**
 * Acquire a simple file lock with timeout
 */
function acquireLock() {
  const start = Date.now();
  while (fs.existsSync(LOCK_FILE)) {
    if (Date.now() - start > LOCK_TIMEOUT_MS) {
      throw new Error('Could not acquire file lock. Another operation may be in progress.');
    }
    // Busy wait with small sleep (synchronous in Node)
    const startTime = Date.now();
    while (Date.now() - startTime < 10) { /* spin */ }
  }
  fs.writeFileSync(LOCK_FILE, String(process.pid), 'utf-8');
}

/**
 * Release the file lock
 */
function releaseLock() {
  try {
    fs.unlinkSync(LOCK_FILE);
  } catch {
    // Lock file already gone, ignore
  }
}

/**
 * Read all notes from the JSON file
 */
function readAll() {
  acquireLock();
  try {
    const raw = fs.readFileSync(NOTES_FILE, 'utf-8');
    const data = JSON.parse(raw);
    if (!Array.isArray(data)) {
      return [];
    }
    return data;
  } catch (err) {
    if (err.code === 'ENOENT') return [];
    if (err instanceof SyntaxError) return [];
    throw err;
  } finally {
    releaseLock();
  }
}

/**
 * Write all notes to the JSON file (full replace)
 */
function writeAll(notes) {
  acquireLock();
  try {
    fs.writeFileSync(NOTES_FILE, JSON.stringify(notes, null, 2), 'utf-8');
  } finally {
    releaseLock();
  }
}

module.exports = {
  initialize,
  readAll,
  writeAll,
};

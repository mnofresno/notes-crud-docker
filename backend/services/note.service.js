const storage = require('../storage/sqlite.storage');
const { generateId, validateNote, validateNoteUpdate } = require('../storage/notes.model');

class NoteService {
  /**
   * Get all notes
   */
  findAll() {
    return storage.readAll();
  }

  /**
   * Get a single note by ID
   */
  findById(id) {
    return storage.readById(id);
  }

  /**
   * Create a new note
   */
  create({ title, content }) {
    const validation = validateNote({ title, content });
    if (!validation.valid) {
      const err = new Error('Validation failed');
      err.validationErrors = validation.errors;
      err.statusCode = 400;
      throw err;
    }

    const now = new Date().toISOString();
    const note = {
      id: generateId(),
      title: title.trim(),
      content,
      createdAt: now,
      updatedAt: now,
    };

    storage.insertNote(note);

    return note;
  }

  /**
   * Update an existing note (partial update)
   */
  update(id, updates) {
    const validation = validateNoteUpdate(updates);
    if (!validation.valid) {
      const err = new Error('Validation failed');
      err.validationErrors = validation.errors;
      err.statusCode = 400;
      throw err;
    }

    const note = storage.readById(id);
    if (!note) {
      const err = new Error('Note not found');
      err.statusCode = 404;
      throw err;
    }

    const dbUpdates = {};
    if (updates.title !== undefined) dbUpdates.title = updates.title.trim();
    if (updates.content !== undefined) dbUpdates.content = updates.content;
    dbUpdates.updatedAt = new Date().toISOString();

    storage.updateNote(id, dbUpdates);

    return { ...note, ...dbUpdates };
  }

  /**
   * Delete a note by ID
   */
  delete(id) {
    const note = storage.readById(id);
    if (!note) {
      const err = new Error('Note not found');
      err.statusCode = 404;
      throw err;
    }

    storage.deleteById(id);

    return note;
  }
}

module.exports = new NoteService();

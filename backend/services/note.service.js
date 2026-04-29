const storage = require('../storage/file.storage');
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
    const notes = storage.readAll();
    return notes.find((n) => n.id === id) || null;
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

    const notes = storage.readAll();
    notes.push(note);
    storage.writeAll(notes);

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

    const notes = storage.readAll();
    const index = notes.findIndex((n) => n.id === id);
    if (index === -1) {
      const err = new Error('Note not found');
      err.statusCode = 404;
      throw err;
    }

    const note = notes[index];
    if (updates.title !== undefined) note.title = updates.title.trim();
    if (updates.content !== undefined) note.content = updates.content;
    note.updatedAt = new Date().toISOString();

    notes[index] = note;
    storage.writeAll(notes);

    return note;
  }

  /**
   * Delete a note by ID
   */
  delete(id) {
    const notes = storage.readAll();
    const index = notes.findIndex((n) => n.id === id);
    if (index === -1) {
      const err = new Error('Note not found');
      err.statusCode = 404;
      throw err;
    }

    const [removed] = notes.splice(index, 1);
    storage.writeAll(notes);

    return removed;
  }
}

module.exports = new NoteService();

const crypto = require('crypto');

/**
 * Generate a unique ID (UUID v4 style)
 */
function generateId() {
  return crypto.randomUUID();
}

/**
 * Validate a note object
 * Returns { valid: true } or { valid: false, errors: string[] }
 */
function validateNote(note) {
  const errors = [];

  if (!note.title || typeof note.title !== 'string') {
    errors.push('Title is required and must be a string');
  } else if (note.title.trim().length === 0) {
    errors.push('Title must not be empty');
  } else if (note.title.length > 200) {
    errors.push('Title must not exceed 200 characters');
  }

  if (note.content === undefined || note.content === null) {
    errors.push('Content is required');
  } else if (typeof note.content !== 'string') {
    errors.push('Content must be a string');
  }

  return {
    valid: errors.length === 0,
    errors,
  };
}

/**
 * Validate update payload (partial note)
 * At least one field must be present.
 */
function validateNoteUpdate(update) {
  const errors = [];

  if (!update || Object.keys(update).length === 0) {
    errors.push('At least one field must be provided for update');
    return { valid: false, errors };
  }

  const { title, content } = update;

  if (title !== undefined) {
    if (typeof title !== 'string' || title.trim().length === 0) {
      errors.push('Title must be a non-empty string');
    } else if (title.length > 200) {
      errors.push('Title must not exceed 200 characters');
    }
  }

  if (content !== undefined && typeof content !== 'string') {
    errors.push('Content must be a string');
  }

  return {
    valid: errors.length === 0,
    errors,
  };
}

module.exports = {
  generateId,
  validateNote,
  validateNoteUpdate,
};

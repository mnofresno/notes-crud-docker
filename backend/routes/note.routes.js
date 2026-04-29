const noteService = require('../services/note.service');

function jsonResponse(res, statusCode, data) {
  res.writeHead(statusCode, { 'Content-Type': 'application/json' });
  res.end(JSON.stringify(data));
}

function parseBody(req) {
  return new Promise((resolve, reject) => {
    let body = '';
    req.on('data', (chunk) => {
      body += chunk.toString();
    });
    req.on('end', () => {
      try {
        resolve(body ? JSON.parse(body) : {});
      } catch (err) {
        reject(new Error('Invalid JSON body'));
      }
    });
    req.on('error', reject);
  });
}

/**
 * GET /api/notes - List all notes
 */
async function getNotes(req, res) {
  try {
    const notes = noteService.findAll();
    jsonResponse(res, 200, notes);
  } catch (err) {
    jsonResponse(res, 500, { error: 'Internal server error' });
  }
}

/**
 * GET /api/notes/:id - Get a single note
 */
async function getNote(req, res, params) {
  try {
    const note = noteService.findById(params.id);
    if (!note) {
      return jsonResponse(res, 404, { error: 'Note not found' });
    }
    jsonResponse(res, 200, note);
  } catch (err) {
    jsonResponse(res, 500, { error: 'Internal server error' });
  }
}

/**
 * POST /api/notes - Create a note
 */
async function createNote(req, res) {
  try {
    const body = await parseBody(req);
    const note = noteService.create(body);
    jsonResponse(res, 201, note);
  } catch (err) {
    if (err.statusCode === 400) {
      return jsonResponse(res, 400, { error: err.message, details: err.validationErrors });
    }
    if (err.message === 'Invalid JSON body') {
      return jsonResponse(res, 400, { error: 'Invalid JSON body' });
    }
    jsonResponse(res, 500, { error: 'Internal server error' });
  }
}

/**
 * PUT /api/notes/:id - Update a note
 */
async function updateNote(req, res, params) {
  try {
    const body = await parseBody(req);
    const note = noteService.update(params.id, body);
    jsonResponse(res, 200, note);
  } catch (err) {
    if (err.statusCode === 400) {
      return jsonResponse(res, 400, { error: err.message, details: err.validationErrors });
    }
    if (err.statusCode === 404) {
      return jsonResponse(res, 404, { error: err.message });
    }
    if (err.message === 'Invalid JSON body') {
      return jsonResponse(res, 400, { error: 'Invalid JSON body' });
    }
    jsonResponse(res, 500, { error: 'Internal server error' });
  }
}

/**
 * DELETE /api/notes/:id - Delete a note
 */
async function deleteNote(req, res, params) {
  try {
    const note = noteService.delete(params.id);
    jsonResponse(res, 200, note);
  } catch (err) {
    if (err.statusCode === 404) {
      return jsonResponse(res, 404, { error: err.message });
    }
    jsonResponse(res, 500, { error: 'Internal server error' });
  }
}

module.exports = {
  getNotes,
  getNote,
  createNote,
  updateNote,
  deleteNote,
};

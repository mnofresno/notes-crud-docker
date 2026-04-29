const http = require('http');
const path = require('path');
const fs = require('fs');

const noteRoutes = require('./routes/note.routes');
const sqliteStorage = require('./storage/sqlite.storage');

const PORT = process.env.PORT || 4000;

// Initialize storage
sqliteStorage.initialize();

// Serve static frontend files when not an API route
const frontendDir = path.join(__dirname, '..', 'frontend');

/**
 * Simple router: matches URL path segments to route handlers
 */
function routeRequest(method, pathname, params) {
  // GET /api/notes
  if (method === 'GET' && pathname === '/api/notes') {
    return noteRoutes.getNotes;
  }
  // GET /api/notes/:id
  if (method === 'GET' && /^\/api\/notes\/[^/]+$/.test(pathname)) {
    const id = pathname.split('/').pop();
    return (req, res) => noteRoutes.getNote(req, res, { id });
  }
  // POST /api/notes
  if (method === 'POST' && pathname === '/api/notes') {
    return noteRoutes.createNote;
  }
  // PUT /api/notes/:id
  if (method === 'PUT' && /^\/api\/notes\/[^/]+$/.test(pathname)) {
    const id = pathname.split('/').pop();
    return (req, res) => noteRoutes.updateNote(req, res, { id });
  }
  // DELETE /api/notes/:id
  if (method === 'DELETE' && /^\/api\/notes\/[^/]+$/.test(pathname)) {
    const id = pathname.split('/').pop();
    return (req, res) => noteRoutes.deleteNote(req, res, { id });
  }
  return null;
}

const server = http.createServer((req, res) => {
  const url = new URL(req.url, `http://localhost:${PORT}`);

  // CORS headers
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  if (req.method === 'OPTIONS') {
    res.writeHead(204);
    res.end();
    return;
  }

  // API routes
  if (url.pathname.startsWith('/api')) {
    const handler = routeRequest(req.method, url.pathname);
    if (handler) {
      handler(req, res);
    } else {
      res.writeHead(404, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ error: 'Not found' }));
    }
    return;
  }

  // Static file serving for frontend
  let filePath = url.pathname === '/' ? '/index.html' : url.pathname;
  filePath = path.join(frontendDir, filePath);

  // Security: prevent directory traversal
  if (!filePath.startsWith(frontendDir)) {
    res.writeHead(403);
    res.end();
    return;
  }

  const ext = path.extname(filePath);
  const mimeTypes = {
    '.html': 'text/html',
    '.css': 'text/css',
    '.js': 'application/javascript',
  };

  fs.readFile(filePath, (err, data) => {
    if (err) {
      res.writeHead(404);
      res.end('Not found');
      return;
    }
    res.writeHead(200, { 'Content-Type': mimeTypes[ext] || 'text/plain' });
    res.end(data);
  });
});

server.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
}).on('error', (err) => {
  if (err.code === 'EADDRINUSE') {
    console.error(`Port ${PORT} is already in use.`);
  }
  process.exit(1);
});

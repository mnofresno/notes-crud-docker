# Notes CRUD Application

A minimal but production-quality notes application with a Node.js backend and vanilla JavaScript frontend.

## Architecture

```
/
├── backend/           # REST API server
│   ├── server.js      # HTTP server + router + static file serving
│   ├── routes/
│   │   └── note.routes.js   # HTTP request handlers
│   ├── services/
│   │   └── note.service.js  # Business logic layer
│   └── storage/
│       ├── file.storage.js  # JSON file persistence with locking
│       └── notes.model.js   # Note schema + validation
├── frontend/          # Single-page application
│   ├── index.html     # App shell
│   ├── style.css      # Styles
│   └── app.js         # Client-side logic (fetch API)
├── data/              # Persistent storage
│   └── notes.json     # Note data (auto-created)
└── docs/
    └── README.md      # This file
```

## How to Run

### Prerequisites

- Node.js >= 16

### Start the Backend

```bash
cd backend
npm start
```

The server runs on `http://localhost:4000` (configurable via `PORT` env variable).

The backend also serves the frontend static files, so opening `http://localhost:4000` gives you the full app.

### Alternative: Serve Frontend Separately

If you want to serve the frontend from a different origin:

```bash
# In one terminal
cd backend && npm start

# In another terminal (any static file server)
cd frontend && npx serve .
```

Set the API URL by setting `window.API_URL` before loading `app.js`, or modify the `API_BASE` constant in `app.js`.

## API Reference

All endpoints are prefixed with `/api`.

| Method   | Endpoint        | Description      | Status Codes         |
|----------|-----------------|------------------|----------------------|
| `GET`    | `/api/notes`    | List all notes   | 200                  |
| `GET`    | `/api/notes/:id`| Get a single note| 200, 404             |
| `POST`   | `/api/notes`    | Create a note    | 201, 400             |
| `PUT`    | `/api/notes/:id`| Update a note    | 200, 400, 404        |
| `DELETE` | `/api/notes/:id`| Delete a note    | 200, 404             |

### Note Object

```json
{
  "id": "uuid-v4",
  "title": "string (1-200 chars)",
  "content": "string",
  "createdAt": "ISO-8601 datetime",
  "updatedAt": "ISO-8601 datetime"
}
```

### Examples

**Create a note:**
```bash
curl -X POST http://localhost:4000/api/notes \
  -H "Content-Type: application/json" \
  -d '{"title":"My Note","content":"Some content"}'
```

**List all notes:**
```bash
curl http://localhost:4000/api/notes
```

**Update a note:**
```bash
curl -X PUT http://localhost:4000/api/notes/<id> \
  -H "Content-Type: application/json" \
  -d '{"title":"Updated Title"}'
```

**Delete a note:**
```bash
curl -X DELETE http://localhost:4000/api/notes/<id>
```

## Design Decisions

### No Frameworks
The project uses only Node.js built-in `http` module and vanilla JavaScript. This keeps the dependency surface minimal, eliminates framework overhead, and demonstrates solid understanding of fundamentals.

### File-Based Persistence
Notes are stored in a JSON file (`/data/notes.json`). A simple file-locking mechanism prevents race conditions during concurrent writes. This is sufficient for single-server, low-to-medium traffic use.

### Separation of Concerns
The backend follows a three-layer architecture:
- **Routes** (`routes/`): HTTP handling, request parsing, response formatting
- **Service** (`services/`): Business logic, validation orchestration, data transformation
- **Storage** (`storage/`): File I/O, locking, data model and validation rules

### No Express
While Express would add convenience, the native `http` module handles all requirements. Adding Express would introduce an unnecessary dependency for a CRUD API with 5 endpoints.

### Configurable Backend URL
The frontend uses a configurable `API_BASE` URL, allowing the frontend and backend to run on different hosts/ports during development or deployment.

### XSS Prevention
User input is escaped via DOM text content before being inserted into HTML, preventing cross-site scripting.

## Data

Notes persist in `/data/notes.json`. The file is auto-created on first server start. To reset data, delete or empty this file.

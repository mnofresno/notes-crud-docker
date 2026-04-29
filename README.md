# Notes CRUD Application

A full-stack notes application with a Node.js backend, vanilla JavaScript frontend, and SQLite database — containerized with Docker.

## Architecture

```
┌─────────────────────────────────────┐
│         Docker Container            │
│  ┌──────────┐  ┌──────────────────┐ │
│  │ Frontend  │  │   Node.js API    │ │
│  │ (static)  │  │   (port 4000)    │ │
│  └──────────┘  └────────┬─────────┘ │
│                         │             │
│                  ┌──────▼─────────┐   │
│                  │   SQLite DB    │   │
│                  │   (notes.db)   │   │
│                  └────────────────┘   │
└─────────────────────────────────────┘
```

## Tech Stack

- **Backend:** Node.js 18 (Alpine) with native HTTP server (no Express)
- **Frontend:** Vanilla HTML/CSS/JavaScript
- **Database:** SQLite via `better-sqlite3` (synchronous, zero-config)
- **Containerization:** Docker + Docker Compose

## Prerequisites

- [Docker](https://docs.docker.com/get-docker/) (v20.10+)
- [Docker Compose](https://docs.docker.com/compose/) (v2.0+)

## Quick Start

```bash
# Build and start the application
docker compose up --build -d

# The app is now running at http://localhost:4000
```

## Usage

### API Endpoints

| Method   | Endpoint         | Description       |
|----------|------------------|-------------------|
| `GET`    | `/api/notes`     | List all notes    |
| `GET`    | `/api/notes/:id` | Get a single note |
| `POST`   | `/api/notes`     | Create a note     |
| `PUT`    | `/api/notes/:id` | Update a note     |
| `DELETE` | `/api/notes/:id` | Delete a note     |

### Example Requests

```bash
# Create a note
curl -X POST http://localhost:4000/api/notes \
  -H "Content-Type: application/json" \
  -d '{"title": "My Note", "content": "Hello World"}'

# List all notes
curl http://localhost:4000/api/notes

# Update a note
curl -X PUT http://localhost:4000/api/notes/<id> \
  -H "Content-Type: application/json" \
  -d '{"title": "Updated Title"}'

# Delete a note
curl -X DELETE http://localhost:4000/api/notes/<id>
```

## Project Structure

```
├── backend/
│   ├── server.js           # HTTP server and static file serving
│   ├── routes/
│   │   └── note.routes.js  # API route handlers
│   ├── services/
│   │   └── note.service.js # Business logic
│   └── storage/
│       ├── notes.model.js      # Validation and ID generation
│       ├── file.storage.js     # JSON file storage (legacy)
│       └── sqlite.storage.js   # SQLite storage (active)
├── frontend/
│   ├── index.html          # Main HTML file
│   ├── style.css           # Styles
│   └── app.js              # Frontend logic
├── data/                   # Persistent data (volume-mounted)
│   └── notes.db            # SQLite database
├── Dockerfile
├── docker-compose.yml
└── README.md
```

## Docker Commands

```bash
# Start in background
docker compose up -d

# Start with build (after code changes)
docker compose up --build -d

# View logs
docker compose logs -f

# Stop
docker compose down

# Stop and remove data volume
docker compose down -v
```

## Database

SQLite was chosen for this application because:

- **Zero configuration** — no separate database server or container needed
- **File-based** — persists as a single `notes.db` file in the `data/` directory
- **ACID compliant** — better data integrity than JSON file storage
- **Well-suited for the workload** — handles ~100k requests/day easily
- **Docker-friendly** — no additional services, networking, or connection pooling
- **Better performance** — indexed lookups instead of full file reads

## Data Persistence

The `data/` directory is mounted as a Docker volume, ensuring notes persist across container restarts. The SQLite database file (`notes.db`) is stored in this directory.

## Development

```bash
# View container logs in real-time
docker compose logs -f app

# Execute a command in the running container
docker compose exec app node -e "console.log('hello')"
```

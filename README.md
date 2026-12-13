# Notes App

A simple file management system for text notes. Create, view, edit and delete notes, each with a title and content.

**Live demo:** https://notes-app-production-fbc577ac.up.railway.app

## Features

- Create a note with a title and content
- View all notes in a responsive card layout
- Edit a note inline
- Delete a note, with a confirmation prompt
- Validation: a note needs a title, and the error is shown in the UI
- Empty state when there are no notes
- Works on desktop and phone

## Tech stack

| Layer    | Technology                          |
| -------- | ----------------------------------- |
| Frontend | Vue 3 (JavaScript) + Vite           |
| Backend  | Node.js + Express                   |
| Database | SQLite (via `better-sqlite3`)       |
| Hosting  | Railway, with a volume for the DB   |

## Project structure

```
notes-app/
├── client/   # Vue 3 + Vite frontend
├── server/   # Express API + SQLite
└── package.json   # root scripts used for deployment
```

In production, Express serves the built frontend (`client/dist`) and the API from the same service.

## Run locally

Requires Node.js 22 or newer.

**1. Start the backend** (port 3000)

```bash
cd server
npm install
node index.js
```

**2. Start the frontend** (port 5173), in a second terminal

```bash
cd client
npm install
npm run dev
```

Open http://localhost:5173. The Vite dev server proxies `/api` requests to the backend on port 3000.

### Run like production

```bash
npm run build   # installs dependencies and builds the frontend
npm start       # Express serves the API and the built frontend on port 3000
```

### Run with Docker

```bash
docker compose up --build
```

Open http://localhost:3000. The database is stored in a Docker volume (`notes-data`), so notes are kept when the container is stopped or rebuilt. To delete the data as well, run `docker compose down -v`.

### Environment variables

| Variable  | Default     | Purpose                              |
| --------- | ----------- | ------------------------------------ |
| `PORT`    | `3000`      | Port the server listens on           |
| `DB_PATH` | `notes.db`  | Path of the SQLite database file     |

## API

Base path: `/api`

| Method | Path         | Body                  | Success                | Errors                            |
| ------ | ------------ | --------------------- | ---------------------- | --------------------------------- |
| GET    | `/notes`     | -                     | `200` list of notes    | -                                 |
| POST   | `/notes`     | `{ title, content }`  | `201` the created note | `400` if the title is missing     |
| PUT    | `/notes/:id` | `{ title, content }`  | `200` the updated note | `400` missing title, `404` no note |
| DELETE | `/notes/:id` | -                     | `200` `{ success: true }` | `404` if the note does not exist |

A note looks like this:

```json
{
  "id": 1,
  "title": "Meeting notes",
  "content": "Questions to ask the team",
  "created_at": "2026-12-13 14:05:00"
}
```

`created_at` is stored in UTC. The frontend converts it to the user's local date.

## Deployment

Deployed on Railway as a single service:

- Build: `npm run build`, start: `npm start`
- A volume is mounted at `/data` and `DB_PATH=/data/notes.db`, so notes survive redeploys.

# Full Stack Chat App (React + Node + Cassandra + Socket.IO)

This project is a realtime one-to-one chat application (WhatsApp-style) with:

- React frontend
- Node.js + Express backend
- Socket.IO for realtime messaging
- Cassandra for message storage
- Docker + Docker Compose for one-command startup

## Run Everything

From the project root:

```bash
docker compose up --build
```

Then open:

- Frontend: http://localhost:3000
- Backend health: http://localhost:4000/health

## Features

- Signup and login
- Direct messaging between users (no chat rooms)
- Active users list (online/offline indicator)
- Realtime private messaging via Socket.IO
- Cassandra-backed message history for each user pair

## Services

- `cassandra`: Cassandra database container
- `cassandra-init`: initializes keyspace/table
- `backend`: Node.js API + Socket.IO server
- `frontend`: production React build served by Nginx

## Useful Commands

Stop containers:

```bash
docker compose down
```

Stop and remove volume:

```bash
docker compose down -v
```

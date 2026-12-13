# Node Chat

A chat room application with real-time messaging over WebSockets. Users join a room by name, and the server keeps no database: messages, rooms and users exist only while the server is running.

**Demo:** https://chat.481314.xyz

## Features

- Join a named room with a username
- Live message delivery and a list of users in the room
- Share your location as a map link
- Share images (PNG, JPEG, GIF or WebP up to 5 MB), stored on the server under random names
- Voice messages recorded in the browser
- Profanity filter on text messages

## Tech

- [Node.js](https://nodejs.org/) and [Express](https://expressjs.com/)
- [Socket.IO](https://socket.io/) for real-time communication
- [bad-words](https://www.npmjs.com/package/bad-words) for the profanity filter
- [Font Awesome](https://fontawesome.com/) 5 (free) for icons

## Running locally

Requires Node 16 or newer.

```sh
npm ci
npm start          # http://localhost:3000
npm run dev        # restarts on file changes (nodemon)
```

## Environment variables

| Variable | Purpose |
| --- | --- |
| `PORT` | HTTP port (default `3000`) |

Uploaded images are written to `public/uploads/`, which is ignored by git.

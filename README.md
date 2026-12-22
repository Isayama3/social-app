# social-app

A REST API for a small link-sharing social app, where users sign up, share posts (a title and a URL) and comment on them. It is built with Node.js, Express and TypeScript, and stores its data in MongoDB.

The storage layer sits behind a set of DAO interfaces, so handlers never talk to a specific database directly.

## Features

- Sign up and sign in with email or username
- JWT authentication (tokens last 15 days)
- Create, list, view and delete posts
- Comment on posts
- Security headers, CORS and response compression through `helmet`, `cors` and `compression`

## Tech stack

| Area | Tools |
| --- | --- |
| Runtime | Node.js, TypeScript |
| Web framework | Express 4 |
| Database | MongoDB with Mongoose |
| Authentication | `jsonwebtoken`, PBKDF2 password hashing (Node `crypto`) |

## Getting started

### Prerequisites

- Node.js and npm (setup checked on Node 22)
- A MongoDB Atlas cluster

### Installation

```bash
git clone https://github.com/Isayama3/social-app.git
cd social-app/server
npm install
```

### Configuration

Create a `.env` file inside `server/`:

```env
NODE_ENV=production
APP_PORT=3000

MONGO_DB_USER=your_atlas_user
MONGO_DB_PASSWORD=your_atlas_password

JWT_SECRET=a_long_random_string
PASSWORD_SALT=another_long_random_string
```

| Variable | Required | Description |
| --- | --- | --- |
| `MONGO_DB_USER` | Yes | MongoDB Atlas username |
| `MONGO_DB_PASSWORD` | Yes | MongoDB Atlas password, URL-encoded if it has special characters |
| `JWT_SECRET` | Yes | Secret used to sign tokens |
| `PASSWORD_SALT` | Yes | Salt used to hash passwords. Changing it invalidates every existing password |
| `APP_PORT` | No | Port to listen on. Defaults to `3000` |
| `NODE_ENV` | No | `local` selects the local cluster URL; any other value selects the main one |

The Atlas cluster hosts are hardcoded in `server/config/config.ts`. To use your own cluster, replace the host in `MONGO_URL` (and in `MONGO_URL_LOCAL` if you use `NODE_ENV=local`).

### Run

```bash
npm start
```

This compiles the project, then starts the server with `nodemon`. Check that it is up:

```bash
curl http://localhost:3000/healthz
# {"status":"ok"}
```

## API

Request bodies are JSON. Protected routes need this header:

```
Authorization: Bearer <jwt>
```

| Method | Path | Auth | Input | Description |
| --- | --- | --- | --- | --- |
| GET | `/healthz` | No | | Health check |
| POST | `/v1/signup` | No | `firstName`, `lastName`, `username`, `email`, `password` | Create an account, returns a `jwt` |
| POST | `/v1/signin` | No | `login` (email or username), `password` | Returns the `user` and a `jwt` |
| GET | `/v1/users` | Yes | | List users |
| GET | `/v1/posts` | Yes | | List posts |
| GET | `/v1/post` | Yes | `postId` (query string) | Get one post |
| POST | `/v1/post` | Yes | `title`, `url` | Create a post |
| POST | `/v1/delete-post` | Yes | `id` | Delete a post |
| POST | `/v1/comment` | Yes | `postId`, `comment` | Comment on a post |

### Example

```bash
# Sign up
curl -X POST http://localhost:3000/v1/signup \
  -H "Content-Type: application/json" \
  -d '{"firstName":"Jane","lastName":"Doe","username":"jane","email":"jane@example.com","password":"change-me-123"}'

# Create a post with the returned token
curl -X POST http://localhost:3000/v1/post \
  -H "Authorization: Bearer <jwt>" \
  -H "Content-Type: application/json" \
  -d '{"title":"Express docs","url":"https://expressjs.com"}'
```

## Project structure

```
server/
├── api-types/      Request and response types for each endpoint
├── config/         Environment configuration
├── datastore/
│   ├── dao/        Interfaces every datastore implements
│   ├── mongodb/    MongoDB implementation (active)
│   ├── memorydb/   In-memory implementation
│   ├── mysql/      MySQL implementation (incomplete)
│   └── sql/        SQLite implementation (incomplete)
├── handlers/       Request handlers
├── interfaces/     Domain models
├── middlewares/    Authentication, logging and error handling
├── routes/         Route definitions
├── types/          Shared types
├── auth.ts         JWT signing and verification
└── server.ts       Entry point
```

### Adding a datastore

1. Create a class that implements the `DataStore` interface from `server/datastore/index.ts`.
2. Assign an instance of it to `db` in `initDb()`.

`server.ts` currently connects to MongoDB before it starts, so remove that call if your datastore does not need it.

## Status

This project is in development. Known gaps:

- Handlers exist for likes, listing comments and deleting comments, but they have no routes yet.
- The MySQL and SQLite datastores are only partly implemented.
- There are no automated tests.

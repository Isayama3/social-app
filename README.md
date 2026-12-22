# social-app

A REST API for a small link-sharing social app, where users sign up, share posts (a title and a URL) and comment on them. It is built with Node.js, Express and TypeScript, and stores its data in MongoDB.

The storage layer sits behind a set of DAO interfaces, so handlers never talk to a specific database directly.

## Features

- Sign up and sign in with email or username
- JWT authentication (tokens last 15 days)
- Create, list and view posts, and delete your own
- Comment on posts
- Security headers, CORS and response compression through `helmet`, `cors` and `compression`

## Tech stack

| Area | Tools |
| --- | --- |
| Runtime | Node.js, TypeScript |
| Web framework | Express 4 |
| Database | MongoDB with Mongoose |
| Authentication | `jsonwebtoken`, PBKDF2 password hashing (Node `crypto`) |
| Tests | Vitest, Supertest |

## Getting started

### Prerequisites

- Node.js and npm (setup checked on Node 22)
- Docker, or your own MongoDB database

### Installation

```bash
git clone https://github.com/Isayama3/social-app.git
cd social-app
docker compose up -d      # starts MongoDB on port 27017
cd server
npm install
```

### Configuration

Copy `.env.example` to `.env` inside `server/` and fill it in:

```env
APP_PORT=3000
MONGO_URL=mongodb://127.0.0.1:27017/social-app
JWT_SECRET=a_long_random_string
PASSWORD_SALT=another_long_random_string
```

| Variable | Required | Description |
| --- | --- | --- |
| `JWT_SECRET` | Yes | Secret used to sign tokens |
| `PASSWORD_SALT` | Yes | Salt used to hash passwords. Changing it invalidates every existing password |
| `MONGO_URL` | No | MongoDB connection string. Defaults to `mongodb://127.0.0.1:27017/social-app` |
| `APP_PORT` | No | Port to listen on. Defaults to `3000` |
| `NODE_ENV` | No | Read by Express. Use `production` when deployed |

### Run

```bash
npm start
```

This runs the TypeScript source and restarts when a file changes. Check that it is up:

```bash
curl http://localhost:3000/healthz
# {"status":"ok"}
```

### Test

```bash
npm run typecheck
npm test
```

The tests cover signup, signin and posts. They use the in-memory datastore, so they need no database. To run the same tests against MongoDB, set `TEST_MONGO_URL`. **The tests empty that database**, so use one only for testing:

```bash
TEST_MONGO_URL=mongodb://127.0.0.1:27017/social-app-test npm test
```

GitHub Actions runs the type check, the build and both test runs on every push.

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
| GET | `/v1/users` | Yes | | List users, without password hashes |
| GET | `/v1/posts` | Yes | | List posts |
| GET | `/v1/post` | Yes | `postId` (query string) | Get one post |
| POST | `/v1/post` | Yes | `title`, `url` | Create a post |
| POST | `/v1/delete-post` | Yes | `id` | Delete one of your own posts |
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
docker-compose.yml  MongoDB for local use
server/
├── api-types/      Request and response types for each endpoint
├── config/         Environment configuration
├── datastore/
│   ├── dao/        Interfaces every datastore implements
│   ├── mongodb/    MongoDB implementation (active)
│   ├── memorydb/   In-memory implementation (used in tests)
│   ├── mysql/      MySQL implementation (incomplete)
│   └── sql/        SQLite implementation (incomplete)
├── handlers/       Request handlers
├── interfaces/     Domain models
├── middlewares/    Authentication, logging and error handling
├── routes/         Route definitions
├── tests/          API tests
├── types/          Shared types
├── app.ts          Express app, without a database or a port
├── auth.ts         JWT signing and verification
└── server.ts       Entry point
```

### Adding a datastore

1. Create a class that implements the `DataStore` interface from `server/datastore/index.ts`.
2. Pass an instance of it to `initDb()` in `server/server.ts`.

`server.ts` currently connects to MongoDB before it starts, so remove that call if your datastore does not need it.

## Status

This project is in development. Known gaps:

- Handlers exist for likes, listing comments and deleting comments, but they have no routes yet.
- The MySQL and SQLite datastores are only partly implemented.
- Passwords are hashed with one shared salt instead of one per user.

## License

[MIT](LICENSE)

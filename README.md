# Task Tracker API

A REST API for managing users, projects and tasks.

**Stack:** Node.js 20, Express 5, PostgreSQL 16, Sequelize ORM, Docker Compose.

## Features

- 3 related models: **User**, **Project**, **Task**
- 3 one-to-many relationships:
  - User → Projects (owner)
  - Project → Tasks
  - User → Tasks (assignee)
- 18 REST endpoints with GET, POST, PATCH and DELETE
- Endpoints for related data: `/users/{id}/projects`, `/users/{id}/tasks`,
  `/projects/{id}/tasks`
- Filtering by status, priority, owner, project and assignee
- Request validation with clear error messages and correct status codes
  (`400`, `404`, `409`)
- Full API documentation and a Postman collection with tests

## Quick start

Requirements: [Docker Desktop](https://www.docker.com/products/docker-desktop/).

```bash
git clone https://github.com/NursatSakyshev/WebHW3.git
cd WebHW3
docker compose up --build
```

The API runs at **http://localhost:8080**.

On start the API connects to PostgreSQL, Sequelize creates the tables from the
models (`sequelize.sync()`), and an empty database is filled with sample data:
3 users, 3 projects and 7 tasks ([src/seed.js](src/seed.js)).

```bash
curl http://localhost:8080/health
curl http://localhost:8080/api/projects/1
```

Stop:

```bash
docker compose down        # keep the data
docker compose down -v     # delete the data, sample data is created again on next start
```

## Configuration

Environment variables. Defaults are in [compose.yaml](compose.yaml); to change
them, copy `.env.example` to `.env`.

| Variable      | Default            |
|---------------|--------------------|
| `APP_NAME`    | `Task Tracker API` |
| `APP_PORT`    | `8080`             |
| `DB_USER`     | `tasks_user`       |
| `DB_PASSWORD` | `tasks_pass`       |
| `DB_NAME`     | `tasks`            |

## Data model

```
┌──────────┐ 1      * ┌───────────┐ 1      * ┌──────────┐
│   User   │──────────│  Project  │──────────│   Task   │
│          │  owner   │           │          │          │
│          │──────────────────────────────── │          │
└──────────┘ 1                assignee     * └──────────┘
```

| Relationship     | Foreign key          | On delete                              |
|------------------|----------------------|----------------------------------------|
| User → Projects  | `projects.owner_id`  | `RESTRICT`: API returns `409`          |
| Project → Tasks  | `tasks.project_id`   | `CASCADE`: tasks are deleted           |
| User → Tasks     | `tasks.assignee_id`  | `SET NULL`: task becomes unassigned    |

The relationships are defined with Sequelize associations (`hasMany` /
`belongsTo`) in [src/models/index.js](src/models/index.js).

## Endpoints

| #  | Method | URL                          | Description                         |
|----|--------|------------------------------|-------------------------------------|
| 1  | GET    | `/api/users`                 | List users                          |
| 2  | GET    | `/api/users/{id}`            | Get a user with owned projects      |
| 3  | POST   | `/api/users`                 | Create a user                       |
| 4  | PATCH  | `/api/users/{id}`            | Update a user                       |
| 5  | DELETE | `/api/users/{id}`            | Delete a user                       |
| 6  | GET    | `/api/users/{id}/projects`   | Projects owned by a user            |
| 7  | GET    | `/api/users/{id}/tasks`      | Tasks assigned to a user            |
| 8  | GET    | `/api/projects`              | List projects (`?status`, `?ownerId`) |
| 9  | GET    | `/api/projects/{id}`         | Get a project with owner and tasks  |
| 10 | POST   | `/api/projects`              | Create a project                    |
| 11 | PATCH  | `/api/projects/{id}`         | Update a project                    |
| 12 | DELETE | `/api/projects/{id}`         | Delete a project and its tasks      |
| 13 | GET    | `/api/projects/{id}/tasks`   | Tasks of a project (`?status`, `?priority`) |
| 14 | POST   | `/api/projects/{id}/tasks`   | Create a task in a project          |
| 15 | GET    | `/api/tasks`                 | List tasks (`?status`, `?priority`, `?projectId`, `?assigneeId`) |
| 16 | GET    | `/api/tasks/{id}`            | Get a task with project and assignee|
| 17 | PATCH  | `/api/tasks/{id}`            | Update a task                       |
| 18 | DELETE | `/api/tasks/{id}`            | Delete a task                       |

Full documentation with parameters, request bodies, responses and errors:
**[docs/API.md](docs/API.md)**.

## Postman collection

[postman/Task-Tracker-API.postman_collection.json](postman/Task-Tracker-API.postman_collection.json)

1. In Postman click **Import** and select the file.
2. Start the API with `docker compose up --build`.
3. Click **Run** on the collection to run all requests in order.

The collection covers all 18 endpoints and error cases, and every request has
tests. Create requests save new ids in the `userId`, `projectId` and `taskId`
collection variables. The collection can be run many times in a row.

From the terminal:

```bash
npx newman run postman/Task-Tracker-API.postman_collection.json
```

## Project structure

```
├── compose.yaml                  # api + db services, network, volume
├── Dockerfile                    # backend image
├── .env.example
├── docs/API.md                   # API documentation
├── postman/                      # Postman collection
└── src/
    ├── server.js                 # connect to DB, sync models, seed, start server
    ├── app.js                    # Express app, routes
    ├── config.js                 # environment variables
    ├── db.js                     # Sequelize connection
    ├── seed.js                   # sample data
    ├── models/
    │   ├── User.js
    │   ├── Project.js
    │   ├── Task.js
    │   └── index.js              # associations (relationships)
    ├── routes/
    │   ├── users.js
    │   ├── projects.js
    │   └── tasks.js
    ├── middleware/
    │   ├── validate.js           # id, body and query validation
    │   ├── errorHandlers.js      # 404 and error responses
    │   └── requestLogger.js
    └── validators/
        ├── common.js
        └── references.js         # checks that referenced users/projects exist
```

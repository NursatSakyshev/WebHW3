# Task Tracker

A full-stack task tracker: users sign up, create projects, and manage tasks with tags.

**Stack:** React 18 + Vite, Node.js 20 + Express 5, PostgreSQL 16 + Sequelize, JWT, Docker Compose.

## Quick start

Requirements: [Docker Desktop](https://www.docker.com/products/docker-desktop/).

```bash
git clone https://github.com/NursatSakyshev/WebHW3.git
cd WebHW3
docker compose up --build
```

| Service    | URL                                            |
|------------|------------------------------------------------|
| Frontend   | http://localhost:3000                          |
| API        | http://localhost:8080                          |
| PostgreSQL | internal only, `db:5432` on the Compose network |

On first start the API creates the tables and fills them with sample data.
All seeded users have the password **`password123`**: `alice`, `bob`, `chris`,
`dana`, `erlan`, `fiona`, `george`, `hana`, `ivan`, `julia`.

```bash
docker compose down        # stop, keep data
docker compose down -v     # stop and delete data (seed runs again on next start)
```

If you ran an earlier version of this project, run `docker compose down -v` once
so the new tables are created.

## Configuration

Defaults are in [compose.yaml](compose.yaml). To change them, copy `.env.example` to `.env`.

| Variable         | Default                   |
|------------------|---------------------------|
| `APP_PORT`       | `8080`                    |
| `FRONTEND_PORT`  | `3000`                    |
| `DB_USER`        | `tasks_user`              |
| `DB_PASSWORD`    | `tasks_pass`              |
| `DB_NAME`        | `tasks`                   |
| `JWT_SECRET`     | `change-me-in-production` |
| `JWT_EXPIRES_IN` | `1d`                      |

## Data model

| Entity    | Table       | Seed rows |
|-----------|-------------|-----------|
| User      | `users`     | 10        |
| Profile   | `profiles`  | 10        |
| Project   | `projects`  | 10        |
| Task      | `tasks`     | 20        |
| Tag       | `tags`      | 10        |
| Task ↔ Tag | `task_tags` | 31       |

| Relationship        | Type         | Foreign key                       | On delete  |
|---------------------|--------------|-----------------------------------|------------|
| User — Profile      | one-to-one   | `profiles.user_id` (unique)       | `CASCADE`  |
| User → Projects     | one-to-many  | `projects.owner_id`               | `RESTRICT` |
| Project → Tasks     | one-to-many  | `tasks.project_id`                | `CASCADE`  |
| User → Tasks        | one-to-many  | `tasks.assignee_id`               | `SET NULL` |
| Task ↔ Tag          | many-to-many | `task_tags.task_id`, `task_tags.tag_id` | `CASCADE` |

## Authentication

1. `POST /api/auth/signup` or `POST /api/auth/login` returns `{ token, user }`.
2. Send the token in the header `Authorization: Bearer <token>`.

All `GET` endpoints except `/api/me/*` are public. `POST`, `PUT`, `PATCH` and
`DELETE` require a token. Only the owner of a project can change the project and
its tasks (`403` otherwise). The assignee of a task can change only its `status`
with `PATCH /api/tasks/{id}`.

## Endpoints

| Method | URL                         | Auth | Description                          |
|--------|-----------------------------|------|--------------------------------------|
| POST   | `/api/auth/signup`          |      | Create an account, returns JWT       |
| POST   | `/api/auth/login`           |      | Log in with username and password    |
| GET    | `/api/me`                   | ✓    | Current user with profile            |
| PATCH  | `/api/me/username`          | ✓    | Change username                      |
| PATCH  | `/api/me/password`          | ✓    | Change password (`currentPassword`, `newPassword`) |
| DELETE | `/api/me`                   | ✓    | Delete account                       |
| GET    | `/api/me/profile`           | ✓    | Current user's profile               |
| PUT    | `/api/me/profile`           | ✓    | Replace profile                      |
| PATCH  | `/api/me/profile`           | ✓    | Update profile                       |
| GET    | `/api/users`                |      | List users                           |
| GET    | `/api/users/{id}`           |      | User with profile and projects       |
| GET    | `/api/users/{id}/profile`   |      | User's profile                       |
| GET    | `/api/users/{id}/projects`  |      | Projects owned by user               |
| GET    | `/api/users/{id}/tasks`     |      | Tasks assigned to user               |
| GET    | `/api/projects`             |      | List projects                        |
| GET    | `/api/projects/{id}`        |      | Project with owner and tasks         |
| GET    | `/api/projects/{id}/tasks`  |      | Tasks of a project with tags         |
| POST   | `/api/projects`             | ✓    | Create project (owner = current user)|
| PUT    | `/api/projects/{id}`        | ✓    | Replace project                      |
| PATCH  | `/api/projects/{id}`        | ✓    | Update project                       |
| DELETE | `/api/projects/{id}`        | ✓    | Delete project and its tasks         |
| GET    | `/api/tasks`                |      | List tasks                           |
| GET    | `/api/tasks/{id}`           |      | Task with project, assignee, tags    |
| POST   | `/api/tasks`                | ✓    | Create task (`tagIds` sets tags)     |
| PUT    | `/api/tasks/{id}`           | ✓    | Replace task                         |
| PATCH  | `/api/tasks/{id}`           | ✓    | Update task                          |
| DELETE | `/api/tasks/{id}`           | ✓    | Delete task                          |
| GET    | `/api/tags`                 |      | List tags                            |
| GET    | `/api/tags/{id}`            |      | Tag with its tasks                   |
| POST   | `/api/tags`                 | ✓    | Create tag                           |
| PUT    | `/api/tags/{id}`            | ✓    | Replace tag                          |
| PATCH  | `/api/tags/{id}`            | ✓    | Update tag                           |
| DELETE | `/api/tags/{id}`            | ✓    | Delete tag                           |

Errors are returned as `{ "error": "...", "details": [...] }` with status codes
`400`, `401`, `403`, `404` or `409`.

## Frontend

| Route          | Access    | Description                                            |
|----------------|-----------|--------------------------------------------------------|
| `/`            | public    | All projects                                           |
| `/login`       | public    | Log in                                                 |
| `/signup`      | public    | Sign up                                                |
| `/profile`     | protected | User info, change username, change password, edit profile |
| `/my-projects` | protected | Tasks assigned to me (change status); create, edit, delete own projects and their tasks with tags |

The JWT is stored in `localStorage` and sent with every request. When the API
returns `401`, the user is logged out and redirected to `/login`. Every page
shows loading states and API error messages.

## Postman collection

[postman/Task-Tracker-API.postman_collection.json](postman/Task-Tracker-API.postman_collection.json)

1. In Postman click **Import** and select the file.
2. Start the app with `docker compose up --build`.
3. Click **Run** on the collection.

The **Signup** request saves the JWT into the `token` collection variable, and
the collection uses it as Bearer auth. Create requests save new ids into
variables. Each request has tests, and the collection can be run many times.

From the terminal:

```bash
npx newman run postman/Task-Tracker-API.postman_collection.json
```

## Local development without Docker for the frontend

```bash
docker compose up db api
cd frontend
npm install
npm run dev
```

Vite runs at http://localhost:5173 and proxies `/api` to http://localhost:8080.

## Project structure

```
├── compose.yaml
├── .env.example
├── postman/
├── backend/
│   ├── Dockerfile
│   └── src/
│       ├── server.js, app.js, config.js, db.js, seed.js
│       ├── models/        User, Profile, Project, Task, Tag, associations
│       ├── routes/        auth, me, users, projects, tasks, tags
│       ├── middleware/    auth (JWT), validation, errors, logging
│       └── validators/
└── frontend/
    ├── Dockerfile, nginx.conf
    └── src/
        ├── api.js, AuthContext.jsx, useAction.js, App.jsx
        ├── components/    ProtectedRoute, ProjectForm, TaskForm, Alert
        └── pages/         Projects, Login, Signup, Profile, MyProjects
```

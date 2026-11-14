# Task Tracker API — Endpoint Reference

Base URL: `http://localhost:8080`

All request and response bodies are JSON. Requests with a body must send
`Content-Type: application/json`.

## Contents

- [Data models](#data-models)
- [Errors](#errors)
- [Users](#users) — 7 endpoints
- [Projects](#projects) — 7 endpoints
- [Tasks](#tasks) — 4 endpoints
- [Health](#health)

| #  | Method | URL                          | Description                         |
|----|--------|------------------------------|-------------------------------------|
| 1  | GET    | `/api/users`                 | List users                          |
| 2  | GET    | `/api/users/{id}`            | Get a user with owned projects      |
| 3  | POST   | `/api/users`                 | Create a user                       |
| 4  | PATCH  | `/api/users/{id}`            | Update a user                       |
| 5  | DELETE | `/api/users/{id}`            | Delete a user                       |
| 6  | GET    | `/api/users/{id}/projects`   | Projects owned by a user            |
| 7  | GET    | `/api/users/{id}/tasks`      | Tasks assigned to a user            |
| 8  | GET    | `/api/projects`              | List projects                       |
| 9  | GET    | `/api/projects/{id}`         | Get a project with owner and tasks  |
| 10 | POST   | `/api/projects`              | Create a project                    |
| 11 | PATCH  | `/api/projects/{id}`         | Update a project                    |
| 12 | DELETE | `/api/projects/{id}`         | Delete a project and its tasks      |
| 13 | GET    | `/api/projects/{id}/tasks`   | Tasks of a project                  |
| 14 | POST   | `/api/projects/{id}/tasks`   | Create a task in a project          |
| 15 | GET    | `/api/tasks`                 | List tasks                          |
| 16 | GET    | `/api/tasks/{id}`            | Get a task with project and assignee|
| 17 | PATCH  | `/api/tasks/{id}`            | Update a task                       |
| 18 | DELETE | `/api/tasks/{id}`            | Delete a task                       |
| —  | GET    | `/health`                    | API and database status             |

---

## Data models

```
User 1 ──────< Project        a user owns many projects          (projects.owner_id)
Project 1 ───< Task           a project has many tasks           (tasks.project_id)
User 1 ──────< Task           a user is assigned many tasks      (tasks.assignee_id)
```

### User

| Field       | Type   | Rules                                          |
|-------------|--------|------------------------------------------------|
| `id`        | int    | read-only                                      |
| `name`      | string | **required**, 1–100 characters                 |
| `email`     | string | **required**, valid email, unique (stored lowercase) |
| `role`      | string | `admin` or `member`, default `member`          |
| `createdAt` | string | read-only, ISO 8601                            |
| `updatedAt` | string | read-only, ISO 8601                            |

### Project

| Field         | Type          | Rules                                         |
|---------------|---------------|-----------------------------------------------|
| `id`          | int           | read-only                                     |
| `name`        | string        | **required**, 1–120 characters                |
| `description` | string / null | optional                                      |
| `status`      | string        | `active` or `archived`, default `active`      |
| `ownerId`     | int           | **required**, id of an existing user          |
| `createdAt`, `updatedAt` | string | read-only                            |

### Task

| Field         | Type          | Rules                                              |
|---------------|---------------|----------------------------------------------------|
| `id`          | int           | read-only                                          |
| `title`       | string        | **required**, 1–200 characters                     |
| `description` | string / null | optional                                           |
| `status`      | string        | `todo`, `in_progress`, `done`; default `todo`      |
| `priority`    | string        | `low`, `medium`, `high`; default `medium`          |
| `dueDate`     | string / null | date `YYYY-MM-DD`                                  |
| `projectId`   | int           | id of an existing project (from the URL on create) |
| `assigneeId`  | int / null    | id of an existing user, or `null` for unassigned   |
| `createdAt`, `updatedAt` | string | read-only                                 |

### Delete rules

| Deleted  | Effect on related data                                              |
|----------|---------------------------------------------------------------------|
| User     | `409` if the user owns projects. Assigned tasks become unassigned. |
| Project  | All tasks of the project are deleted too (cascade).                |
| Task     | Nothing else changes.                                               |

---

## Errors

Every error has an `error` message. Validation errors also list every problem
in `details`.

```json
{
  "error": "Validation failed",
  "details": ["email must be a valid email address", "role must be one of: admin, member"]
}
```

| Status | When                                                                         |
|--------|------------------------------------------------------------------------------|
| `400`  | invalid JSON, invalid/unknown/missing fields, invalid query parameter, invalid `{id}`, reference to a non-existent user or project |
| `404`  | resource or route not found                                                  |
| `409`  | duplicate email, or deleting a user who still owns projects                  |
| `500`  | unexpected server error                                                      |
| `503`  | `/health` only: database is not reachable                                    |

`{id}` in a URL must be a positive integer, otherwise the response is `400`:

```json
{ "error": "id must be a positive integer" }
```

Unknown fields in a body are rejected:

```json
{ "error": "Validation failed", "details": ["unknown field: age"] }
```

---

## Users

### 1. GET /api/users

Returns all users ordered by `id`.

**Response `200`**

```json
[
  {
    "id": 1,
    "name": "Alice Johnson",
    "email": "alice@example.com",
    "role": "admin",
    "createdAt": "2026-11-14T08:35:26.083Z",
    "updatedAt": "2026-11-14T08:35:26.083Z"
  }
]
```

### 2. GET /api/users/{id}

Returns one user with the projects they own.

**Response `200`**

```json
{
  "id": 1,
  "name": "Alice Johnson",
  "email": "alice@example.com",
  "role": "admin",
  "createdAt": "2026-11-14T08:35:26.083Z",
  "updatedAt": "2026-11-14T08:35:26.083Z",
  "projects": [
    { "id": 1, "name": "Company Website", "status": "active" },
    { "id": 2, "name": "Mobile App", "status": "active" }
  ]
}
```

**Errors:** `400` invalid id, `404` user not found.

### 3. POST /api/users

**Body**

```json
{ "name": "Dana White", "email": "dana@example.com", "role": "member" }
```

`name` and `email` are required, `role` is optional.

**Response `201`:** the created user. The `Location` header contains `/api/users/{id}`.

**Errors:** `400` validation failed, `409` email already exists.

### 4. PATCH /api/users/{id}

Updates only the fields that are sent (`name`, `email`, `role`). At least one is required.

**Body**

```json
{ "role": "admin" }
```

**Response `200`:** the updated user.

**Errors:** `400` validation failed or invalid id, `404` user not found, `409` email already exists.

### 5. DELETE /api/users/{id}

**Response `204`:** no body. Tasks assigned to the user get `assigneeId: null`.

**Errors:** `400` invalid id, `404` user not found, `409` the user owns projects:

```json
{ "error": "User owns 2 project(s). Delete them or change their owner first." }
```

### 6. GET /api/users/{id}/projects

Projects owned by the user.

**Response `200`**

```json
[
  {
    "id": 1,
    "name": "Company Website",
    "description": "Redesign of the public website",
    "status": "active",
    "ownerId": 1,
    "createdAt": "2026-11-14T08:35:26.088Z",
    "updatedAt": "2026-11-14T08:35:26.088Z"
  }
]
```

**Errors:** `400` invalid id, `404` user not found.

### 7. GET /api/users/{id}/tasks

Tasks assigned to the user, with their project.

**Response `200`**

```json
[
  {
    "id": 2,
    "title": "Build landing page",
    "description": null,
    "status": "in_progress",
    "priority": "high",
    "dueDate": "2026-11-20",
    "projectId": 1,
    "assigneeId": 2,
    "createdAt": "2026-11-14T08:35:26.090Z",
    "updatedAt": "2026-11-14T08:35:26.090Z",
    "project": { "id": 1, "name": "Company Website" }
  }
]
```

**Errors:** `400` invalid id, `404` user not found.

---

## Projects

### 8. GET /api/projects

Returns projects with their owner.

**Query parameters** (optional, can be combined)

| Param     | Values                 |
|-----------|------------------------|
| `status`  | `active`, `archived`   |
| `ownerId` | positive integer       |

Example: `GET /api/projects?status=active&ownerId=1`

**Response `200`**

```json
[
  {
    "id": 1,
    "name": "Company Website",
    "description": "Redesign of the public website",
    "status": "active",
    "ownerId": 1,
    "createdAt": "2026-11-14T08:35:26.088Z",
    "updatedAt": "2026-11-14T08:35:26.088Z",
    "owner": { "id": 1, "name": "Alice Johnson", "email": "alice@example.com" }
  }
]
```

**Errors:** `400` invalid query parameter.

### 9. GET /api/projects/{id}

Returns one project with its owner and tasks.

**Response `200`**

```json
{
  "id": 1,
  "name": "Company Website",
  "description": "Redesign of the public website",
  "status": "active",
  "ownerId": 1,
  "createdAt": "2026-11-14T08:35:26.088Z",
  "updatedAt": "2026-11-14T08:35:26.088Z",
  "owner": { "id": 1, "name": "Alice Johnson", "email": "alice@example.com" },
  "tasks": [
    { "id": 1, "title": "Create wireframes", "status": "done", "priority": "high", "dueDate": "2026-10-01", "assigneeId": 3 }
  ]
}
```

**Errors:** `400` invalid id, `404` project not found.

### 10. POST /api/projects

**Body**

```json
{
  "name": "API v2",
  "description": "New version of the public API",
  "ownerId": 1
}
```

`name` and `ownerId` are required. `ownerId` must be an existing user.

**Response `201`:** the created project. The `Location` header contains `/api/projects/{id}`.

**Errors:** `400` validation failed or owner does not exist:

```json
{ "error": "Validation failed", "details": ["ownerId 999 does not exist"] }
```

### 11. PATCH /api/projects/{id}

Updates any of `name`, `description`, `status`, `ownerId`. At least one is required.

**Body**

```json
{ "status": "archived" }
```

**Response `200`:** the updated project.

**Errors:** `400` validation failed or invalid id, `404` project not found.

### 12. DELETE /api/projects/{id}

Deletes the project **and all its tasks**.

**Response `204`:** no body.

**Errors:** `400` invalid id, `404` project not found.

### 13. GET /api/projects/{id}/tasks

Tasks of one project, with the assignee.

**Query parameters** (optional)

| Param      | Values                         |
|------------|--------------------------------|
| `status`   | `todo`, `in_progress`, `done`  |
| `priority` | `low`, `medium`, `high`        |

Example: `GET /api/projects/2/tasks?status=todo`

**Response `200`**

```json
[
  {
    "id": 5,
    "title": "Implement push notifications",
    "description": null,
    "status": "todo",
    "priority": "high",
    "dueDate": "2026-12-10",
    "projectId": 2,
    "assigneeId": 2,
    "createdAt": "2026-11-14T08:35:26.090Z",
    "updatedAt": "2026-11-14T08:35:26.090Z",
    "assignee": { "id": 2, "name": "Bob Smith" }
  }
]
```

**Errors:** `400` invalid id or query parameter, `404` project not found.

### 14. POST /api/projects/{id}/tasks

Creates a task in the project from the URL.

**Body**

```json
{
  "title": "Write documentation",
  "description": "Describe all endpoints",
  "priority": "high",
  "dueDate": "2026-12-01",
  "assigneeId": 2
}
```

Only `title` is required. `assigneeId` must be an existing user or `null`.

**Response `201`:** the created task. The `Location` header contains `/api/tasks/{id}`.

**Errors:** `400` validation failed or assignee does not exist, `404` project not found.

---

## Tasks

### 15. GET /api/tasks

All tasks with their project and assignee.

**Query parameters** (optional, can be combined)

| Param        | Values                         |
|--------------|--------------------------------|
| `status`     | `todo`, `in_progress`, `done`  |
| `priority`   | `low`, `medium`, `high`        |
| `projectId`  | positive integer               |
| `assigneeId` | positive integer               |

Example: `GET /api/tasks?priority=high&assigneeId=2`

**Response `200`**

```json
[
  {
    "id": 2,
    "title": "Build landing page",
    "description": null,
    "status": "in_progress",
    "priority": "high",
    "dueDate": "2026-11-20",
    "projectId": 1,
    "assigneeId": 2,
    "createdAt": "2026-11-14T08:35:26.090Z",
    "updatedAt": "2026-11-14T08:35:26.090Z",
    "project": { "id": 1, "name": "Company Website" },
    "assignee": { "id": 2, "name": "Bob Smith", "email": "bob@example.com" }
  }
]
```

**Errors:** `400` invalid query parameter.

### 16. GET /api/tasks/{id}

**Response `200`:** one task in the same format as in the list.

**Errors:** `400` invalid id, `404` task not found.

### 17. PATCH /api/tasks/{id}

Updates any of `title`, `description`, `status`, `priority`, `dueDate`,
`assigneeId`, `projectId`. At least one is required. Send `"assigneeId": null`
to unassign the task, or a new `projectId` to move it to another project.

**Body**

```json
{ "status": "done", "assigneeId": null }
```

**Response `200`:** the updated task with `project` and `assignee`.

**Errors:** `400` validation failed, invalid id, or referenced user/project does
not exist; `404` task not found.

### 18. DELETE /api/tasks/{id}

**Response `204`:** no body.

**Errors:** `400` invalid id, `404` task not found.

---

## Health

### GET /health

**Response `200`**

```json
{ "status": "ok", "database": "connected" }
```

**Response `503`**

```json
{ "status": "error", "database": "disconnected" }
```

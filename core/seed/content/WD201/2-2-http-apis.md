---
module: Interactivity
title: HTTP and REST APIs
kind: reading
minutes: 20
---
# HTTP and REST APIs

The web runs on **HTTP**: a client sends a request, a server sends a response.

| Method | Typical use | Example |
|---|---|---|
| `GET` | read | `GET /api/courses/12` |
| `POST` | create | `POST /api/courses` |
| `PUT` / `PATCH` | update | `PUT /api/courses/12` |
| `DELETE` | remove | `DELETE /api/courses/12` |

## Status codes

- `200 OK`, `201 Created`: success.
- `400 Bad Request`: the input is invalid.
- `401 Unauthorized`: not signed in. `403 Forbidden`: signed in but not allowed.
- `404 Not Found`, `409 Conflict` (for example, already enrolled).
- `500 Internal Server Error`: a bug on the server.

## Authentication with tokens

After sign-in, many APIs return a **JSON Web Token (JWT)**. The client sends it with every request:

```
Authorization: Bearer eyJhbGciOi...
```

The server checks the token's signature and expiry on every request, and must **still check permissions**: a valid student token must not be able to mark assignments.

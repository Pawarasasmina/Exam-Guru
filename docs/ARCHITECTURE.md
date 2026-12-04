# Architecture

Independent React/Vite frontend and Express 5 API using JavaScript ES modules. Axios sends credentialed requests and a required custom header; TanStack Query owns server state. React Router splits the admin bundle. i18next stores only the language preference in local storage; authentication tokens remain HttpOnly.

API composition accepts an injected authentication service for deterministic HTTP tests. Services own authentication logic; middleware owns session and role enforcement. Mongoose persists administrators. Startup validates configuration, connects MongoDB before listening, and shuts down gracefully.

Write requests require an exact configured Origin plus X-Exam-Guru: 1; CORS permits only that frontend. Production cookies are secure, HttpOnly and SameSite=Lax. JWTs use HS256 with issuer/audience verification. Every authenticated request reloads active status, role, and session version. Logout increments sessionVersion, invalidating all existing administrator sessions. Rate limiting currently uses process memory; multi-instance production needs a shared persistent store or gateway enforcement before launch.

Planned: examination/category/paper services; immutable published snapshots; owned guest attempts; atomic revisions/finalization; deterministic marking; indexed leaderboard aggregation. Do not implement business rules solely in the browser.

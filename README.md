# Exam Guru

Prepare smarter. Achieve more.

An in-progress, free Sri Lankan competitive examination preparation platform. The foundation, administrator authentication, and initial examination/category management and public discovery are implemented. The full platform is **not complete**; see [progress](docs/PROGRESS.md). The full supplied specification is preserved in [MASTER_PROMPT.md](docs/MASTER_PROMPT.md).

## Requirements and setup

Node.js 24.15+, npm, a MongoDB Atlas database, and optionally Cloudinary for the future media phase.

Run `npm install` in the root, `frontend`, and `backend` directories. On Windows PowerShell with script execution restricted, use `npm.cmd`.

Copy `backend/.env.example` to `backend/.env` and `frontend/.env.example` to `frontend/.env`. Never commit these files. Set `MONGODB_URI` to your Atlas connection string. In Atlas, create a database user with access only to this application's database, configure network access for the backend host, and use the database name in the URI. Generate two independent secrets with `node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"` for JWT_SECRET and GUEST_SESSION_SECRET. The backend rejects missing or unsafe essential configuration and does not start without MongoDB.

Cloudinary is not integrated yet. Reserve the Cloudinary variables for the media implementation; do not put API secrets in frontend variables.

## Initial administrator

Set INITIAL_ADMIN_EMAIL and INITIAL_ADMIN_PASSWORD (14–128 characters) in the backend environment. From `backend`, run `npm run admin:create`. Existing accounts are never overwritten. Remove the initial password from the environment afterward. There is no public administrator registration.

## Commands

From root, `npm run dev:backend` starts the API on port 5000; in a second terminal, `npm run dev:frontend` starts Vite on port 5173. Visit `/admin` to sign in. Both applications also run independently with their own `npm run dev` commands.

`npm test` runs API/service and interface tests. `npm run test:e2e` runs Playwright using installed Microsoft Edge; configure a different browser channel on other systems. `npm run lint` runs ESLint. `npm run build` builds the frontend. `npm run format` applies Prettier. Backend production command: `npm start` from `backend`.

## Testing and deployment

Tests currently use an injected administrator repository; they do not verify live MongoDB persistence. No demo-data seed or examination engine exists yet. See [testing](docs/TESTING_CHECKLIST.md), [deployment](docs/DEPLOYMENT.md), and [implementation plan](docs/IMPLEMENTATION_PLAN.md).

No external resources have been deployed. Local development uses HTTP cookies; production requires HTTPS with same-site custom domains or a reverse proxy. Different provider domains require additional cookie and CSRF decisions before launch.

## Shared paper categories

On Admin → Paper categories, manage the reusable category library at the top. In the assignment section below, choose an exam type, check its categories and save. Categories can be reused across exams. Existing categories and their original assignments are converted automatically on backend startup, preserving IDs/content/paper links. The configured database remains unchanged apart from additive assignment fields. You can repeat the preservation check from backend with `npm run categories:migrate`. Atlas transactions are required for assignment saves and paper creation (local MongoDB must run as a replica set). Categories containing papers cannot be unassigned.

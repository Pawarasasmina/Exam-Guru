# Exam Guru

Prepare smarter. Achieve more.

A JavaScript MERN examination preparation platform for Sri Lanka. The core admin-to-candidate workflow is implemented: exam types, shared category assignments, paper drafts, question builder and bank, immutable publication, secure guest attempts, server timing, backend marking, results/review, leaderboards and moderation. Supporting admin screens provide analytics, media uploads, accounts, platform settings, audit history and CSV attempt export.

This is a working development build, not a claim that every original production acceptance criterion is complete. See [progress](docs/PROGRESS.md), [workflow](docs/WORKFLOW.md) and [full requirements](docs/MASTER_PROMPT.md).

## Setup

Use Node.js 24.15+ and npm. Install dependencies in the root, frontend and backend directories with `npm ci`. Windows PowerShell may require `npm.cmd`.

Create frontend/.env and backend/.env from their .env.example files only if they do not already exist. Preserve existing credentials. Set MONGODB_URI to an Atlas/replica-set database, FRONTEND_URL to http://localhost:5173 for development, and independent JWT_SECRET/GUEST_SESSION_SECRET values of at least 32 characters. Generate a secret with `node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"`. Do not paste credentials into chat or commit environment files.

Atlas setup: create a database user, choose a database in the URI, and allow the backend host through the network allowlist. Transactions are required for assignment changes, paper creation/publication and attempts. Local MongoDB must run as a replica set.

For uploads, configure CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY and CLOUDINARY_API_SECRET in backend/.env. Uploads support PNG/JPEG/WebP up to 5 MB, validate signatures and resize through Cloudinary. Without credentials the media page explains the limitation and existing HTTPS image URLs still work. Cloudinary integration is implemented but a real upload has not been verified in this session.

## Administrator

Set INITIAL_ADMIN_EMAIL and INITIAL_ADMIN_PASSWORD (14–128 characters), then run `npm run admin:create` from backend. Existing accounts are not overwritten. Remove the initial password afterward. There is no public administrator registration. Super Admins can create additional administrators through the dashboard.

## Run

From the project root, start `npm run dev:backend` and `npm run dev:frontend` in separate terminals. Backend defaults to port 5000; frontend to 5173. Visit http://localhost:5173/admin or http://localhost:5173/examinations. Both applications are independently runnable with their own `npm run dev`. Production backend command: `npm start` from backend. Frontend production command: `npm run build` from frontend.

## Workflow

Admin → Examination papers → Build examination → settings/instructions → questions → preview → publish. Publication requires a published exam type and an assigned published category. Questions support single/multiple MCQ, accepted short answers, numerical tolerance, images, marks and explanations. Import question JSON or copy snapshots from the question bank. Draft changes never alter existing published versions or historical results.

Candidates discover exam type → category → published paper, read instructions, enter a nickname, separately opt into rankings, and begin. The server starts the timer. Answers autosave, recover after refresh/reconnection, and finalize manually or at timeout. Results and answer disclosure follow the published configuration. See [WORKFLOW.md](docs/WORKFLOW.md).

## Samples and data preservation

The existing two exam types and shared category assignments were preserved. Twelve sample paper drafts were populated with five original questions each (60 questions), English/Sinhala variants. They remain unpublished so an administrator can review them first. They are not official past-paper questions.

Backend commands:

- `npm run seed:sample-papers -- --dry-run`: preview two new sample metadata drafts per active assigned exam/category pair.
- `npm run seed:sample-papers`: add missing sample drafts without overwriting papers.
- `npm run seed:sample-questions`: fill only empty recognized sample drafts; authored questions are skipped.
- `npm run categories:migrate`: repeatable category assignment preservation check.
- `npm run categories:verify`: verify assignment transactions with an intentional rollback.

Startup adds missing legacy draft/assignment fields and replaces the old category-only paper slug index with an exam/category/slug index. It never resets user collections. Use model collection names in migrations: Mongoose retains the existing singular `paper` collection.

## Verification

Root commands: `npm test`, `npm run lint`, `npm run build`, `npm run test:e2e`. Browser tests use installed Microsoft Edge; adjust the channel in playwright.config.js on other systems. Browser HTTP fixtures exercise UI behavior without changing user data.

From backend, `npm run verify:exam-flow` performs real API/database checks in a randomly named isolated `exam_guru_verify_*` database and removes only that temporary database afterward. The database user must permit temporary database creation. Optionally set VERIFY_MONGODB_URI to a separate test-cluster URI. This does not reset the configured application database. A forced timeout can leave a temporary database for manual cleanup; the script logs that condition.

## Deployment and current limits

See [DEPLOYMENT.md](docs/DEPLOYMENT.md). Use an always-on backend for expiration sweeps. Current secure SameSite=Lax cookies require same-site custom domains or an API reverse proxy for production. Configure TRUST_PROXY only for your known hosting proxy chain. Rate limiting is process-local.

Remaining release work includes complete secondary-screen Sinhala translations, CSV/Excel question import, additional discovery filters and analytics, operational backup/retention policies, durable audit guarantees and broader accessibility/load testing. Question import currently supports JSON; attempt export supports CSV. Guest session cookies expire after 90 days, but automatic attempt-record deletion is not enabled. No deployment or paid resource was created.

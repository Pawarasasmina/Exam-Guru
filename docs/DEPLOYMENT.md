# Deployment preparation

No deployment has been performed and no paid resources were created.

Frontend Vercel: root frontend, `npm ci`, `npm run build`, output dist. SPA rewrites are in frontend/vercel.json. Configure VITE_API_BASE_URL at build time. Static metadata, robots rules and per-page canonical/Open Graph metadata are included. Proxy the API sitemap endpoint /api/v1/sitemap.xml to a public sitemap URL and submit that actual hosted URL after deployment.

Backend Render/compatible always-on Node service: root backend, `npm ci`, `npm start`, health /api/v1/health. Use Node 24.15+, NODE_ENV=production, valid Atlas replica-set credentials/network permissions, independent strong JWT/guest secrets and an exact HTTPS FRONTEND_URL. The server initializes indexes and safe legacy revisions before listening. Expired attempts finalize through a periodic persisted-deadline sweep and lazy access; use an always-on backend.

Configure Cloudinary variables only in backend environment. Never expose secrets through VITE variables. Keep initial administrator password only for account creation and remove it afterward. Do not commit .env files or backup copies.

Prefer same-site frontend/API custom domains or a reverse proxy. Current Secure/HttpOnly/SameSite=Lax cookies intentionally do not support unrelated third-party hosting domains. Do not switch cookie settings without retaining origin/header CSRF validation and testing browser cookie restrictions. TRUST_PROXY defaults to 0; set only the known number of trusted proxy hops for the actual deployment, rather than trusting arbitrary forwarded headers.

Transactions are required. Startup adds missing guest/category/paper revision state and replaces the old category-only slug index with the correct exam/category/slug unique index after creating the replacement. Existing IDs/content remain intact. Mongoose Paper uses the existing singular paper collection; migrations reference the model collection.

Before launch: configure/test real uploads; complete remaining translations/import/filter requirements; verify production cookies, accessibility and load; establish backup, retention and durable audit policies. Rate limiting is process-local, audit writes are post-response with failure logging, and attempt-record retention is not automated. These are documented release limits, not completed production guarantees. See IMPLEMENTATION_PLAN.md.

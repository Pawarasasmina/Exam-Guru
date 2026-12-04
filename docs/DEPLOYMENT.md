# Deployment preparation

No deployment has been performed. Frontend: Vercel root `frontend`, install `npm ci`, build `npm run build`, output `dist`; SPA rewrites provided in vercel.json. Configure VITE_API_BASE_URL at build time. Backend: always-on Render Node service rooted at `backend`, `npm ci`, `npm start`, health path `/api/v1/health`.

Configure MongoDB Atlas credentials and network allowlist, independent strong JWT and guest secrets, NODE_ENV=production and the exact HTTPS FRONTEND_URL. Supply Cloudinary credentials only when the upload implementation is complete. Never place backend secrets in VITE variables.

Prefer frontend/backend subdomains under one owned site or an API reverse proxy. The current SameSite=Lax cookie intentionally does not support unrelated cross-site provider domains. Do not simply switch it to None without testing third-party cookie limitations and retaining strict CSRF origin/header protection. Set trusted proxy configuration explicitly for the actual host before relying on IP rate limits behind a reverse proxy.

Release blockers: unimplemented product phases, no Atlas integration run, no browser QA, process-local rate limiting, no operational retention/backup policy, no examination expiration worker yet. There are no published media endpoints or Cloudinary integration. Do not call this build production-ready.

# Architecture

Independent JavaScript React/Vite frontend and Express ES-module API. MongoDB/Mongoose persists all application state; Atlas/replica-set transactions are essential. Axios uses credentialed requests and X-Exam-Guru: 1. React Router splits public, examination and admin routes; TanStack Query manages server queries. Admin builder and candidate answer recovery use explicit revisions and serialized mutations.

## Authentication and authorization

Administrator passwords use bcrypt; HS256 JWTs verify issuer/audience and are stored in HttpOnly cookies scoped to /api/v1/admin. Every authenticated request checks current active status, role and sessionVersion. Logout/access changes revoke existing sessions. Super Admin manages all areas; Content Manager manages examinations/categories/papers/media/analytics/attempts; Question Editor manages question-bank content and can edit only entries they created. Sensitive super-admin settings, audit and accounts are independently gated server-side.

Guests receive random 256-bit HttpOnly cookie tokens. Only an HMAC-SHA256 token hash is stored in GuestSession. Guest ownership is checked for attempts, results and review. Cookie expiry is 90 days. No nickname authentication, candidate registration or fingerprinting exists. Cookie clearing/device changes can bypass guest limits, which are practice safeguards rather than verified-person restrictions.

All writes require the exact configured frontend Origin and custom header. Production cookies are Secure and SameSite=Lax. Use same-site domains/proxying. Helmet, bounded bodies/uploads, schema validation and process-local rate limiting are enabled. Internal operator filters are marked trusted after validation; mongoose filter sanitization remains enabled. TRUST_PROXY must match the known deployment proxy chain.

## Content and immutable publication

Exam types retain the Examination model/API. Categories are reusable library entries with authoritative examinations assignment arrays; legacy examination remains provenance. Category assignment saves lock the exam revision and use transactions. Paper creation also writes the exam/category to serialize with assignment changes/deletion. Deletion is blocked when papers reference the category.

Paper contains editable metadata, configuration/questions and draftRevision. PaperVersion contains an immutable validated snapshot, question count and maximum marks. Only dedicated publication creates versions. Draft saves and publication reject stale revisions. Published attempts reference one version permanently. Bank questions are copied as snapshots; editing a bank entry never modifies paper versions.

## Examination engine

Guest/paper AttemptGate documents serialize starts, count attempts and hold one active attempt. Attempt stores immutable deadline/version, stable randomized question/option order, owned answers, flags/visited/current state, revisions and finalized result. Transactions lock attempts before saving/navigating/submitting. The server validates option membership, input length and navigation. Answer keys and explanations are never delivered during active attempts; only the current question is delivered.

Frontend time is synchronized with serverNow and expiresAt. The backend rejects late saves and finalizes lazily on access or through a periodic persisted-expiry sweep. Closing the browser never pauses the examination. Finalization is idempotent and concurrent submit requests return the same result. Short-answer matching uses NFC, whitespace normalization and configured English case handling; numerical matching rejects blanks/nonfinite values and uses tolerance. Marks/deductions use two decimal places; displayed percentage/accuracy round to two decimals. Leaderboard order uses final marks, duration, submission time and stable ID.

Leaderboards aggregate finalized consenting non-excluded attempts by immutable version, retaining the best attempt per guest. Public output omits identity/session IDs. Nickname hiding, exclusion/restoration and reason history are separate metadata. Sensitive attempt/review/admin responses use no-store.

## Supporting services and current operational limits

Cloudinary stores validated PNG/JPEG/WebP uploads when configured; no credentials are exposed to the browser. Public platform settings are plain text. Successful administrator writes record audit metadata without request bodies/passwords/tokens. Audit logging currently runs after the response and logs failures; it is not a transactional durable-audit guarantee. Rate limits are process-local; do not scale to multiple instances without coordinating enforcement. Guest sessions expire automatically, while attempt-record retention remains an explicit release decision.

Always-on hosting is required for reliable expiration sweeps. Isolated integration verification uses a unique temporary database with a guarded cleanup; it never resets the configured user database.

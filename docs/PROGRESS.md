# Exam Guru progress

Updated 2026-12-05 (Asia/Colombo). Core end-to-end examination workflow and supporting administration are implemented. This does not mean every original production acceptance criterion is complete; see the remaining release work below and IMPLEMENTATION_PLAN.md. Preserve the working application and existing database.

## Current working flow

Admin exam types → shared categories/assignments → paper details → settings/instructions → question builder/bank/JSON import → preview → immutable publication. Candidate discovery → instructions/nickname/separate leaderboard consent → owned timed attempt → autosave/recovery/navigation → backend finalization → results/review/sharing/retry → version-isolated leaderboard.

## Implemented

- JavaScript MERN, independent React/Vite and Express applications, validated environment, Atlas transactions, startup readiness/indexes and graceful shutdown.
- Bcrypt/JWT HttpOnly administrator authentication, active/session-version checks, logout revocation, roles, origin/header CSRF protection, limits and safe errors/logging.
- Shared category library, independent exam assignments, guarded category deletion, localized metadata editing and actual public discovery. Existing IDs/content/assignments preserved.
- Paper metadata and three-step builder: settings/instructions, question editor, preview/publication. Single/multiple MCQ, deterministic short answer and numerical tolerance; images, correct options, accepted answers, marks/deductions, explanations, reorder/duplicate/remove, JSON import/template, question-bank snapshots and debounced draft save with revisions.
- Immutable PaperVersion snapshots and dedicated validated publishing. Historical attempts/results retain their original key/configuration. No general version update API.
- Secure random guest cookie/HMAC session hash, guest/paper start gate, duplicate/concurrent start recovery, attempt limits/cooldown, nullable future user, stable randomization and ownership checks.
- Server deadlines and synchronized UI, persisted expiration sweep, late-answer rejection, current-question delivery, server navigation/flagging/skipping restrictions, answer revisions, serialized saves, local buffer and refresh/reconnection recovery. Timer never pauses when browser closes.
- Atomic idempotent manual/timeout marking; Unicode/case/whitespace matching, exact multiple sets, safe numerical tolerance, negative marks/zero floor, two-decimal score policy, statistics/pass threshold. Review keys/explanations are omitted when disabled.
- Results, score ring, filtered review, safe text sharing, policy-aware retry, top-ten best consenting guest attempt per version, stable rank/own rank, moderation reasons/history and hidden nicknames/exclusion/restoration.
- Actual attempt administration and formula-safe CSV export; real all-time analytics and period trend charts; reusable question bank; Cloudinary image validation/upload/library; super-admin account creation/deactivation, plain-text settings and successful-write audit history.
- Public homepage uses real exam records; discovery/paper/leaderboard directory, about/privacy/terms, page titles/canonical/Open Graph metadata, robots and API sitemap. Lazy route splitting reduces initial main chunk (approximately 355 KB uncompressed in the last observed build before final formatting).
- Responsive exam and admin interfaces, mobile modal drawer/navigator, focus handling/reduced motion and an error boundary. Secondary labels still need full localization/accessibility review.

## Existing data and sample setup

Configured database retains Banking Examinations and Government Competitive Examinations with their assigned categories. Twelve previously created sample drafts now contain five original questions each (60 total), English/Sinhala variants. Only recognized empty sample drafts were populated; authored questions were skipped. Repeat setup preserved all 12 and added nothing. They remain unpublished for admin review; no fake attempt results/leaderboards were seeded.

Found and corrected a legacy migration bug: Mongoose uses the existing singular `paper` collection. Migrations now use Paper.collection, initialize missing draft revisions, and replace the narrower category/slug index with a unique exam/category/slug index after creating its replacement. Category IDs, original content and paper references were not reset. Category assignment conversion is additive/idempotent. Actual .env files were not modified; backup-style environment files are ignored.

## Verification so far

- Final full unit/service run passed: 65 backend tests and 7 frontend tests (72 total), including CSV injection, reserved IDs and JSON-import validation.
- Nine browser tests passed using explicit HTTP fixtures, covering sidebar/roles/shared assignment/deletion, scoped paper creation, builder/save/publish, instructions, answer saving, offline/reconnect, refresh, submission/results/review, supporting admin screens and requested mobile widths. Browser fixtures do not constitute live database verification.
- Real database/API verification passed independently in fresh `exam_guru_verify_*` databases with guarded cleanup. Covers login/content/publication, duplicate starts, ownership, key privacy, stale writes, all four marking types, concurrent submission, historical versions, disclosure/navigation/limits, timeout/late saves, stable randomization and closed-browser expiration worker. Also covers question bank/settings/analytics, invalid upload rejection, accounts/deactivation/roles/audit, moderation, export and legacy initialization. Final isolated database/API rerun passed, including concurrent starts/submissions and all supporting API checks.
- Final ESLint and Vite production build passed. A large initial bundle was split by lazily loading the homepage; charts/resources load separately.
- Builder preview and result/review screenshots were visually inspected. Existing user-run dev servers were reused and left running.
- Dependency installations for Cloudinary/Multer/Recharts reported zero vulnerabilities. Real Cloudinary upload remains unverified because credentials are unconfigured. No deployment or paid resources were created.

## Decisions and limitations

SameSite=Lax cookies require same-site deployment or an API proxy; TRUST_PROXY is explicit. Rate limiting is process-local. Audit writes occur after successful responses with failure logging; durable transactional delivery is not guaranteed. Guest sessions expire after 90 days, but attempt-record cleanup is not automated and public privacy text states that. Attempt limits are per browser guest, not verified people.

JSON question import and CSV attempt export are implemented; CSV/Excel question import/row preview is not. Several secondary rules/admin labels remain English. Extra year/difficulty/duration/type discovery filters, richer analytics, media deletion/reference workflows, bulk usability, full shadcn setup, exhaustive accessibility/load/long-session QA and production operations remain release work. Actual Cloudinary credential-based uploading must still be verified.

## Files and next steps

New core areas: backend validators/examination.js; PaperVersion/Attempt/Resources models; paper-builder/attempts/marking/sample-questions/csv services; examination/resources routes; isolated verification and sample-question scripts. Frontend adds PaperBuilder/QuestionEditor, instructions/papers/ExamWorkspace/useAttempt/rules, results/review/leaderboards, AdminAttempts/AdminResources, public highlights/information/metadata/error boundary and examination styles. Tests and project docs were expanded. Existing auth/content/category/sample code was preserved and integrated.

Next session: read AGENTS.md and this log, run checks, and use docs/WORKFLOW.md to verify current behavior. Finish the documented release gaps rather than rebuilding completed workflows. Samples can be reviewed/published through Admin → Examination papers → Build examination. Do not auto-publish user drafts or reset data.

## Final handoff verification

2026-12-05: npm test passed (65 backend + 7 frontend), npm run lint passed, npm run build passed, and all 9 Playwright checks passed. After the final Strict Mode recovery cancellation refinement, the core builder-to-review browser test, lint and build passed again. The isolated real-database workflow script passed, including concurrent starts/submissions, historical marking, review privacy, ranking/moderation, expiration, bank/settings/analytics/accounts/audit/export and legacy migration. Live local health checks returned HTTP 200 for backend and frontend. No external deployment was performed.

Remaining release items are listed above and in IMPLEMENTATION_PLAN.md; do not label the entire original acceptance specification complete. Admins can review and publish the 12 sample drafts through the builder now.

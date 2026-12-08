# Exam Guru progress

Updated 2026-12-05 (Asia/Colombo). Core end-to-end examination workflow and supporting administration are implemented. This does not mean every original production acceptance criterion is complete; see the remaining release work below and IMPLEMENTATION_PLAN.md. Preserve the working application and existing database.

## UI redesign — 2026-12-05

Completed the existing React application redesign without changing routes, API contracts, authentication, backend logic or examination state transitions. Added shared navy, ivory, royal-blue and restrained orange tokens; consistent Plus Jakarta Sans, Inter and Noto Sans Sinhala typography; refined public navigation, buttons, forms, cards, tables, focus states and loading surfaces. Replaced the homepage's purple floating-book art with an editorial study-sheet panel, aligned its headline and copy with the live timed-practice workflow, and kept all homepage discovery API-backed with no invented metrics. Examination cards use the uploaded banking, government and SLAS images from `frontend/public`; the uploaded Exam Guru logo now appears in the shared public, admin and candidate brand. The homepage examination-highlight area alone has a pale blue background to separate it from the ivory page. Existing admin navigation, management screens, candidate question workspace, results and review share the new system and responsive treatment, including the tested mobile drawer and reduced-motion behavior.

No photography assets were present in frontend/public, so no external stock imagery or new dependency was introduced; current uploaded cover images remain supported, and fallback artwork is purpose-built vector iconography. Existing database records, API integrations and environment files were not changed.

Verification: `npm test` passed (65 backend tests + 1 skipped; 10 frontend tests), `npm run lint` passed, `npm run build` passed, and all 9 Playwright end-to-end workflows passed, including mobile widths, admin paper creation, examination completion/recovery/review and language switching. The public homepage was visually checked at desktop and mobile widths. An initial parallel test run hit local server/tooling setup failures; after restoring the locked test binding and running the browser suite serially against the verified frontend server, all checks passed.

## SLAS four-paper publication — 2026-12-05

At the user's explicit request, replaced the old sample drafts with four published SLAS Intelligence Model Papers under existing slas-examination / model-papers: Sinhala papers 1 and 2, English papers 1 and 2. Each uses its source modelPaper grouping in original question order: 50 questions, 100 marks, 90 minutes, 40% pass threshold, zero negative marking. All 100 questions per language are used exactly once across its two papers. Results/review/correct answers and retained explanations are enabled after finalization. These are original practice papers, not official past papers.

Actual inventory contained 12 old sample drafts, not 100 papers. Verified no PaperVersion or Attempt references, saved a local backup to backups/papers-before-slas-1796461544933.json (ignored by Git), then deleted those 12 only after all four replacement papers were published and verified. Exactly four papers now remain; all 200 bank questions, exam types and category assignments are preserved. Existing environments were unchanged. The user explicitly authorized paper publication and draft removal, superseding the earlier instruction to leave samples unpublished.

Added guarded backend/src/scripts/setup-slas-papers.js (default validation-only; --apply performs the requested replacement). Uses assignment-serialized transactional creation, existing publishPaper for immutable versions, exact snapshot/coverage checks, and historical-reference guards. Stops if unexpected authored drafts exist; never overwrites an existing replacement paper. This is a one-time setup command, not an automatic seed/startup action.

Verification: all 73 unit/service tests and ESLint passed. Live public API returned all four published SLAS model papers, each 50 questions/100 marks/5400 seconds. Guarded isolated real-database/API workflow verification passed for answering, marking, ownership, key privacy, review, timeouts, publication/history and supporting administration; temporary verification database was cleaned without adding test attempts to the configured user database. No UI changes in this task, so the production build was not repeated.

## Current working flow

2026-12-05: added the requested “by neuriOx IT” credit to the shared public footer, preserving existing links and disclaimer. Text-only change; no database or environment changes.

2026-12-05: user deployed backend at https://exam-guru-api.onrender.com. Verified /api/v1/health returns ready and /api/v1/examinations returns three existing exam types including SLAS. Updated frontend/vercel.json locally with an /api/:path* reverse proxy to this backend before the SPA fallback, which excludes API/assets paths. Production frontend build passed. These local changes still need pushing and a Vercel deployment; VITE_API_BASE_URL must be /api/v1 and backend FRONTEND_URL must be https://examguru-web.vercel.app. No backend settings or deployed frontend were changed by the agent.

2026-12-05 deployment troubleshooting: live GET https://examguru-web.vercel.app/api/v1/examinations returned HTTP 200 text/html containing index.html, confirming the missing API proxy. Local frontend/vercel.json still contains only the SPA fallback. Requested the public Render URL before configuring its destination; no hosted settings changed. Added frontend API response validation to reject nonempty text/HTML responses so query error states render instead of crashing the homepage; empty 204 responses and Blob exports remain supported. Frontend tests (9), lint and production build passed before the final empty-string compatibility refinement; rechecked afterward. Proxy/backend connectivity and production sessions still require the actual Render URL and redeployment.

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

## SLAS IQ files reviewed before import — 2026-12-05

Reviewed D:/exam-guru-slas-iq-100-en.json (English) and D:/exam-guru-slas-iq-100.json (Sinhala) as data only. Each contains 100 questions: 67 single-answer MCQs labelled mcq and 33 numeric-response short answers, all 2 marks. All 200 pass existing question/publication validators after explicit field mapping; no required question text/options/keys/explanations are missing. No within-language duplicate IDs or exact normalized question text found; cross-language IDs intentionally identify matching translations. All 66 supplied numeric short-answer results match the reviewed calculations. Source modelPaper groups contain 50 questions/100 marks each, but paper creation is outside the requested bank review.

## Approved SLAS question-bank import — 2026-12-05

User approved the recommended mappings and wording corrections. Imported 200 bank entries atomically: 100 English, 100 Sinhala; 134 single MCQs and 66 numerical questions with zero tolerance. All remain editable drafts with 2 marks and zero deductions. Applied only the reviewed wording changes (004 and 020 in both languages, 005 in Sinhala). Original JSON files remain unchanged and their SHA256 values were checked against the review artifact before import. No examination types, categories, papers or published versions were created or replaced.

Added optional source metadata and a unique sparse import key to bank records. Language-specific keys prevent translation collisions; repeat imports skip existing entries and preserve admin edits. A post-import dry run confirmed 200 existing entries, 200 skipped and zero pending/inserts. Original source records, bundle metadata, difficulty/topic tags and solution steps are retained; the Gazette citation remains explicitly unverified. A first insert attempt was rejected by Mongoose before writing because transactional create requires ordered inserts; the corrected ordered transaction inserted all 200 successfully. Import command: backend/src/scripts/import-slas-bank.js; --dry-run performs validation and duplicate checks without writes.

Candidate review already requires a finalized, marked attempt and enabled results/review/correct-answer settings. Active question payloads omit keys and explanations. Added a visible Explanation / Reasoning label and preserved line breaks for imported solution steps. Admins can edit these through Question bank; adding bank questions to papers takes a snapshot and later publication remains explicit.

Validation: npm test passed (66 backend + 7 frontend); npm run lint and npm run build passed. The new import test exercised both user files, conversion counts, bilingual keys, approved corrections, retained reasoning, draft policies and unchanged source objects. This source-file check skips when the user-owned files are unavailable on another machine; existing active-attempt privacy tests also passed. No new browser or isolated database workflow run was required for this small review-label change; prior full workflow verification is recorded above.

Read-only database duplicate check used autoIndex=false/autoCreate=false and did not run connection migrations: existing question bank had 0 entries. No database records were inserted/changed and original files were not edited. Review artifact: docs/import-reviews/slas-iq-100-review.json, with hashes and per-question validation results. Wording review items: 004 (permitted versus actual warehouse entry), Sinhala 005 (clarify neither activity), and 020 (compare against the preceding month shown). User decisions remain numeric matching versus literal short answers, default negativeMarks=0, and wording corrections. Preserve language-separated entries, source/topic/difficulty/provenance, and keep imports draft/editable. Gazette citation/official syllabus alignment was not independently verified. No application code changed; existing validators were executed directly rather than rerunning unrelated application tests.

## Question bank line breaks and stable ordering — 2026-12-08

Fixed saved question-bank card text to preserve newlines and wrap long content. Storage, paper preview, bank picker, candidate workspace and review already preserve question newlines; existing saved text needs no migration. Added an immutable _id tie-breaker to the bank's newest-created-first query so questions sharing a creation timestamp (including imported batches) keep their positions after edits. Paper edits already replace the question in its existing array position.

Validation: npm test passed (66 backend and 10 frontend tests), npm run lint passed, and npm run build passed. No database or environment changes, publication or deployment. Browser verification was not run. Deployment of frontend and backend changes remains required for the hosted application; other documented release gaps remain outstanding.

## Return to saved bank question — 2026-12-08

After a successful question-bank save, refresh the list before closing the editor, then focus and immediately bring the saved card into view on the current page. This prevents returning at an unrelated scroll position after the editor disappears. Archived questions and cards removed by the current search are not targeted. No API, data or environment changes.

Validation: npm.cmd --prefix frontend test passed (10 tests); npm.cmd run lint and npm.cmd run build passed. Used npm.cmd because PowerShell execution policy blocks npm.ps1. Browser verification was not run; deployed frontend still needs updating. Existing release gaps remain outstanding.

# Verification

## Automated unit/service/HTTP tests

Authentication: valid/invalid/deactivated accounts, session privacy, revocation, roles, protected routes, origin/header checks and environment validation. Content: input boundaries, parent publication, shared assignments, stale revisions, deletion/reference guards, sample preservation and correct hierarchy. Examination: publication validation, modes, reserved IDs, deterministic MCQ/multiple/text/Sinhala/numerical matching, tolerance/blanks, negative marks/floors/accuracy/pass thresholds, navigation and active-answer-key redaction. Upload signatures and CSV formula safety are covered. Frontend tests cover public navigation/localization/independence and malformed JSON import handling.

Run root `npm test` and `npm run lint`. See PROGRESS.md for the latest actual counts/results.

## Browser checks

`npm run test:e2e` uses installed Edge and explicit HTTP fixtures for UI behavior. Covers admin pages/roles/mobile drawer keyboard containment, shared category assignment and deletion, correctly scoped paper creation, builder save/preview/publish, candidate instructions/acknowledgement, answer save, offline buffer/reconnect, refresh, submission, result/review, settings, question bank, media configuration state and analytics empty states. Requested viewport widths include 320, 375, 390, 768, 1024 and 1440. Browser fixtures do not themselves prove database persistence.

## Real database/API integration

Backend `npm run verify:exam-flow` uses a fresh random temporary database on the configured or VERIFY_MONGODB_URI cluster. It creates an isolated administrator/content hierarchy, exercises real login, builder/publication, concurrent start/resume, owned access, stale rejection, all marking types, refresh, concurrent submission, historical versions, review disclosure, restricted navigation, timeout/late rejection, attempt limits, randomization recovery and expiration worker. It also verifies question bank, settings, analytics, upload rejection, accounts/deactivation/roles, audit, moderation/ranking, export and legacy migration. Guarded cleanup removes only the random verification database. Existing user data is not reset.

Sample setup in the real application database was separately checked: 12 recognized empty sample drafts received 5 original questions each; a repeat run preserved all 12 and did not overwrite authored questions. They remain unpublished.

## Remaining release verification

Actual Cloudinary upload/deletion/reference lifecycle; all secondary Sinhala labels; full automated accessibility/contrast audit; production cookie/proxy/CORS/SEO behavior; high-load and long-session/multi-tab recovery; memory/large-import limits; operational backups/retention/audit delivery; additional discovery filters and CSV/Excel question imports.

Do not infer passing checks from source inspection. Record executed results and any limitations in PROGRESS.md.

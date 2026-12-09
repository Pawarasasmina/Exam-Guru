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

## Sinhala readability — 2026-12-08

Kept the existing Noto Sans Sinhala font and added shared Sinhala language styling: 0.1em additional word spacing, natural letter spacing, and relaxed text/control line height. Question headings use weight 500. Bank cards/editor, bank picker, paper preview and candidate question/review content now identify Sinhala independently of the interface language, so Sinhala content benefits in the English UI too. No stored question text, keys, publication snapshots or environment files changed.

Validation: npm.cmd --prefix frontend test passed (10 tests), npm.cmd run lint passed, npm.cmd run build passed. Browser/font rendering and mobile visual verification remain outstanding; no deployment performed. Typography cannot supply missing spaces in authored content. Existing release work remains outstanding.

## Sinhala spacing refinement — 2026-12-08

User screenshot showed word gaps were too wide. Reduced additional Sinhala word spacing from 0.1em to 0.04em throughout display and form controls, retaining font weight and line height. Validation: npm.cmd run lint and npm.cmd run build passed. CSS-only change; tests not repeated. Mobile/candidate visual checks and deployment remain outstanding.

## Sinhala responsive workflow verification — 2026-12-08

Verified shared Sinhala typography at 320, 375, 390, 768, 1024 and 1440px in browser checks covering bank cards, question editing, paper preview, candidate workspace and finalized review. Added explicit language attributes to bilingual content-manager inputs and paper-builder custom instruction fields. Found and fixed 320px bank-editor horizontal overflow: shared form action rows now wrap Save/Archive/Cancel buttons. Preserved the approved 0.04em additional word spacing, lighter question headings and newlines.

Added a browser regression covering Sinhala bank multiline save, computed spacing/weight, editor widths, focus and return to the saved card. Extended the builder-to-review browser workflow with Sinhala content and preview/exam/review viewport checks. Updated the existing bank-create HTTP fixture to match the actual API's item response. Earlier runs exposed that outdated fixture, a test locator issue and the actual action-row overflow; corrected them and reran the complete suite successfully.

Actual validation: npm.cmd test passed (66 backend + 10 frontend), final npm.cmd run lint passed, final npm.cmd run build passed, and final npm.cmd run test:e2e -- --workers=1 passed all 10 browser tests. Visually inspected mobile bank and candidate exam screenshots plus desktop builder preview. Browser workflows use isolated HTTP fixtures, not a real database; no configured database, environment, published paper or hosted deployment changed. Physical-device Safari/Chrome and hosted deployment smoke checks remain outstanding, as do the unrelated release gaps documented above. Local screenshots are under ignored test-results/.

## Cloudinary device images, cropping and reuse — 2026-12-08

Replaced primary image-URL fields with a shared device uploader for exam types, categories, paper details, bank/builder question images and MCQ option images. The media library uses the same crop flow. Supports local PNG/JPEG/WebP up to 5 MB, crop preview, wide 16:9/original/square proportions, zoom and horizontal/vertical positioning, replacement/removal, upload progress, cancellation and retry. Covers default to 16:9; question diagrams default to original proportions. Only the cropped, re-encoded image is uploaded, limited to 1800px on its longest side. Existing URLs remain intact unless explicitly replaced or removed; removing a draft reference does not delete shared assets or historical versions. Parent content is saved separately; cover saves are blocked during upload.

Added a paginated authenticated media picker to reuse existing uploads. Media GET/POST explicitly allow super_admin, content_manager and question_editor; other question-editor content-management restrictions remain. Existing server MIME/signature/size, authentication and origin checks remain. Cloudinary keys stay exclusively in backend environment variables; no environment files changed.

Fixed built-in exam artwork incorrectly overriding saved administrator covers. Saved covers now take priority on public discovery/homepage, and uploaded cover frames use the same 16:9 proportions as the crop preview. Content saves invalidate homepage/examination caches. Added English/Sinhala upload/crop controls and wrapping mobile layouts. Updated docs/WORKFLOW.md with the new image flow.

Verification: final npm.cmd test passed (66 backend + 12 frontend), npm.cmd run lint passed, npm.cmd run build passed, and all 12 browser workflows passed. New browser checks cover cover cropping dimensions, invalid types, cancel, failure/retry, preserving existing images, successful content save, original-ratio question/option uploads, reuse without duplicate uploads, and widths 320/390/768/1440px. Mobile crop screenshot visually inspected. Browser API fixtures are distinct from live-storage verification.

Real authenticated Cloudinary upload as a question editor succeeded through the API in an isolated random exam_guru_verify_* database; verified HTTPS response, image dimensions and media persistence. The temporary Cloudinary image was deleted and that database cleaned. Optional rerun command from backend: set VERIFY_CLOUDINARY_UPLOAD=1 and run node src/scripts/verify-exam-flow.js. Also verifies unauthenticated upload rejection and editor image validation. A later broad verification rerun hit its 90-second watchdog; a read-only database inventory afterward found no remaining random verification databases. The configured user database was not modified. No deployment or paid resource provisioning performed; hosted deployment, physical-device checks and unrelated release gaps remain outstanding.

Final follow-up: the additional broad database rerun also reached the watchdog. A fresh read-only inventory again confirmed zero remaining exam_guru_verify_* databases. The earlier successful full API/storage verification and final passing browser/unit/lint/build results stand; repeat broad live-database verification remains outstanding after the last media-library role refinement.

## Student mobile examination experience — 2026-12-08

Focused this change on candidate screens. Mobile exam has a sticky compact timer/header, fixed Previous/Questions/Next-or-Finish controls with bottom safe-area padding, answered count/progress, readable question/answer text and natural image proportions. Long answers wrap in full-width tap targets; selected answers use a blue border/background, letter badge and checkmark in a reserved column so selection does not change wrapping. Native radio/checkbox semantics, keyboard focus and multiple-answer behavior remain. Added explicit choose-one/choose-many guidance, image-only question fallback heading, and Sinhala labels for the touched controls/statuses. Moving between questions closes the navigator, focuses the new question heading and scrolls it below the header. Removed the extra mobile finish link; early submission remains in Questions, with the usual confirmation. No automatic question advancement.

Improved phone touch targets on public navigation, paper choices, start/finish dialogs and result actions; input font sizes prevent automatic iOS text-field zoom. Preserved the approved Sinhala font/word spacing. Server timing, answer revisions, marking, navigation gates, snapshots and database content are unchanged. Updated docs/WORKFLOW.md.

Validation: npm.cmd test passed (66 backend + 12 frontend), final npm.cmd run lint and npm.cmd run build passed. Final browser suite passed all 14 workflows with PLAYWRIGHT_PORT=5187. Added student coverage across 320/375/390/430/768/1024/1440px: long bilingual text/images, stable selected layout, single/multiple selection and deselection, saved-answer recovery after refresh, numerical/text entry, navigation focus, clearing, Sinhala controls, discovery/category/paper browsing and reachable start instructions. Visually inspected mobile selected-answer and start-dialog screenshots in test-results/. Browser checks use HTTP fixtures rather than a live database.

The first browser run reached another application on port 5173 and was stopped; it is not a product failure. Added configurable PLAYWRIGHT_PORT and strict port binding, then verified Exam Guru on its own port without stopping the other application's server. A selection-layout assertion initially measured before web fonts finished loading; it now waits for document.fonts.ready before comparing dimensions, and the final full suite passed. No environment files changed, no deployment performed. Physical Android/iOS keyboard, Safari, screen-reader and hosted smoke checks remain outstanding alongside the existing release gaps.

## English and Sinhala exam/category covers — 2026-12-08

Added optional coverImages.en/si to examination and category schemas and strict HTTPS input validation. Admin create/edit forms now offer independent English and Sinhala upload/crop/library fields alongside the preserved shared cover. Homepage highlights, examination cards and category cards select the current interface language's artwork, falling back to the legacy shared cover, the other language's cover and then existing built-in artwork. Language changes update images immediately. Single-language paper covers remain unchanged. No migration, assignment change, ID replacement, database reset or environment edit is needed; old API updates omitting coverImages preserve saved localized artwork.

Validation: npm.cmd test passed (68 backend + 13 frontend), npm.cmd run lint passed, npm.cmd run build passed, and all 15 browser workflows passed. New tests cover bilingual/HTTPS validation, legacy-update preservation, explicit image clearing, language-switch fallback order, independent exam/category image save/reload and language switching on homepage/discovery/category cards at mobile width. Browser persistence is verified with HTTP fixtures, not a real database; this additive model change was not run against the configured user database. Existing Cloudinary upload path is unchanged and its earlier live verification remains recorded above.

The first targeted browser launch was blocked by Vite's project lock on a separate port. Confirmed the existing server at localhost:5173 was now Exam Guru and reused it successfully without stopping it. No deployment performed; backend and frontend changes need deployment together. Hosted and physical-device smoke checks plus earlier unrelated release gaps remain outstanding. Workflow documentation includes the localized cover fields and fallback order.

## Compact student browsing and mobile menu — 2026-12-09

Replaced the mobile public navigation row with a single-row logo/language/menu header and a native dialog side drawer for Home, Examinations, Leaderboards and About. Includes named toggle/expanded state, explicit Tab/Shift-Tab focus loop, Escape/close controls, native focus return, body scroll lock and automatic closing on navigation or desktop resize. Desktop navigation remains inline.

Exam-type, category and paper browsing pages now use smaller mobile intro spacing and short horizontal thumbnail cards, with readable titles, two-line description summaries and full-width touch actions. Removed redundant brand eyebrow; full examination description remains available through About this examination. Paper list has a concise Question papers heading and compact search/language filters, facts and language badge. No content or localized images were deleted; cards preserve image proportions inside thumbnails. Updated candidate workflow documentation.

Actual validation: npm.cmd test passed (68 backend + 13 frontend), npm.cmd run lint passed, final npm.cmd run build passed, and all 16 browser workflows passed. New browser checks cover header <=80px, menu keyboard containment/Escape/focus return, route/desktop-resize closing, Sinhala controls, no horizontal overflow at 320/375/390/430/768/1440px, cards <250px high and a second choice visible on the phone viewport. Visually inspected mobile exam-type and paper screenshots; corrected the paper-language badge's inherited top/bottom stretch. The first focused test exposed native Shift-Tab briefly leaving dialog controls; the explicit focus loop fixed it and the final suite passed.

Browser tests use HTTP fixtures. No backend/API/database/environment changes or deployment in this task. Physical-device Safari/Android and hosted smoke checks remain outstanding, alongside the previously documented release gaps. Screenshots: ignored test-results/mobile-browse-types.png, mobile-browse-categories.png and mobile-browse-papers.png.

## Image-focused mobile exam/category cards — 2026-12-09

At the user's request, changed mobile exam-type and category discovery cards to feature a full-width 16:9 image above the title, short description and action. All artwork uses contain inside the wide frame to preserve embedded text, including existing built-in images. Kept the compact menu/header and paper-list rows. Desktop layout is unchanged. No stored content, API or environment changes.

Validation: relevant Playwright mobile navigation/browsing and localized-cover workflows both passed (2 tests), npm.cmd run lint passed and npm.cmd run build passed. Updated browsing regression to assert wide full-card images for discovery while retaining compact paper-card checks; existing mobile width and menu checks passed. Visually inspected the updated mobile image-focused screenshot. Unit tests were not repeated for this presentation-only adjustment. Deployment, physical-device checks and earlier release gaps remain outstanding.

## Two-column mobile discovery grid � 2026-12-09

User refined the image-focused layout to two tiles per row. Mobile exam-type and category discovery now uses a two-column grid with 4:3 image areas, complete artwork contained without cropping, full wrapping titles and aligned 44px action buttons. Short descriptions are hidden on these mobile tiles for density; original stored text and expandable examination information remain intact. Paper lists keep their compact row layout. Desktop layout and language-specific image selection are unchanged.

Validation: relevant localized-cover and mobile-browsing Playwright tests passed, including mobile widths, wide image areas and two cards aligned in each row. Extended the browsing fixture to three entries to check the third tile wraps to the next row. Lint and production build passed for the final application styles. Unit tests were not repeated for this CSS/layout adjustment. Updated screenshot visually checked; no data/environment/deployment changes. Physical-device and hosted checks plus prior release gaps remain outstanding. This replaces the preceding single-column image-focused mobile card layout.

## Mobile tile visual polish � 2026-12-09

Polished the existing two-column exam/category tiles with softer rounded borders/shadows, consistent image corners, clearer 15px heading typography, and compact pale-blue Categories/Papers actions with directional arrows. Full titles remain visible and action names include the destination title for assistive technology. Desktop action labels and language-specific images remain supported.

Validation: relevant mobile browsing/navigation and localized-cover browser tests passed (2), npm.cmd run lint passed and npm.cmd run build passed. Visually inspected the refreshed mobile grid screenshot. Unit tests were not repeated for this presentation change. No backend, database, environment or deployment changes. Physical-device/hosted checks and existing release gaps remain outstanding.

## Modern nickname form and efficient leaderboard availability � 2026-12-09

Simplified the candidate start dialog with compact facts, expandable generated/custom instructions, styled nickname and consent controls, and green/red availability icons with polite accessible feedback. Disabled browser spellcheck for nicknames so its spelling underline is not confused with availability. Sinhala/English feedback is supported; invalid inputs are rejected locally. Network failures show neutral feedback rather than a false green tick, and Start can still perform the authoritative check.

Availability waits 700ms after typing stops, reuses normalized case/Unicode/space-equivalent keys, caches recent results for 30 seconds, cancels obsolete HTTP requests, does not poll/refetch on focus and does not retry automatically. Guest initialization is shared with Start so it runs once per page. The POST-only, owned-session availability API returns only a boolean, uses no-store and a 30/minute per-guest limiter, and reads a deterministic indexed nickname claim; no names, guest identifiers or private tokens are added to URLs or responses. Existing application-wide rate limits remain in force; no production load benchmark was performed.

Names are unique among consenting guests within each immutable paper version's leaderboard. The same owned browser session may reuse its name; private attempts are not blocked by a taken name. Availability never reserves a name. The start transaction claims the normalized name through a unique deterministic MongoDB primary key, alongside the existing guest/paper gate and attempt creation, returning 409 for a conflicting owner. Existing active-attempt recovery, attempt limits, navigation and marking remain unchanged.

Added NicknameClaim/NicknameScope models and a per-version lazy initialization transaction. Initialization uses model.collection reads/batched additive upserts for historical consenting names, preserves all legacy owners if historical names already collide, and never edits finalized attempts/results or paper snapshots. Later checks use point lookups rather than repeatedly scanning attempt history. No configured user data or environment files were changed during implementation.

Validation: npm.cmd test passed (71 backend + 13 frontend), npm.cmd run lint passed, npm.cmd run build passed, and the complete browser suite passed all 17 workflows. New browser checks verify debounce/request counts, same-name cache reuse, one guest bootstrap, available/taken/error/invalid states, private opt-out, authoritative start conflict, mobile widths and disabled spellcheck. Visually inspected test-results/nickname-start-mobile.png.

New guarded backend/src/scripts/verify-nicknames.js passed against a random exam_guru_verify_* database: concurrent first availability checks, no reservation during checks, two simultaneous different-guest starts yielding one 201 and one 409, same-owner resume, private duplicate allowance, version isolation, unauthenticated rejection and preservation/reuse of historical duplicate names. Temporary database cleanup completed. Direct file invocation stalled during connection in this environment; the successful invocation from backend was piping an ES-module stdin import: "await import('./src/scripts/verify-nicknames.js');" | node --input-type=module. Earlier interrupted connection attempts left no temporary databases on inspection. Local backend health returned ready.

No deployment performed. Backend and frontend need deployment together. Physical-device, hosted and sustained-load checks remain outstanding, together with prior unrelated release gaps.

## Sinhala interface translation completion � 2026-12-09

Completed Sinhala translations for all generated examination-rule branches shown in the user's screenshots: navigation/flagging, negative marking, attempt limits, cooldowns, result/review disclosure, autosave/offline timing and guest-session limits. Refined existing Sinhala timing/back-navigation wording to retain automatic submission and answer-changing semantics. Start-dialog facts and helper text now translate minutes, marks, MCQs and short answers.

Added shared locale-aware UI copy and applied it across student discovery/instructions/workspace/results/review/leaderboards/footer and administration forms, bank/editor/builder, analytics, media, accounts and audit labels. Translated common API error feedback and provided localized status-based fallback messages without changing server responses. Added Sinhala result-sharing copy, accessibility labels, prompts and a localized unexpected-error recovery screen. Corrected the bank editor's hardcoded English UI flag. Existing English mode remains unchanged. Branding/product/file-format names remain recognizable.

Translations apply only to UI strings. Preserved authored question/answer/nickname/content values, language-specific images, API enum codes and all database/published snapshots. Added explicit stable review-option values so a translated label cannot change the filter's API/state value. Single-language custom platform content and missing authored translations still display their original authored text; they are not machine-translated. No backend/database/environment changes were needed.

Actual validation: npm.cmd test passed (71 backend + 16 frontend tests), full Playwright suite passed all 19 workflows, final frontend tests (16), lint and production build passed after the recovery-screen translation. Added tests for every Sinhala rule branch, live switching, stable enum values, fallback/error translations, mobile Sinhala start facts/rules/feedback and Sinhala bank/analytics UI. Corrected initial test assumptions about the rule count (12) and retained technical format names (PNG/JPEG/WebP/MB); all final checks passed. Visually inspected Sinhala rules and complete start-form screenshots at mobile width. Existing English workflows also passed. API data/privacy and examination logic are unchanged.

No deployment performed. Hosted/physical-device/screen-reader smoke tests and a final native-speaker editorial pass remain recommended release work; other documented release gaps remain outstanding. Workflow documentation describes UI versus authored-content localization.

## Candidate exam workspace visual refinement — 2026-12-10

Refined the candidate's timed exam workspace with a warm paper-like canvas, translucent sticky header and mobile action bar, clearer question/marks hierarchy, more legible answer options and selection states, a higher-contrast timer, and compact progress/navigator cards. Added subtle question-entry and hover motion; existing reduced-motion preferences remain respected. Small-screen spacing includes safe-area padding and a narrow-phone breakpoint. English/Sinhala content, exam state transitions, APIs, timer behavior and navigation rules are unchanged.

Validation: `npm.cmd run lint`, `npm.cmd --prefix frontend test` (16 tests), and `npm.cmd --prefix frontend run build` passed. The existing homepage was opened for a local browser sanity check; no live exam attempt was started, so a candidate-workspace browser screenshot/physical-device review remains outstanding. No backend, database, environment or deployment changes.

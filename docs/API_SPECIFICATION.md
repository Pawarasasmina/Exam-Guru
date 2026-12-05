# REST API v1

Base: /api/v1. JSON errors use `{error}`; validation also returns safe field/message issues. All writes require Origin matching FRONTEND_URL and X-Exam-Guru: 1. Credentials must be enabled. Administrator and attempt/review responses use Cache-Control: no-store. Authentication cookies are HttpOnly; production uses Secure/SameSite=Lax.

## Authentication

| Method | Path               | Behavior                                                                 |
| ------ | ------------------ | ------------------------------------------------------------------------ |
| GET    | /health            | 200 if database ready, otherwise 503                                     |
| POST   | /admin/auth/login  | Email/password → public administrator + JWT cookie                       |
| GET    | /admin/auth/me     | Active administrator session                                             |
| POST   | /admin/auth/logout | Revoke administrator sessions and clear cookie                           |
| POST   | /guest             | Create/reuse owned random guest session cookie, no public identity token |

## Content and assignments

| Method     | Path                                         | Behavior                                                           |
| ---------- | -------------------------------------------- | ------------------------------------------------------------------ |
| GET        | /examinations                                | Published exam types; search/page/limit                            |
| GET        | /examinations/:slug                          | Published localized detail                                         |
| GET        | /categories?examination=:id                  | Published assigned categories beneath published parent             |
| GET/POST   | /admin/examinations                          | Authorized list/create                                             |
| PUT        | /admin/examinations/:id                      | Validated localized metadata update                                |
| GET/POST   | /admin/categories                            | Shared library list/create, optional examination filter            |
| PUT/DELETE | /admin/categories/:id                        | Update or delete unused category; referenced papers block deletion |
| GET/PUT    | /admin/examinations/:id/category-assignments | Read/save `{categoryIds,revision}` atomically                      |
| GET/POST   | /admin/papers                                | Paper list/create; draft metadata and references                   |
| PUT        | /admin/papers/:id                            | Metadata update/archive/unpublish to draft; parents cannot move    |

Lists default to page size 12, max 50, and return items/total/page/pages. Slugs and IDs are validated; conflict 409, invalid input 400, unauthorized 401/403, absent content 404. Existing category assignments and legacy IDs are preserved. Paper slugs are unique within an exam/category combination.

## Builder and publication

| Method   | Path                      | Behavior                                                           |
| -------- | ------------------------- | ------------------------------------------------------------------ |
| GET      | /admin/papers/:id/builder | Metadata, config, questions and current revision                   |
| PUT      | /admin/papers/:id/builder | `{revision,config,questions}` → incremented revision               |
| POST     | /admin/papers/:id/publish | `{revision}` → immutable version/number and new draft revision     |
| GET/POST | /admin/question-bank      | Paginated editable bank; validated question/language/tags/status   |
| PUT      | /admin/question-bank/:id  | Update/archive; Question Editors can modify only their own entries |

Questions support single_mcq, multiple_mcq, short_answer and numerical. See validators/examination.js for exact config/question schemas. Publishing checks complete text/options/keys, accepted answers, marks/mode and published parent assignment. Draft saves permit incomplete content but not invalid types. There is no general PaperVersion update endpoint. JSON file import is client-side parsing followed by normal validated draft save; CSV/Excel question import is not implemented.

## Candidate workflow

| Method | Path                                 | Behavior                                                                        |
| ------ | ------------------------------------ | ------------------------------------------------------------------------------- |
| GET    | /papers?examination=:id&category=:id | Published summaries; page/search/language                                       |
| GET    | /papers/:id                          | Safe version summary/config without questions or keys                           |
| POST   | /papers/:id/attempts                 | `{nickname,acknowledged:true,consent}` → create/resume owned attempt            |
| GET    | /attempts/:id                        | Recover saved state; lazily finalize timeout                                    |
| PATCH  | /attempts/:id                        | `{revision,answer?,flagged?,navigateTo?}`; only current accessible question     |
| POST   | /attempts/:id/submit                 | Idempotent atomic backend marking                                               |
| GET    | /attempts/:id/review                 | Finalized owned review; keys/explanations omitted when disclosure disabled      |
| GET    | /leaderboards                        | Directory of published enabled paper leaderboards                               |
| GET    | /papers/:id/leaderboard?version=:id  | Top 10 best consenting attempt per guest; optional ownRank through guest cookie |
| GET    | /sitemap.xml                         | Published public URLs; proxy this as the frontend sitemap when deploying        |
| GET    | /settings                            | Validated public platform text/contact only                                     |

Active attempts expose only the current question's public fields/options and the candidate's own answers/state. No guest hashes, answer keys or explanations are exposed. Server deadlines, revisions, navigation, limits and cooldowns are authoritative. Late/stale/finalized updates return 409; other guests receive 404. Attempts are comparable only within their original version. Answer text uses NFC/whitespace/case matching; numerical blanks/nonfinite values are never treated as zero. Results are rounded to two decimals and minimum final marks are zero.

## Supporting administration

| Method   | Path                           | Access and behavior                                                                    |
| -------- | ------------------------------ | -------------------------------------------------------------------------------------- |
| GET      | /admin/attempts                | Super Admin/Content Manager; actual candidate history, pagination                      |
| PATCH    | /admin/attempts/:id/moderation | Super Admin; `{excluded,hiddenNickname,reason}`, stores history separately from result |
| GET      | /admin/attempt-export          | Authorized CSV up to 10,000 rows; formula prefixes neutralized; no guest tokens        |
| GET      | /admin/analytics?days=30       | Authorized all-time metrics + date-filtered Sri Lanka activity trend                   |
| GET/POST | /admin/media                   | Authorized list/multipart image upload; Cloudinary required for upload                 |
| GET/PUT  | /admin/settings                | Super Admin; `{value:{contactEmail,about,privacy,terms},revision}`                     |
| GET/POST | /admin/administrators          | Super Admin; list public account fields or create bcrypt account                       |
| PATCH    | /admin/administrators/:id      | Super Admin; active/role change, session revocation and last-admin guard               |
| GET      | /admin/audit-logs              | Super Admin; paginated successful administrative write metadata                        |

Content Managers cannot manage accounts/settings/audit. Question Editors access only the question bank and their own bank edits. Image uploads accept PNG/JPEG/WebP up to 5 MB and verify signature before upload. Missing Cloudinary config returns 503; existing image URLs remain usable. Audit bodies do not include passwords, tokens or request payloads.

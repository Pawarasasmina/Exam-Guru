# REST API v1

Base URL: `/api/v1`. JSON errors use `{error}`; input errors also include safe `{path,message}` issues. Admin responses use Cache-Control: no-store. All writes require exact FRONTEND_URL Origin and X-Exam-Guru: 1. Cookies require credentials enabled.

| Method | Endpoint           | Behavior                                                                                 |
| ------ | ------------------ | ---------------------------------------------------------------------------------------- |
| GET    | /health            | 200 when MongoDB ready; 503 otherwise                                                    |
| POST   | /admin/auth/login  | Email/password, rate-limited; sets HttpOnly session cookie; returns public administrator |
| GET    | /admin/auth/me     | Authenticated active administrator, no password data                                     |
| POST   | /admin/auth/logout | Revokes all administrator sessions and clears cookie; 204                                |
| GET    | /admin/permissions | Super Admin only; role names                                                             |

| GET | /examinations | Published examinations; search, page, limit |
| GET | /examinations/:slug | Published examination detail |
| GET | /categories?examination=:id | Published categories beneath a published parent |
| GET/POST | /admin/examinations | Super Admin/Content Manager list or create |
| PUT | /admin/examinations/:id | Full validated examination update |
| GET/POST | /admin/categories | Super Admin/Content Manager list or create |
| PUT | /admin/categories/:id | Full validated category update; parent cannot change |

Lists return items, total, page and pages; default limit 12, maximum 50. Admin lists also support status and category-parent filtering. Missing Sinhala content falls back to English. Archive through status; deletion is unavailable until dependency/history guards exist.

Unauthenticated requests receive 401; forbidden roles/origins 403; invalid bodies 400; conflicting slugs 409; unknown endpoints 404. Media, paper, guest, attempt, result, review, ranking, moderation and settings APIs are not implemented yet.

## Paper draft management

GET/POST `/admin/papers` and PUT `/admin/papers/:id` require Super Admin or Content Manager. Lists support search/status/examination/category and existing pagination. Payload includes localized title/description, slug, examination, category, language (en/si), durationMinutes (1–1440), optional year (1900–2200), coverImage, displayOrder and status (draft/archived only). Category must belong to the selected examination; parents are immutable on edit. No public paper or publication endpoint exists yet.

## Shared library and exam assignment

POST/PUT `/admin/categories` now accepts reusable localized category metadata without an examination. Existing legacy requests with an examination remain supported; new UI uses explicit assignments. GET `/admin/categories` lists the complete shared library with pagination; examination filtering returns only assigned categories. Public `/categories?examination=:id` requires a published parent and returns published assigned categories.

GET `/admin/examinations/:id/category-assignments` returns `{categoryIds,revision}`. PUT accepts exactly `{categoryIds:[ObjectId],revision:nonnegativeInteger}` and returns the saved IDs and incremented revision. Both require Super Admin/Content Manager. Save is atomic; unknown IDs return 400, stale revisions or removing a category with papers return 409. Paper creation requires category membership in the selected exam and uses the same exam revision to serialize against assignment changes.

## Delete a shared category

DELETE `/admin/categories/:id` requires Super Admin or Content Manager and normal write-origin protection. Returns 204 after deleting an unused shared category, 404 if absent, or 409 if any paper references it. Deletion, paper-reference validation and assigned-exam revision updates run in a MongoDB transaction. Paper creation writes the category record inside its transaction to serialize against concurrent deletion. Categories containing papers can be archived instead.

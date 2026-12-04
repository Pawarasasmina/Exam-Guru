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

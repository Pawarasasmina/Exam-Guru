# Database schema

| Model           | Stored state                                                                                                                                                                               |
| --------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Admin           | Unique normalized email, excluded bcrypt hash, role, active flag, sessionVersion, timestamps                                                                                               |
| Examination     | Localized discovery content, slug, languages, publication/order flags, attribution, categoryAssignmentRevision                                                                             |
| PaperCategory   | Shared localized library metadata, examinations assignment array, legacy parent provenance, status/order and attribution                                                                   |
| Paper           | Exam/category references, localized metadata, language/duration/year, editable questions/config, draftRevision, publicationNumber and publishedVersion                                     |
| PaperVersion    | Immutable paper/version number, full private snapshot, question count/maximum marks, publisher and publication time                                                                        |
| BankQuestion    | Editable validated question, language/tags, draft/archive status and creator/updater                                                                                                       |
| GuestSession    | Unique HMAC tokenHash, cookie/session expiry and nullable future user                                                                                                                      |
| AttemptGate     | Unique guest/paper pair, attempt count, active attempt, last completion and serialization revision                                                                                         |
| Attempt         | Owned version/paper, nickname/consent, deadline/timestamps, stable question/options order, answers/current/visited/flags, revision, finalized result, separate moderation metadata/history |
| MediaAsset      | Cloudinary public ID/HTTPS URL, dimensions/bytes/format, creator and timestamps                                                                                                            |
| PlatformSetting | Unique named record, validated plain-text platform value or internal lock revision                                                                                                         |
| AuditLog        | Administrator reference, method/path/status and timestamps; no request bodies or credentials                                                                                               |

PaperCategory.examinations is authoritative after the additive migration. Existing category IDs/content/paper links and original assignments are preserved. Categories with referenced papers cannot be deleted/unassigned. Paper parent references cannot be moved during ordinary edits.

Important: Mongoose's existing Paper collection is named `paper` (uncountable), not `papers`. Migrations use Paper.collection rather than assuming plurals. Startup adds missing legacy draft/assignment revisions and creates a unique exam/category/slug index before removing the narrower legacy category/slug index. No collection reset or content replacement occurs.

Publication versions are unique by paper/number. Attempts index guest/paper/status, persisted expiry and leaderboard eligibility/scoring fields. Gates use a unique guest/paper index. GuestSession has a TTL index. Version update endpoints do not exist; finalized marking never reads newly edited answer keys. Role changes and category/attempt operations use transaction serialization.

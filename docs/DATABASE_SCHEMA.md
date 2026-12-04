# Database schema

Implemented `Admin`: unique normalized email, excluded-by-default bcrypt passwordHash, name, active flag, role, sessionVersion and timestamps. Roles: super_admin, content_manager, question_editor. Create the initial account with the non-overwriting script.

Implemented `Examination`: localized title/shortDescription/description, unique slug, cover URL, languages, featured, displayOrder, publication status, creator/updater and timestamps. `PaperCategory`: examination parent, localized title/description, slug unique within parent, cover, icon, displayOrder, publication status, attribution and timestamps. Overlapping saves use Mongoose optimistic concurrency; full stale-editor revision handling remains pending.

Planned: Paper, immutable PaperVersion, Question bank, secure GuestSession, owned/revisioned Attempt, MediaAsset, PlatformSetting and AuditLog. See MASTER_PROMPT.md for complete fields.

Before the engine phase define unique partial indexes for active guest/paper attempts, ownership indexes, version-isolated leaderboard indexes, and transaction requirements on an Atlas replica set. Published snapshots must not be reachable through general update routes.

# Implementation plan

1. Foundation: repository, dependencies, environment/database, routing, design primitives, localization and API architecture. Substantially implemented; complete shared component library and richer localization validation as features arrive.
2. Admin foundation: secure login, active sessions, roles, logout, initial seed and tests. Implemented core; database/browser integration verification pending.
3. Content management: initial examination/category create/read/update/archive, parent selection, publication, search/pagination and public discovery implemented. Uploads, audit events, duplication/preview, deletion guards, richer filters, stale-editor handling and unsaved-navigation protection remain.
4. Paper builder: schema/configuration validation, questions and bank, autosave, previews, immutable version publishing.
5. Public discovery: genuine database queries, cards, filters, pagination, detail pages and dynamically generated instructions.
6. Examination engine: secure guest sessions, atomic attempt policy enforcement, stable randomization, question delivery, deadlines, navigation, revisions, recovery and expiration jobs.
7. Marking/results: deterministic Unicode and numerical matching, negative marking, immutable atomic results, gated review, retry and safe sharing.
8. Ranking/analytics: indexed version-isolated best-attempt leaderboard, moderation, candidate ranking and actual data charts.
9. Advanced admin: settings, administrators, media library, audit views, exports and validated CSV/Excel imports.
10. QA: live MongoDB tests, concurrency/security tests, full Playwright flows, accessibility, mobile/Sinhala review, production builds and deployment readiness.

Next: verify existing auth/content against MongoDB, complete remaining phase 3 workflows, then begin paper schemas/version publishing. Do not introduce fake APIs or hardcoded examination content.

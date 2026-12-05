# Exam Guru development instructions

Read docs/PROGRESS.md before changing this repository. Continue the next incomplete phase; preserve working code and environment files.

- Use JavaScript/JSX, React/Vite, Express ES modules, MongoDB/Mongoose. Frontend and backend deploy independently.
- Preserve Exam Guru branding, indigo/violet design tokens, responsive accessibility, Sinhala and English localization.
- Keep business logic in services; validate inputs at API boundaries.
- Require administrator authentication and role checks for privileged APIs. Never add public admin registration.
- Never expose credentials, answer keys, guest identifiers, or private attempt tokens in public responses or logs.
- Examination timing and marking must be server authoritative. Published paper versions and finalized results must be immutable.
- Guest identity must use secure owned sessions, never nicknames. Enforce attempt limits and navigation rules on the server.
- Do not implement payments, candidate accounts, AI marking, or invasive monitoring in version one.
- Do not present unfinished features, fake statistics, sample leaderboards, or simulated APIs as complete.
- Run relevant tests, lint, and builds, and record actual results and exact remaining work in docs/PROGRESS.md.
- Do not deploy or create paid resources without explicit authorization.

- Paper categories are a shared library: `examinations` is the authoritative assignment array; legacy `examination` is provenance only. Preserve existing category IDs and original content; never reset/merge user data implicitly. Assignment changes and paper creation must serialize on the exam revision inside MongoDB transactions.

- Paper builder saves use draftRevision; publication creates immutable snapshots. Never expose keys/explanations in active/public DTOs. Finalization and guest/paper gates are transactional and idempotent; preserve late-answer rejection, server navigation and revision checks.
- Use model.collection for migrations. Mongoose's existing Paper collection is `paper`, not `papers`; do not rename it or reset it. Preserve the unique exam/category/slug index and additive legacy initialization.
- Real workflow verification runs in guarded random `exam_guru_verify_*` databases only. Never run destructive test resets against the configured user database. Sample-question setup must skip already authored content and leave drafts unpublished.

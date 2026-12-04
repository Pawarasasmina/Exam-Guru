# Product requirements

The supplied master prompt is the product acceptance specification. Exam Guru serves Sri Lankan competitive examination candidates in Sinhala and English, free without candidate accounts. MERN with JavaScript, independent frontend/backend, Atlas persistence and Cloudinary media are confirmed.

Required flow: examination → category → paper → instructions, nickname and separate leaderboard consent → secure guest attempt → timed answers → backend marking → results → configurable review → version-isolated top ten.

Administration includes secure role-based login, examination/category management, paper and question builders, question bank, uploads, immutable publishing, attempt moderation, genuine analytics, settings and audit history. Secondary features include bulk import and exports.

The server enforces deadlines, navigation, attempt policies, ownership and answer revisions. Automatic expiration processing and atomic idempotent submission are essential. Short answers use deterministic Unicode-normalized accepted answers and optional numerical tolerance. No AI marking, registration, payments or invasive monitoring.

The current repository implements only the foundation and administrator authentication. Full acceptance requires all remaining phases and verification in IMPLEMENTATION_PLAN.md.

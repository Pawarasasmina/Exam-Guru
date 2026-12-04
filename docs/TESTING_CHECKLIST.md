# Testing checklist

Implemented automated coverage: successful login cookie/privacy, incorrect credentials, deactivated accounts, unauthenticated routes, role restrictions, logout revocation, post-login deactivation, origin rejection, hostile input, readiness and environment validation. Frontend tests verify discovery links, language switching/document locale and honest unfinished-state messaging.

Content tests cover localized validation, creator attribution, parent publication, missing parents, parent immutability, pagination and escaped search. Tests inject repositories and do not verify MongoDB. Playwright checks homepage widths, Sinhala, mobile login, unauthenticated redirect and API-error recovery with network fixtures.

Remaining: Atlas persistence/indexes, administrator seed integration, real browser login and content persistence, guest ownership/limits, stale writes, navigation/randomization, recovery, timeout worker, atomic submission, marking, historical versions, consent/moderation/ranking and upload security.

Run root test/lint/build after each coherent phase. Full Playwright admin-to-results flow and responsive tests at 320, 375, 390, 768, 1024 and 1440px are required before acceptance. Verify keyboard navigation, screen-reader labels, Sinhala wrapping and reduced motion. Do not infer successful checks from code inspection.

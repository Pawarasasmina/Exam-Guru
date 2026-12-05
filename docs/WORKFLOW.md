# Examination workflow

## Administrator

1. Sign in at /admin. Use Exam types to maintain top-level examinations.
2. On Paper categories, maintain the shared library at the top, then choose an exam type and save its assigned categories below. Published public discovery shows only assigned published categories under published exam types.
3. Open Examination papers. Create a draft under the selected exam type/category with title, description, language, duration and optional year/cover. Existing sample drafts are already present. Paper details can be edited separately; saving a published paper's details as a draft removes it from new public starts until republished.
4. Choose Build examination. Settings control navigation, skipping, randomization, negative marking, pass threshold, result/review disclosure, leaderboard consent eligibility, maximum guest attempts and cooldown. A paper with backward navigation disabled cannot enable direct jumping.
5. Add single/multiple MCQs, short answers or numerical questions. Select correct options, configure accepted text/tolerance, marks and optional explanations/images. Question and option IDs remain stable. Reorder/duplicate/remove draft questions as needed. Draft edits autosave after a short delay; Save draft is also available. Errors stop automatic retries until the problem is corrected and saved again.
6. JSON imports accept a question array or an object containing a questions array. Download the template in the builder. Files are limited to 1 MB, questions to 500, and all draft/publication rules are validated on the server. CSV/Excel question imports are not yet implemented. Question-bank entries are copied into drafts as independent snapshots.
7. Preview correct answers as an authorized administrator, then publish. Publication validates every question, requires a published parent/category, and creates an immutable PaperVersion. Editing draft content does not change historical versions or attempts.
8. Use Attempts to see actual results, export CSV, and (as Super Admin) hide nicknames or exclude/restore leaderboard entries with a reason. Moderation history is retained separately from result data.
9. Analytics shows real all-time totals and a selectable activity trend. Media supports configured Cloudinary uploads and reusable image URLs. Super Admins manage platform content, administrator access and audit history.

## Candidate

1. Explore examinations, select a category, then a published paper. Unpublished drafts do not appear publicly.
2. Open instructions. Review generated configuration rules and any custom text. Enter a nickname, acknowledge instructions and separately choose whether that nickname/score may appear publicly.
3. Start the examination. The server creates or resumes an owned guest attempt and starts its deadline. Nicknames are never used as credentials.
4. Answer questions in the focused interface. MCQs save immediately; text uses a short debounce. Clear answers or flag questions when allowed. Previous/Next/jumping/skipping rules are enforced on the server.
5. Refresh or reconnect to recover saved answers, current question, flags and stable randomized order. Unsaved local answers are scoped to this attempt. If newer server revisions exist, the interface asks you to reload saved answers rather than silently overwriting them. The timer continues while offline or closed; late answers cannot be guaranteed or accepted after the server deadline.
6. Finish with the confirmation dialog or allow timeout submission. The backend marks server-saved answers atomically. A periodic backend sweep also finalizes expired attempts when the browser is closed.
7. View configured results, review answers if allowed, share a score without private attempt URLs, retry within policy, or open the version-specific leaderboard. Correct answers and explanations are omitted entirely from review responses when disclosure is disabled.

## Samples

The configured application database contains twelve original sample drafts (two exam types × three assigned categories × two drafts), with five questions each. Review and publish a draft to make it available to candidates. No existing paper with authored questions was overwritten; samples are not official past papers.

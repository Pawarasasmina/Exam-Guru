# EXAM GURU — COMPLETE FULL-STACK APPLICATION MASTER PROMPT

## 1. ROLE AND MAIN OBJECTIVE

Act as an experienced senior full-stack software engineer, software architect, database architect, security engineer and professional UI/UX designer.

Your responsibility is to design, develop, integrate, test and finalize a complete, production-ready online examination platform named **Exam Guru**.

Exam Guru is an online examination and competitive examination preparation platform targeting Sri Lankan government job examinations, graduate examinations, banking examinations, aptitude tests, IQ tests, general knowledge examinations and other competitive examinations.

The platform must allow candidates to discover examinations, select paper categories, select examination papers, complete timed examinations, receive automatically calculated marks, review their answers and participate in competitive leaderboards.

The platform must also include a comprehensive, secure and highly intuitive administration dashboard through which administrators can manage the entire platform without requiring developer intervention.

This must not be a basic quiz application, static prototype, demonstration interface or incomplete MVP with placeholder functionality.

Build a fully functional, scalable, maintainable, visually outstanding, database-driven application.

## 2. CONFIRMED PROJECT REQUIREMENTS

- Platform name: Exam Guru
- Tagline: Prepare smarter. Achieve more.
- Target market: Sri Lanka
- Supported languages: Sinhala and English
- Technology stack: MERN
- Programming language: JavaScript
- Frontend: React.js with Vite
- Backend: Node.js and Express.js
- Database: MongoDB Atlas
- Media storage: Cloudinary
- Design theme: Premium indigo and violet
- Public candidate registration: Not required in version one
- Candidate identification: Name or nickname before starting an examination
- Admin authentication: Required
- Monetization: Completely free initially
- Future monetization: Premium examinations and paid papers
- Short-answer marking: Automatic deterministic accepted-answer matching
- Attempt restrictions: Configurable per examination paper
- Leaderboard: Top ten eligible performers per comparable examination paper version
- Responsive support: Desktop, laptop, tablet and mobile

Do not implement candidate registration, candidate login, subscriptions, payment gateways or AI-assisted marking in version one.

However, design the system so these features can be introduced later without rebuilding the core examination engine.

## 3. INITIAL REPOSITORY INSTRUCTIONS

My project root contains two separate folders:

```text
exam-guru/
├── frontend/
└── backend/
```

First inspect the existing root directory and all existing files.

If the folders are empty, initialize the frontend and backend applications.

If configurations or existing code are present, inspect them and preserve all working functionality.

Do not overwrite existing environment variables, credentials or unrelated files.

Use JavaScript and JSX throughout the project. Do not use TypeScript.

Both applications must remain independently runnable and deployable.

Use stable and mutually compatible package versions.

## 4. TECHNOLOGY STACK

### Frontend

Use:

- React.js
- Vite
- JavaScript and JSX
- Tailwind CSS
- shadcn/ui configured for JavaScript
- Motion or Framer Motion
- Lucide React
- React Router
- TanStack Query
- Zustand
- React Hook Form
- Zod
- Axios
- Recharts
- i18next
- react-i18next

### Backend

Use:

- Node.js
- Express.js
- JavaScript ES Modules
- MongoDB Atlas
- Mongoose
- JWT authentication
- HTTP-only authentication cookies
- bcrypt for administrator password hashing
- Zod or consistent equivalent validation
- Helmet
- CORS
- Express rate limiting
- Cloudinary SDK
- Multer where required
- Cookie parser
- Centralized error handling
- Structured logging

### Testing

Use:

- Vitest
- React Testing Library
- Supertest
- Playwright
- ESLint
- Prettier

Do not introduce unnecessary microservices, Redis, Socket.IO or paid third-party APIs.

Use standard REST APIs and MongoDB persistence.

## 5. PROJECT STRUCTURE

Organize the project using a scalable structure similar to:

```text
exam-guru/
│
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── assets/
│   │   ├── components/
│   │   │   ├── ui/
│   │   │   ├── common/
│   │   │   ├── public/
│   │   │   ├── examination/
│   │   │   └── admin/
│   │   ├── layouts/
│   │   ├── pages/
│   │   │   ├── public/
│   │   │   ├── exam/
│   │   │   └── admin/
│   │   ├── features/
│   │   ├── hooks/
│   │   ├── services/
│   │   ├── stores/
│   │   ├── locales/
│   │   │   ├── en/
│   │   │   └── si/
│   │   ├── routes/
│   │   ├── schemas/
│   │   ├── utils/
│   │   ├── constants/
│   │   ├── App.jsx
│   │   └── main.jsx
│   ├── .env.example
│   └── package.json
│
├── backend/
│   ├── src/
│   │   ├── config/
│   │   ├── models/
│   │   ├── controllers/
│   │   ├── routes/
│   │   ├── services/
│   │   ├── middleware/
│   │   ├── validators/
│   │   ├── jobs/
│   │   ├── scripts/
│   │   ├── constants/
│   │   ├── utils/
│   │   ├── app.js
│   │   └── server.js
│   ├── tests/
│   ├── .env.example
│   └── package.json
│
├── docs/
├── .gitignore
├── AGENTS.md
└── README.md
```

Maintain separation of concerns.

Do not place complex business logic directly inside React pages or Express route files.

Use reusable components, hooks, services, middleware and utilities.

## 6. PREMIUM UI/UX DESIGN REQUIREMENTS

The visual quality of Exam Guru is extremely important.

Design an outstanding modern EdTech platform that feels professionally designed, trustworthy, attractive, intuitive and premium.

Do not create a generic Bootstrap-style application or a basic AI-generated-looking dashboard.

Create a consistent design system across the public website, examination interface and admin dashboard.

### Colour palette

- Primary Indigo: #4F46E5
- Primary Hover: #4338CA
- Secondary Violet: #7C3AED
- Soft Indigo: #EEF2FF
- Main Background: #F8FAFC
- Surface Background: #FFFFFF
- Primary Text: #0F172A
- Secondary Text: #64748B
- Border: #E2E8F0
- Success: #16A34A
- Error: #DC2626
- Warning: #F59E0B

### Typography

- English headings: Plus Jakarta Sans
- English body: Inter
- Sinhala: Noto Sans Sinhala

Ensure Sinhala text is properly rendered with appropriate line height, spacing and wrapping.

### Design characteristics

Implement:

- Beautiful modern hero sections.
- Professional educational illustrations.
- High-quality examination cover images.
- Attractive examination category cards.
- Modern paper cover designs.
- Consistent typography hierarchy.
- Modern rounded corners.
- Subtle shadows.
- Restrained gradients.
- Premium buttons.
- Meaningful icons.
- Smooth page transitions.
- Card hover effects.
- Micro-interactions.
- Animated progress bars.
- Animated score indicators.
- Skeleton loading states.
- Modern confirmation dialogs.
- Responsive modals.
- Mobile bottom sheets.
- Toast notifications.
- Helpful empty states.
- Friendly error states.
- Accessible focus indicators.
- Consistent status tags.
- Professional data tables.
- Responsive charts.

Avoid excessive glassmorphism, unnecessary gradients, excessive animation, inconsistent spacing, overly large headings and excessive empty space.

Use meaningful animations that enhance the experience rather than distract from it.

During active examinations, minimize animations and maintain a focused experience.

Respect reduced-motion accessibility preferences.

### Responsive requirements

Every interface must be properly optimized for:

- Small mobile devices.
- Standard mobile devices.
- Tablets.
- Laptops.
- Desktop monitors.
- Large desktop displays.

Prevent horizontal overflow, overlapping elements, clipped content and inaccessible buttons.

Test responsive layouts at common widths including 320px, 375px, 390px, 768px, 1024px and 1440px.

## 7. APPLICATION LAYOUTS

Create the following separate layouts:

### PublicLayout

Includes:

- Public navigation.
- Main content.
- Footer.
- Language switcher.

### ExaminationLayout

Includes:

- Distraction-free examination environment.
- Examination title.
- Timer.
- Question content.
- Examination navigation.
- Submission controls.

Do not include unnecessary public navigation during an active examination.

### AdminLayout

Includes:

- Collapsible sidebar.
- Header.
- Breadcrumbs.
- Profile menu.
- Responsive main content.
- Mobile navigation drawer.

### AdminAuthLayout

Includes a professional standalone administrator login experience.

## 8. PUBLIC WEBSITE HOMEPAGE

Build a beautiful, modern and complete homepage.

### Navigation bar

Include:

- Exam Guru logo.
- Home.
- Examinations.
- Leaderboards.
- About.
- Sinhala/English language switcher.
- Primary Explore Examinations action.
- Responsive mobile navigation.

Do not show public registration or login buttons.

### Hero section

Create an attractive hero section containing:

- Strong educational headline.
- Supporting description.
- Primary CTA.
- Secondary CTA.
- Modern educational illustration or composition.
- Examination search functionality.
- Relevant database-driven platform statistics.

Suggested English headline:

"Your future starts here."

Suggested Sinhala headline:

"ඔබේ අනාගතයට අදම සූදානම් වන්න."

### Examination cards

Display available examinations using visually attractive cards.

Each examination card should include:

- Cover image.
- Examination name.
- Short description.
- Available categories.
- Published paper count.
- Supported languages.
- Explore examination action.

Example examination types:

- Graduate Teaching Examination.
- Management Service Officers Examination.
- Sri Lanka Administrative Service Examination.
- Banking Examinations.
- Government Competitive Examinations.
- General Knowledge Examinations.
- IQ and Aptitude Tests.

These are examples only.

All examinations must be dynamically managed through the administration dashboard and loaded from MongoDB.

### Additional homepage sections

Include:

- Featured examinations.
- Popular examinations.
- Recently published papers.
- How Exam Guru works.
- Top performer highlights.
- Platform statistics.
- Benefits of using Exam Guru.
- About the platform.
- FAQ section.
- Footer.

The footer should contain navigation links, contact details, privacy policy, terms of use, social links and a disclaimer stating that Exam Guru is an independent examination preparation platform.

Do not invent production statistics, reviews or testimonials.

## 9. COMPLETE PUBLIC USER FLOW

Implement the following flow:

```text
Homepage
    ↓
Select Examination
    ↓
Select Paper Category
    ↓
Select Examination Paper
    ↓
Instructions Modal
    ↓
Enter Name or Nickname
    ↓
Start Examination
    ↓
Answer Questions
    ↓
Manual Submission or Timeout
    ↓
Automatic Backend Marking
    ↓
Examination Results
    ↓
Answer Review
    ↓
Paper Leaderboard
```

All transitions must be smooth and intuitive.

Provide breadcrumbs throughout discovery pages.

Preserve relevant filtering and navigation state when users return to previous discovery pages.

## 10. EXAMINATION DETAILS PAGE

When a candidate selects an examination, display:

- Examination cover image.
- Examination title.
- Short and full description.
- Supported languages.
- Available categories.
- Published paper count.
- Preparation information.

Display paper categories as modern cards containing:

- Category cover image.
- Category icon.
- Category title.
- Category description.
- Available paper count.
- Explore category button.

Example categories:

- Past Papers.
- Model Papers.
- Guessing Papers.
- Mock Examinations.
- Subject-Based Papers.
- General Knowledge.
- Aptitude Tests.

Administrators must be able to create any category.

Do not hardcode category names.

Categories must belong to the selected examination.

## 11. EXAMINATION PAPER LISTING

When a user selects a category, display the available papers in a visually attractive responsive grid.

Each paper card must include:

- Cover image.
- Paper name.
- Short description.
- Year where applicable.
- Paper language.
- Difficulty level where configured.
- Duration.
- Total questions.
- Maximum marks.
- MCQ count.
- Short-answer count.
- Category label.
- Published date.
- Attempt count where enabled.
- Start Examination button.

Use icons and semantic tags to display information clearly.

Support paper filtering by:

- Search.
- Language.
- Year.
- Difficulty.
- Question type.
- Duration.

Support sorting by:

- Latest.
- Oldest.
- Popularity.
- Title.

Implement pagination or appropriate incremental loading.

Provide meaningful empty states and loading states.

## 12. EXAMINATION INSTRUCTIONS MODAL

When a candidate clicks Start Examination, open an attractive instructions modal.

Display:

- Paper title.
- Cover thumbnail.
- Total duration.
- Total questions.
- Maximum marks.
- Question type distribution.
- Pass threshold when applicable.

Automatically generate instructions from the paper configuration.

Examples:

If backward navigation is allowed:

"You can return to previous questions and change your answers."

If backward navigation is disabled:

"Once you proceed to the next question, you cannot return to previous questions."

Dynamically display applicable rules regarding:

- Examination duration.
- Countdown timer.
- Previous-question navigation.
- Question skipping.
- Question jumping.
- Question flagging.
- Automatic answer saving.
- Automatic submission.
- Negative marking.
- Attempt restrictions.
- Result visibility.
- Answer review.
- Leaderboard participation.

Also display custom instructions entered by the administrator.

Require the candidate to:

- Enter a valid name or nickname.
- Acknowledge the examination instructions.
- Separately consent to leaderboard participation if enabled.

Explain that the nickname will be publicly displayed if leaderboard participation is selected.

Disable the start button until required information is valid.

Do not start the timer while displaying instructions.

Start the timer only after the backend successfully creates the examination attempt.

Prevent duplicate attempts from repeated button clicks.

## 13. GUEST CANDIDATE SYSTEM

Public users must not require registration or login.

Implement secure guest sessions.

Each guest must have:

- Cryptographically secure guest identity.
- Secure session ownership.
- Secure access to their examination attempts.
- Persistent guest session across normal page refreshes.
- Optional nullable future registered-user reference.

Do not use nickname as an authentication mechanism.

Validate and sanitize nicknames.

Protect attempt, result and review endpoints from unauthorized access.

Do not expose guest session identifiers through public leaderboards.

Allow candidates to resume existing active attempts when appropriate.

Use secure cookies and appropriate token-handling mechanisms.

Document that clearing browser data or switching devices can bypass guest-based attempt limits, because version one does not have verified candidate accounts.

Do not introduce invasive device fingerprinting.

## 14. CONFIGURABLE ATTEMPT POLICIES

Administrators must be able to configure each paper independently.

Supported attempt policies:

- Unlimited attempts.
- One attempt per guest identity.
- Custom maximum number of attempts.
- Optional cooldown between attempts.

Default to unlimited attempts.

Enforce restrictions on the backend.

Prevent concurrent duplicate active attempts for the same guest and paper.

Use atomic operations where necessary to prevent race conditions.

Display the relevant attempt policy in the instructions modal.

Disable retry buttons when the candidate has reached the configured limit.

## 15. LIVE EXAMINATION INTERFACE

This is one of the most important features of Exam Guru.

Build a premium, highly polished, distraction-free examination interface.

### Desktop interface

Use a two-column layout.

Main question section:

- Examination title.
- Paper title.
- Question number.
- Question type.
- Question marks.
- Question text.
- Optional question image.
- MCQ answer options or short-answer input.
- Flag question button.
- Clear answer button.
- Previous button.
- Next button.

Sticky right sidebar:

- Large countdown timer.
- Remaining-time indicator.
- Progress bar.
- Total questions.
- Answered questions.
- Unanswered questions.
- Flagged questions.
- Question number navigator.
- Submit and Finish Examination button.

### Mobile interface

Use:

- Compact sticky timer.
- Responsive question area.
- Large touch-friendly answer options.
- Easy-to-use text inputs.
- Sticky previous and next controls.
- Question navigator inside a bottom sheet.
- Accessible finish-examination button.
- Safe-area-aware spacing.

Do not force users to scroll unnecessarily to access primary examination controls.

### Question navigator

Display numbered question buttons.

Clearly distinguish:

- Current question.
- Answered question.
- Visited but unanswered question.
- Unvisited question.
- Flagged question.
- Locked question.

Use:

- Green indicators for answered questions.
- Red indicators for skipped or visited-unanswered questions.
- Amber flag indicators.
- Indigo border for current question.
- Neutral grey for unvisited questions.
- Lock icon for locked questions.

Flagged status must remain independent of answered status.

Do not rely on colour alone.

Display an understandable status legend.

### Examination functionality

Support:

- Single-answer MCQs.
- Optional multiple-answer MCQs.
- Short-answer text questions.
- Image-based questions.
- Image-based answer options.
- Clear selected answer.
- Flag questions.
- Previous question navigation.
- Next question navigation.
- Direct question selection when allowed.
- Question skipping when allowed.
- Automatic answer saving.
- Manual examination submission.
- Automatic timeout submission.
- Recovery after browser refresh.
- Recovery after connection interruptions.
- Save-status indicators.

Do not reveal correct answers during active attempts.

## 16. QUESTION NAVIGATION CONFIGURATION

Administrators must be able to configure:

- Allow previous questions.
- Allow skipping.
- Allow direct question jumping.
- Allow flagging.
- Randomize question order.
- Randomize MCQ option order.

If backward navigation is enabled:

- Allow returning to previously accessible questions.
- Allow changing previous answers.

If backward navigation is disabled:

- Disable the Previous button.
- Lock questions after proceeding.
- Prevent revisiting locked questions.
- Prevent changing answers to locked questions.
- Enforce sequential progression.

If question skipping is disabled:

- Require a valid answer before advancing.
- Prevent bypassing this rule through direct API calls.

If direct jumping is disabled:

- Question numbers should display progress but not allow unauthorized navigation.

If flagging is disabled:

- Hide flagging controls.

If flagging is enabled but backward navigation is disabled:

- Explain that flagging does not allow revisiting locked questions.

Reject incompatible configuration combinations or define their exact behavior.

Enforce all rules in backend services as well as frontend controls.

Question and option randomization must remain stable throughout the same attempt, including after refreshing.

## 17. EXAMINATION TIMER

The backend must be the authoritative source of time.

Store:

- startedAt.
- expiresAt.
- durationSeconds.
- submittedAt.
- finalizedAt.
- lastSavedAt.
- completionDurationSeconds.

Calculate the frontend timer using the backend expiration timestamp and server-time synchronization.

Resynchronize the timer when:

- Starting an examination.
- Refreshing.
- Recovering an attempt.
- Reconnecting.
- Returning from an inactive browser tab.

Display warning states at:

- Five minutes remaining.
- One minute remaining.
- Time expiration.

Prevent:

- Timer manipulation.
- Timer resets after refresh.
- Time extensions through client-side changes.
- Pausing by closing the browser.

At timeout:

1. Stop accepting further candidate input.
2. Request automatic submission.
3. Finalize using valid server-saved answers.
4. Calculate results.
5. Navigate to the results page.

Implement backend expiration processing using a periodic job and lazy finalization on access.

Expired attempts must finalize even if the user has closed the browser.

Do not rely solely on browser timers or process-local setTimeout calls.

Reject answers received after the backend deadline.

## 18. AUTOMATIC ANSWER SAVING

Save MCQ answers immediately after selection.

Save short answers using a short debounce.

Flush pending saves before permitted navigation and manual submission.

Display clear save states:

- Saving.
- Saved.
- Offline.
- Unsaved changes.
- Save failed.

Maintain temporary local recovery state scoped to the current attempt.

Reconcile local changes with server state upon reconnection.

Use answer revisions or another reliable concurrency mechanism to prevent stale requests from overwriting newer answers.

If the internet connection is unavailable, inform the candidate that locally buffered answers are not guaranteed to be accepted after the deadline.

Never trust client timestamps as proof of submission before expiration.

Recover:

- Current question.
- Saved answers.
- Question order.
- Option order.
- Flags.
- Visited questions.
- Locked questions.
- Remaining time.

The timer must continue running while the browser is closed.

## 19. MANUAL EXAMINATION SUBMISSION

Provide a clearly accessible Submit and Finish Examination button.

When clicked, display an attractive confirmation modal containing:

- Total questions.
- Answered questions.
- Unanswered questions.
- Flagged questions.
- Remaining time.

Explain that answers cannot be modified after final submission.

Provide:

- Continue Examination.
- Confirm Submission.

Prevent accidental double submission.

Flush valid pending answer updates before submission where possible.

The backend must finalize attempts atomically and idempotently.

Manual submission and simultaneous timeout submission must not create duplicate results.

## 20. QUESTION TYPES

### Single-answer MCQ

Support:

- Question text.
- Optional question image.
- Two or more answer options.
- Optional option images.
- Exactly one correct answer.
- Marks.
- Optional negative marks.
- Optional explanation.

### Multiple-answer MCQ

Support:

- Multiple correct options.
- Checkbox answer selection.
- Exact-set marking by default.

Do not award partial marks unless explicitly implemented as a future configurable feature.

### Short-answer questions

Support:

- Text input.
- Multiple accepted correct answers.
- Optional numerical answers.
- Configurable numerical tolerance.
- Maximum answer length.
- Question marks.
- Optional negative marks.
- Optional question image.
- Optional explanation.

### Paper question modes

Administrators must be able to choose:

- MCQ only.
- Short answer only.
- Mixed MCQ and short answers.

Validate that all questions conform to the selected paper mode.

## 21. AUTOMATIC SHORT-ANSWER MARKING

Use deterministic accepted-answer matching.

Do not use AI or semantic similarity for version one.

Implement:

- Unicode normalization.
- Leading and trailing whitespace removal.
- Repeated whitespace normalization.
- Case-insensitive English matching where configured.
- Multiple accepted answers.
- Numerical matching.
- Optional numerical tolerance.

Preserve meaningful Sinhala character distinctions.

Example accepted answers:

- Mahaweli.
- Mahaweli River.
- Mahaweli Ganga.
- මහවැලි ගඟ.

If the candidate enters any configured normalized accepted answer, award the correct marks.

Do not automatically accept spelling mistakes or semantically similar answers unless explicitly included in the accepted-answer list.

Handle numerical values safely without coercing blank strings into zero.

Provide an administrator preview of accepted-answer normalization.

## 22. BACKEND MARKING ENGINE

Implement all marking logic on the backend.

Never trust marks or answer correctness supplied by the frontend.

Calculate:

- Total questions.
- Correct answers.
- Incorrect answers.
- Unanswered questions.
- Marks earned.
- Negative marks deducted.
- Final marks.
- Maximum marks.
- Percentage.
- Accuracy.
- Completion duration.
- Pass/fail status where configured.

Default rules:

- Correct answer: award configured question marks.
- Incorrect answer: zero unless negative marking is enabled.
- Unanswered question: zero.
- Minimum final score: zero by default.

Percentage formula:

```text
Percentage = Final Marks / Maximum Marks × 100
```

Accuracy formula:

```text
Accuracy = Correct Answers / Answered Questions × 100
```

Handle zero answered questions safely.

Use a documented decimal precision and rounding policy.

Use authoritative stored marks rather than rounded display percentages for leaderboard ranking.

Do not recalculate historical results using newly edited questions.

Finalized attempt results must remain immutable apart from separate moderation metadata.

## 23. EXAMINATION RESULTS PAGE

Create a visually outstanding examination results experience.

Display:

- Candidate nickname.
- Examination name.
- Paper title.
- Final marks.
- Maximum marks.
- Percentage.
- Animated circular score visualization.
- Correct answers.
- Incorrect answers.
- Unanswered questions.
- Accuracy.
- Time taken.
- Pass/fail status when configured.
- Leaderboard rank when eligible.

Use modern performance cards and progress indicators.

Use subtle celebratory animation when appropriate.

Do not display pass/fail when no pass threshold exists.

Provide actions:

- Review Answers.
- Retry Examination.
- View Leaderboard.
- Return to Paper Selection.
- Explore More Papers.
- Share Result.

Result sharing should contain only information intended for sharing.

Do not expose private attempt access tokens.

Respect candidate leaderboard consent and configured attempt restrictions.

## 24. ANSWER REVIEW PAGE

Provide a professional answer review interface.

Each question should display:

- Question number.
- Question text.
- Question image.
- Candidate answer.
- Correct answer where disclosure is enabled.
- Marks awarded.
- Maximum marks.
- Correctness status.
- Explanation where disclosure is enabled.

Use clear semantic indicators for:

- Correct.
- Incorrect.
- Unanswered.

Provide filters:

- All Questions.
- Correct Answers.
- Incorrect Answers.
- Unanswered Questions.

Administrators must be able to independently configure:

- Whether answer review is available.
- Whether correct answers are displayed.

Do not expose hidden correct answers or explanations that reveal them through backend responses.

## 25. LEADERBOARD SYSTEM

Create a separate leaderboard for each comparable examination paper version.

Display the highest ten eligible performers.

Ranking rules:

1. Highest final marks.
2. Shortest completion duration.
3. Earliest submission timestamp.
4. Stable attempt ID for deterministic final ordering.

Display:

- Rank.
- Candidate nickname.
- Final marks.
- Maximum marks.
- Percentage.
- Completion duration.

Create a premium leaderboard design featuring:

- Top-three podium.
- Gold medal for first place.
- Silver medal for second place.
- Bronze medal for third place.
- Ranked table for positions four through ten.

Show the current candidate's own rank separately if they are outside the top ten.

Use only the best eligible attempt per guest identity and comparable paper version.

Include only:

- Finalized attempts.
- Attempts with leaderboard consent.
- Non-excluded attempts.
- Attempts belonging to the relevant paper version.

Administrators must be able to:

- Enable or disable the leaderboard.
- Hide inappropriate nicknames.
- Exclude suspicious attempts.
- Restore excluded entries.
- View moderation history.

Do not claim unique-person verification because public candidate accounts are not implemented.

Generate leaderboards using indexed MongoDB queries and aggregation.

Do not create a separate leaderboard collection unless required for demonstrated performance reasons.

## 26. ADMIN AUTHENTICATION

Implement secure administrator authentication.

Create a professional login page with:

- Exam Guru branding.
- Email input.
- Password input.
- Show/hide password.
- Loading state.
- Validation errors.
- Friendly authentication errors.

Implement:

- Secure password hashing.
- JWT authentication.
- HTTP-only cookies.
- Secure cookie settings.
- Session expiration.
- Logout.
- Protected API routes.
- Protected frontend routes.
- Login rate limiting.
- CSRF protection where required.
- Role-based authorization.
- Administrator account deactivation.

Roles:

- Super Admin.
- Content Manager.
- Question Editor.

Super Admin manages all content, administrators, settings, security-related controls and moderation.

Content Manager manages examinations, categories, papers, permitted media and reporting.

Question Editor manages permitted question-bank content and draft questions.

Define and document a clear role-permission matrix.

Do not provide public administrator registration.

Create the initial Super Admin using a secure seed script.

Do not hardcode credentials.

## 27. ADMIN DASHBOARD DESIGN

Create an outstanding premium admin dashboard.

Use:

- Modern collapsible sidebar.
- Responsive header.
- Breadcrumbs.
- Contextual page actions.
- Search.
- Language switcher.
- Admin profile menu.
- Modern data tables.
- Filter controls.
- Pagination.
- Confirmation modals.
- Drawer forms.
- Accessible tooltips.
- Toast notifications.
- Empty states.
- Skeleton loaders.

### Sidebar navigation

Overview:

- Dashboard.
- Analytics.

Examination Management:

- Examinations.
- Paper Categories.
- Examination Papers.
- Question Bank.

Performance:

- Examination Attempts.
- Leaderboards.

Platform Management:

- Media Library.
- Administrators.
- Platform Settings.
- Audit Logs.

### Dashboard statistics

Display actual database-driven values for:

- Total examinations.
- Published examinations.
- Total categories.
- Total papers.
- Published papers.
- Draft papers.
- Total questions.
- Total attempts.
- Active attempts.
- Completed attempts.
- Average score.
- Completion rate.

### Analytics

Display:

- Examination attempts over time.
- Most popular examinations.
- Most popular papers.
- Recent attempts.
- Score distribution.
- Completion trends.
- Recent administrator activity.

Provide appropriate date filters.

Use responsive Recharts visualizations.

Do not use hardcoded analytics or fake production data.

## 28. ADMIN EXAMINATION MANAGEMENT

Implement complete examination CRUD functionality.

Fields:

- English title.
- Sinhala title.
- URL slug.
- English short description.
- Sinhala short description.
- English full description.
- Sinhala full description.
- Cover image.
- Available languages.
- Featured status.
- Display order.
- Publication status.

Statuses:

- Draft.
- Published.
- Archived.

Provide:

- Create examination.
- Edit examination.
- Preview examination.
- Publish.
- Unpublish.
- Archive.
- Duplicate.
- Delete unused drafts where safe.
- Search.
- Filter.
- Sort.
- Paginate.
- Reorder.

Require valid localized content and publication fields.

Use a documented fallback if one translation is unavailable.

Prevent deletion of examinations associated with historical attempts.

## 29. ADMIN PAPER CATEGORY MANAGEMENT

Implement full category CRUD functionality.

Fields:

- Parent examination.
- English title.
- Sinhala title.
- URL slug.
- English description.
- Sinhala description.
- Cover image.
- Category icon.
- Display order.
- Publication status.

Administrators must be able to create unlimited custom categories.

Provide dependent examination/category selection.

Support:

- Create.
- Edit.
- Preview.
- Publish.
- Unpublish.
- Archive.
- Duplicate.
- Reorder.
- Search.
- Filter by examination.
- Pagination.

Prevent categories from being assigned to unrelated examinations.

Prevent public access to categories under unpublished or archived parent examinations.

## 30. ADMIN EXAMINATION PAPER BUILDER

Implement a highly intuitive multi-step examination paper builder.

### Step 1: Basic Information

Fields:

- Examination.
- Paper category.
- English paper title.
- Sinhala paper title.
- URL slug.
- Cover image.
- English description.
- Sinhala description.
- Examination year.
- Paper language.
- Difficulty.
- Source reference.
- Official past paper or unofficial practice classification.

### Step 2: Examination Configuration

Fields:

- Duration in minutes.
- Question type mode.
- Allow backward navigation.
- Allow skipping.
- Allow direct question jumping.
- Allow flagging.
- Randomize question order.
- Randomize MCQ options.
- Enable negative marking.
- Enable pass threshold.
- Pass percentage.
- Enable answer review.
- Show correct answers.
- Enable leaderboard.
- Attempt policy.
- Maximum attempts.
- Cooldown between attempts.

Use clear switch components, selectors and explanatory tooltips.

### Step 3: Instructions

Provide:

- Automatically generated instructions.
- Custom English instructions.
- Custom Sinhala instructions.
- Live instructions preview.

Generated instructions must always match actual paper configuration.

### Step 4: Question Builder

Provide:

- Add MCQ.
- Add short-answer question.
- Edit questions.
- Duplicate questions.
- Delete draft questions.
- Reorder questions.
- Add questions from question bank.
- Bulk import.
- Question search.
- Question type filtering.

Display automatically calculated:

- Total questions.
- Total MCQs.
- Total short-answer questions.
- Maximum marks.

### Step 5: Preview and Publish

Provide:

- Paper summary.
- Configuration summary.
- Instructions preview.
- Candidate examination preview.
- Validation summary.
- Save draft.
- Publish.
- Archive.

Validate all required fields, answer keys, marks, question types and configuration compatibility before publication.

Implement draft autosaving and unsaved-change protection.

Do not publish invalid papers.

## 31. ADMIN QUESTION BUILDER

Create a modern, intuitive question editor.

Fields:

- Question type.
- Question language.
- Question text.
- Optional image.
- Answer options.
- Correct answer.
- Accepted short answers.
- Numerical tolerance.
- Maximum answer length.
- Marks.
- Negative marks.
- Explanation.
- Difficulty.
- Subject tags.
- Source reference.
- Display order.

For MCQ questions:

- Allow dynamic option creation.
- Allow option removal.
- Allow option reordering.
- Support image-based options.
- Clearly indicate selected correct answers.
- Validate correct-answer configuration.

For short-answer questions:

- Allow multiple accepted answers.
- Provide accepted-answer chips or repeatable inputs.
- Support numerical answers.
- Preview normalization behavior.

Use stable question and option IDs.

Support properly sanitized rich text and mathematical expressions where needed.

Provide a live administrator-only question preview.

The editor must work properly with Sinhala Unicode content.

## 32. QUESTION BANK

Create a reusable question bank.

Support:

- Independent question creation.
- Question editing.
- Question duplication.
- Subject tags.
- Search.
- Language filters.
- Difficulty filters.
- Question type filters.
- Pagination.
- Question preview.
- Adding questions to paper drafts.
- Archiving unused questions.

Changes to question-bank records must not modify existing published paper versions.

Copy question snapshots into immutable published paper versions.

## 33. BULK QUESTION IMPORT

After completing the manual question builder, implement CSV and Excel imports.

Provide:

- Downloadable import templates.
- CSV upload.
- Excel upload.
- UTF-8 Sinhala content support.
- File validation.
- Row validation.
- Import preview.
- Duplicate detection where practical.
- Detailed validation errors.
- Confirmation before import.
- Import success summary.

Support MCQ and short-answer formats.

Do not automatically publish imported questions.

Prevent importing invalid marks, missing answer keys or unsupported question types.

Treat this as a secondary feature after the primary examination flow is functional.

## 34. PAPER VERSIONING

Implement immutable paper versions.

The editable Paper record contains draft information.

Publishing a paper must create an immutable PaperVersion containing:

- Paper title and relevant display metadata.
- Configuration snapshot.
- Question snapshots.
- Answer-key snapshots.
- Question marks.
- Negative marking rules.
- Duration.
- Instructions.
- Question order rules.
- Maximum marks.
- Question count.
- Publication timestamp.

When an administrator edits a published paper:

- Create or modify its draft revision.
- Publish a new immutable version.
- Preserve all previous versions.

Existing attempts must remain connected to their original version.

Never modify historical question snapshots.

Never recalculate previous results using edited answer keys.

Do not combine scores from materially different versions.

Prevent general update endpoints from modifying immutable published versions.

## 35. DATABASE MODELS

Implement appropriate Mongoose schemas for the following collections.

### Examination

- Localized title.
- Slug.
- Localized short description.
- Localized full description.
- Cover image.
- Available languages.
- Featured status.
- Display order.
- Status.
- Created by.
- Updated by.
- Timestamps.

### PaperCategory

- Examination reference.
- Localized title.
- Slug.
- Localized description.
- Cover image.
- Icon.
- Display order.
- Status.
- Timestamps.

### Paper

- Examination reference.
- Category reference.
- Localized title.
- Slug.
- Localized description.
- Cover image.
- Year.
- Language.
- Difficulty.
- Draft configuration.
- Draft questions.
- Current published version reference.
- Status.
- Source reference.
- Created by.
- Updated by.
- Timestamps.

### PaperVersion

- Paper reference.
- Version number.
- Immutable metadata.
- Immutable configuration.
- Immutable question snapshots.
- Total questions.
- Maximum marks.
- Published by.
- Published at.

### Question

- Type.
- Language.
- Question text.
- Images.
- Answer options.
- Correct option IDs.
- Accepted answers.
- Numerical configuration.
- Marks.
- Negative marks.
- Explanation.
- Difficulty.
- Tags.
- Source reference.
- Status.
- Timestamps.

### GuestSession

- Secure guest identifier or hashed token.
- Created at.
- Last active at.
- Optional future candidate reference.

### Attempt

- Guest session reference.
- Nullable future user reference.
- Secure access information.
- Paper reference.
- Paper version reference.
- Candidate nickname.
- Leaderboard consent.
- Status.
- Started at.
- Expires at.
- Last saved at.
- Submitted at.
- Finalized at.
- Current question.
- Question order.
- Option order.
- Visited questions.
- Locked questions.
- Flagged questions.
- Saved answers.
- Answer revisions.
- Correct-answer count.
- Incorrect-answer count.
- Unanswered count.
- Marks earned.
- Marks deducted.
- Final marks.
- Maximum marks.
- Percentage.
- Accuracy.
- Completion duration.
- Pass status.
- Leaderboard moderation state.
- Timestamps.

### Admin

- Name.
- Email.
- Password hash.
- Role.
- Account status.
- Last login.
- Session security metadata.
- Timestamps.

### Media

- Cloudinary public ID.
- Secure URL.
- Original filename.
- File type.
- File size.
- Width.
- Height.
- Uploaded by.
- Timestamps.

### PlatformSetting

- Configurable platform settings.
- Localized content.
- Branding.
- Contact information.
- Feature defaults.
- Timestamps.

### AuditLog

- Administrator reference.
- Action.
- Resource type.
- Resource reference.
- Relevant change metadata.
- Timestamp.

Use appropriate references, indexes, validation and unique constraints.

Create indexes for:

- Public examination discovery.
- Category listing.
- Published paper listing.
- Guest session recovery.
- Active attempts.
- Expired attempts.
- Leaderboard ranking.
- Administrator reporting.

Enforce guest attempt limits atomically.

Do not use TTL indexes that delete historical examination attempts or results.

## 36. REST API ARCHITECTURE

Use versioned REST APIs under:

```text
/api/v1
```

### Public APIs

```text
GET /api/v1/examinations
GET /api/v1/examinations/:slug
GET /api/v1/examinations/:id/categories
GET /api/v1/categories/:id/papers
GET /api/v1/papers
GET /api/v1/papers/:id
GET /api/v1/papers/:id/leaderboard
GET /api/v1/public/settings
GET /api/v1/public/statistics
```

### Guest and examination APIs

```text
POST  /api/v1/guest/session
POST  /api/v1/attempts/start
GET   /api/v1/attempts/:id
GET   /api/v1/attempts/:id/questions/:questionId
PUT   /api/v1/attempts/:id/answers/:questionId
PATCH /api/v1/attempts/:id/progress
POST  /api/v1/attempts/:id/navigate
POST  /api/v1/attempts/:id/submit
GET   /api/v1/attempts/:id/result
GET   /api/v1/attempts/:id/review
```

### Administrator authentication APIs

```text
POST /api/v1/admin/auth/login
POST /api/v1/admin/auth/logout
GET  /api/v1/admin/auth/me
```

### Protected administration resources

Implement appropriate CRUD and custom actions for:

```text
/api/v1/admin/examinations
/api/v1/admin/categories
/api/v1/admin/papers
/api/v1/admin/questions
/api/v1/admin/attempts
/api/v1/admin/leaderboards
/api/v1/admin/media
/api/v1/admin/administrators
/api/v1/admin/settings
/api/v1/admin/audit-logs
/api/v1/admin/analytics
```

Provide custom actions for:

- Paper publishing.
- Paper duplication.
- Draft saving.
- Question reordering.
- Question importing.
- Media uploading.
- Leaderboard moderation.
- Administrator management.

Use consistent response structures.

Success response:

```json
{
  "success": true,
  "message": "Operation completed successfully",
  "data": {}
}
```

Error response:

```json
{
  "success": false,
  "message": "Validation failed",
  "code": "VALIDATION_ERROR",
  "errors": []
}
```

Use appropriate HTTP status codes.

Provide pagination metadata for list endpoints.

Validate route parameters, query parameters and request bodies.

Use explicit safe response serialization.

Never expose correct answers through public discovery or active attempt APIs.

## 37. FRONTEND ROUTES

Implement appropriate routes including:

### Public routes

```text
/
/examinations
/examinations/:examSlug
/examinations/:examSlug/:categorySlug
/papers/:paperSlug
/leaderboards
/about
/contact
/privacy
/terms
```

### Examination routes

```text
/exam/:attemptId
/results/:attemptId
/results/:attemptId/review
/leaderboards/:paperId
```

### Admin routes

```text
/admin/login
/admin
/admin/analytics
/admin/examinations
/admin/examinations/create
/admin/examinations/:id/edit
/admin/categories
/admin/papers
/admin/papers/create
/admin/papers/:id/edit
/admin/papers/:id/questions
/admin/papers/:id/preview
/admin/questions
/admin/attempts
/admin/leaderboards
/admin/media
/admin/administrators
/admin/settings
/admin/audit-logs
```

Use globally unique paper slugs when standalone paper URLs require them.

Implement:

- Protected routes.
- Unauthorized pages.
- Not-found pages.
- Route loading states.
- Route-level lazy loading.
- Proper navigation guards for unsaved changes.

## 38. SINHALA AND ENGLISH LOCALIZATION

Implement complete Sinhala and English interface support using i18next.

Support:

- Public navigation translations.
- Homepage translations.
- Examination discovery translations.
- Examination instructions translations.
- Examination control translations.
- Result translations.
- Leaderboard translations.
- Administrator navigation translations.
- Administrator form translations.
- Validation messages.
- API error message localization.

Persist the selected interface language.

Use appropriate fonts.

Do not rely on automatic machine translation.

Keep interface language and examination content language independent.

Changing the interface language must not change the content of an active examination.

Allow administrators to provide Sinhala and English examination metadata.

Support separate Sinhala and English papers when question content differs.

Use consistent fallback behavior for missing translations.

## 39. CLOUDINARY AND MEDIA MANAGEMENT

Integrate Cloudinary using backend environment variables.

Support uploading:

- Platform logo.
- Homepage imagery.
- Examination covers.
- Category covers.
- Paper covers.
- Question images.
- Answer option images.

Provide:

- Image preview.
- Upload progress.
- Image replacement.
- File validation.
- Size limits.
- Optimized delivery.
- Responsive image sizing.
- Lazy loading.
- Graceful placeholders.
- Reusable media library.

Validate actual file content.

Do not trust file extensions alone.

Do not expose Cloudinary secrets to the frontend.

Prevent deletion of images used by historical paper versions.

Use only original or appropriately licensed sample imagery.

If Cloudinary credentials are not configured, provide clear setup instructions and safe development placeholders without pretending that actual uploads succeeded.

## 40. ADMIN EXAMINATION ATTEMPT MANAGEMENT

Provide an administrator page for viewing examination attempts.

Display:

- Candidate nickname.
- Examination.
- Paper.
- Paper version.
- Attempt status.
- Started time.
- Submission time.
- Duration.
- Final score.
- Percentage.
- Leaderboard eligibility.

Support:

- Search.
- Examination filters.
- Paper filters.
- Date filters.
- Status filters.
- Pagination.
- Attempt detail view.
- Leaderboard exclusion.
- Leaderboard restoration.
- CSV export where appropriate.

Do not allow arbitrary editing of finalized marks through normal admin controls.

Preserve historical result integrity.

Record moderation actions in audit logs.

## 41. PLATFORM SETTINGS

Allow Super Admin users to manage:

- Platform name.
- Logo.
- Tagline.
- Homepage headline.
- Homepage description.
- Homepage imagery.
- Contact email.
- Contact phone.
- Social links.
- Default language.
- Footer content.
- Privacy policy.
- Terms of use.
- Examination disclaimer.
- FAQ content.
- Homepage featured examinations.
- Default leaderboard settings.
- Maintenance mode where appropriate.

Support Sinhala and English localized platform content.

Persist settings in MongoDB.

Provide appropriate defaults.

## 42. SECURITY REQUIREMENTS

Implement:

- Helmet security headers.
- Explicit CORS configuration.
- Secure cookies.
- HTTP-only authentication cookies.
- CSRF protection where applicable.
- Secure password hashing.
- Strong environment secret validation.
- Login rate limiting.
- Public API rate limiting.
- Attempt creation rate limiting.
- Request size limits.
- Request validation.
- NoSQL injection protection.
- XSS protection.
- Rich-text sanitization.
- File upload validation.
- Role-based authorization.
- Guest ownership validation.
- Secure error responses.
- Administrator audit logging.

Never expose:

- MongoDB credentials.
- JWT secrets.
- Cloudinary secrets.
- Administrator password hashes.
- Private guest identifiers.
- Correct answers during active examinations.
- Hidden answer keys after restricted submissions.

Never trust frontend-provided:

- Marks.
- Timer values.
- Completion durations.
- Ranking.
- Answer correctness.
- Navigation permissions.

Implement atomic updates or database transactions where required.

Handle concurrent requests safely.

Prevent IDOR vulnerabilities.

Prevent duplicate submissions.

Prevent stale updates.

Prevent unauthorized question access.

Do not log private authentication credentials or sensitive tokens.

## 43. PRIVACY AND EXAMINATION INTEGRITY

Collect minimal candidate information.

Clearly explain nickname visibility.

Require separate consent for public leaderboard participation.

Provide privacy and terms pages.

Clearly state that Exam Guru is an independent examination preparation platform and is not an official government examination authority.

Do not falsely label model papers as genuine official past papers.

Use only examination content authorized for reproduction.

Avoid invasive monitoring, webcam surveillance and device fingerprinting.

Document that a guest-based practice platform cannot guarantee unique identities or prevent all cheating.

Provide a reasonable documented guest-data retention policy.

Do not collect unnecessary personal information.

## 44. PERFORMANCE AND ACCESSIBILITY

Optimize for Sri Lankan mobile users and slower internet connections.

Implement:

- Route-based code splitting.
- Image optimization.
- Lazy loading.
- Efficient database queries.
- API pagination.
- Debounced search.
- Appropriate caching.
- Skeleton loaders.
- Optimized bundle size.
- Minimal unnecessary API requests.
- Accessible keyboard navigation.
- Screen-reader labels.
- Focus management.
- Sufficient colour contrast.
- Reduced-motion support.
- Touch-friendly controls.

Use private or no-store caching policies for sensitive attempt, result and answer-review endpoints.

Never cache answer keys in public responses.

Ensure all core examination functionality remains usable on small mobile devices.

## 45. SEO REQUIREMENTS

Implement:

- Meaningful page titles.
- Localized meta descriptions.
- Canonical URLs.
- Open Graph metadata.
- Semantic HTML.
- Sitemap for published public pages.
- Robots configuration.
- Descriptive image alt text.
- Clean slugs.
- Appropriate error pages.

Exclude administration and private examination pages from search indexing.

Consider lightweight prerendering for publicly accessible discovery pages if appropriate.

Do not replace the confirmed React Vite architecture with Next.js without approval.

## 46. FUTURE EXTENSIBILITY

Design the architecture to support future features including:

- Candidate registration.
- Candidate login.
- User profiles.
- Personal examination history.
- Bookmarked papers.
- Personal performance analytics.
- Premium examinations.
- Paid papers.
- Payment gateways.
- Subscriptions.
- Coupons.
- Certificates.
- Additional languages.
- AI-assisted question generation.
- AI-assisted marking.
- Mobile applications.

Do not implement these features in version one.

Use clear service boundaries and nullable candidate user references where appropriate.

Avoid unnecessary speculative infrastructure.

## 47. ENVIRONMENT CONFIGURATION

Create:

```text
frontend/.env.example
backend/.env.example
```

Frontend example:

```env
VITE_APP_NAME=Exam Guru
VITE_API_BASE_URL=http://localhost:5000/api/v1
```

Backend example:

```env
NODE_ENV=development
PORT=5000

MONGODB_URI=

JWT_SECRET=
JWT_EXPIRES_IN=1d
GUEST_SESSION_SECRET=

FRONTEND_URL=http://localhost:5173

CLOUDINARY_CLOUD_NAME=
CLOUDINARY_API_KEY=
CLOUDINARY_API_SECRET=

INITIAL_ADMIN_EMAIL=
INITIAL_ADMIN_PASSWORD=
```

Use validated environment configuration.

Do not commit actual credentials.

Ensure `.env` files are included in `.gitignore`.

Do not overwrite existing environment files.

Reject unsafe essential production configuration.

I will provide the MongoDB Atlas connection string and Cloudinary credentials through the backend environment file.

Do not request that credentials be pasted into chat or hardcoded into source files.

## 48. DATABASE SEED DATA

Create a safe development seed script.

Provide clearly labelled original sample content.

Include sample examinations:

- Graduate Teaching Examination.
- Management Service Officers Examination.
- Administrative Service Examination.
- Banking Aptitude Examination.
- General Knowledge and IQ Tests.

Include categories:

- Past Papers placeholder category.
- Model Papers.
- Guessing Papers.
- Mock Examinations.

Include functional sample papers covering:

- English MCQ examination.
- Sinhala MCQ examination.
- Short-answer-only examination.
- Mixed examination.
- Backward-navigation-enabled examination.
- Restricted-navigation examination.
- Short-duration timeout testing examination.

Sample content must allow complete end-to-end testing.

Do not describe sample questions as genuine official past-paper questions.

Do not seed fake production statistics or fake public leaderboard results.

Seed operations must be safe and avoid destructive resets unless explicitly requested.

## 49. TESTING REQUIREMENTS

Implement automated tests for:

### Authentication

- Administrator login.
- Invalid credentials.
- Protected routes.
- Role permissions.
- Logout.
- Deactivated administrators.

### Content management

- Examination creation.
- Examination updates.
- Category management.
- Paper creation.
- Question validation.
- Publishing validation.
- Paper versioning.
- Historical version preservation.

### Examination engine

- Guest session creation.
- Guest attempt ownership.
- Attempt creation.
- Duplicate attempt prevention.
- Attempt restrictions.
- Answer saving.
- Stale answer updates.
- Previous navigation.
- Restricted navigation.
- Question skipping.
- Question randomization.
- Answer option randomization.
- Refresh recovery.
- Reconnection recovery.
- Timer expiration.
- Automatic timeout submission.
- Late answer rejection.
- Manual submission.
- Duplicate submission.
- Concurrent manual and timeout submission.

### Marking

- Single-answer MCQs.
- Multiple-answer MCQs.
- Accepted short answers.
- English case normalization.
- Sinhala Unicode normalization.
- Numerical tolerance.
- Negative marking.
- Unanswered questions.
- Percentage calculation.
- Accuracy calculation.
- Pass thresholds.
- Historical results.

### Leaderboards

- Score ordering.
- Completion duration tie-breaking.
- Stable final ordering.
- Best attempt per guest identity.
- Leaderboard consent.
- Moderation.
- Paper-version isolation.

### Security

- Unauthorized attempt access.
- Hidden answer-key protection.
- Unauthorized admin access.
- Invalid input.
- Invalid uploads.
- Attempts to modify finalized results.

### End-to-end testing

Test the following complete flow:

1. Administrator logs in.
2. Administrator creates an examination.
3. Administrator creates a paper category.
4. Administrator creates a paper.
5. Administrator configures examination settings.
6. Administrator adds MCQ and short-answer questions.
7. Administrator publishes the paper.
8. Candidate discovers the paper.
9. Candidate reads instructions.
10. Candidate enters a nickname.
11. Candidate starts the examination.
12. Candidate answers questions.
13. Candidate submits the examination.
14. Backend calculates results.
15. Candidate views results.
16. Candidate reviews answers.
17. Candidate views leaderboard.

Also test:

- Mobile layouts.
- Sinhala interface rendering.
- English interface rendering.
- Accessibility.
- Internet interruption recovery.
- Browser refresh recovery.

Run tests, lint checks and production builds.

Fix discovered errors.

Never claim a test has passed unless it was actually executed successfully.

## 50. DEPLOYMENT PREPARATION

Prepare the application for deployment using:

- Frontend: Vercel.
- Backend: Render or another compatible always-on Node.js hosting provider.
- Database: MongoDB Atlas.
- Media: Cloudinary.
- Version control: GitHub.

Provide:

- Environment-based API URLs.
- Frontend SPA route fallback configuration.
- Backend start command.
- Production build configuration.
- Health-check endpoint.
- Production CORS configuration.
- HTTPS-compatible cookie configuration.
- Deployment documentation.

Prefer same-site frontend and backend deployment through custom domains or appropriate reverse proxy configuration.

Document cross-site cookie limitations when using different hosting provider domains.

Use an always-on production backend for reliable examination timing and expiration processing.

Do not purchase domains, create paid resources or deploy to external accounts without authorization.

## 51. DOCUMENTATION

Create the following files:

```text
/docs/PRODUCT_REQUIREMENTS.md
/docs/ARCHITECTURE.md
/docs/DATABASE_SCHEMA.md
/docs/API_SPECIFICATION.md
/docs/DESIGN_SYSTEM.md
/docs/IMPLEMENTATION_PLAN.md
/docs/TESTING_CHECKLIST.md
/docs/DEPLOYMENT.md
/docs/PROGRESS.md
/AGENTS.md
/README.md
```

### README

Include:

- Project overview.
- Technology stack.
- Prerequisites.
- Installation.
- Environment configuration.
- MongoDB Atlas setup.
- Cloudinary setup.
- Administrator creation.
- Demo data setup.
- Development commands.
- Testing.
- Production builds.
- Deployment.
- Known limitations.

### AGENTS.md

Document permanent development instructions for future AI coding sessions.

Require future agents to preserve:

- JavaScript architecture.
- MERN stack.
- Exam Guru branding.
- Shared design system.
- Existing working functionality.
- Server-authoritative examination timing.
- Backend marking.
- Guest session security.
- Immutable paper versions.
- Sinhala and English localization.
- Administrator authorization.
- Answer-key confidentiality.

### PROGRESS.md

Continuously record:

- Completed phases.
- Completed features.
- In-progress work.
- Remaining work.
- Changed files.
- Test results.
- Known issues.
- Architectural decisions.
- Next implementation steps.

Keep this file accurate so future Codex sessions can continue without rebuilding existing functionality.

## 52. IMPLEMENTATION PHASES

Implement the application in the following order.

### Phase 1: Foundation

- Inspect repository.
- Initialize applications.
- Configure dependencies.
- Configure environment validation.
- Configure MongoDB.
- Establish frontend routing.
- Build shared design system.
- Create localization foundation.
- Create reusable UI components.
- Establish API architecture.

### Phase 2: Admin Foundation

- Admin authentication.
- Secure admin login.
- Role permissions.
- Protected routes.
- Admin dashboard layout.
- Admin seed script.
- Authentication tests.

### Phase 3: Content Management

- Examination CRUD.
- Category CRUD.
- Media uploads.
- Publication workflows.
- Search and filtering.
- Administrative validation.

### Phase 4: Paper and Question Builder

- Multi-step paper builder.
- Examination configuration.
- Instructions builder.
- MCQ builder.
- Short-answer builder.
- Question bank.
- Draft saving.
- Paper versioning.
- Preview.
- Publishing.

### Phase 5: Public Website

- Homepage.
- Public navigation.
- Examination cards.
- Category cards.
- Paper cards.
- Search.
- Filters.
- Paper details.
- Instructions modal.
- Sinhala and English interface.

### Phase 6: Examination Engine

- Guest sessions.
- Attempt policies.
- Attempt creation.
- Secure question delivery.
- Backend timer.
- Question navigator.
- MCQ answers.
- Short answers.
- Flagging.
- Navigation restrictions.
- Automatic saving.
- Recovery.
- Manual submission.
- Automatic submission.

### Phase 7: Marking and Results

- Backend marking.
- Short-answer matching.
- Negative marking.
- Result calculation.
- Results dashboard.
- Answer review.
- Retry functionality.
- Result sharing.

### Phase 8: Leaderboards and Analytics

- Paper-specific leaderboards.
- Top ten rankings.
- Best attempt per guest.
- Candidate rank.
- Leaderboard moderation.
- Admin attempt management.
- Dashboard analytics.

### Phase 9: Advanced Administration

- Bulk question imports.
- Media library.
- Platform settings.
- Audit logs.
- Additional administrator usability improvements.
- Export functionality.

### Phase 10: Final Quality Assurance

- Complete automated tests.
- Complete end-to-end tests.
- Security review.
- Responsive UI polishing.
- Sinhala and English verification.
- Accessibility review.
- Performance improvements.
- Production builds.
- Deployment documentation.

## 53. DEVELOPMENT EXECUTION INSTRUCTIONS

Do not merely respond with a project plan.

Do not only generate code snippets in chat.

Do not stop after creating documentation.

Work directly inside my current VS Code project.

Create and modify the actual required project files.

Install the required dependencies where permitted.

Implement actual database models, routes, controllers, services, middleware, pages, components, hooks and utilities.

Integrate the frontend with real backend APIs.

Use MongoDB persistence.

Do not leave:

- Fake buttons.
- Nonfunctional navigation.
- Placeholder pages presented as complete.
- Simulated production API calls.
- Hardcoded examination content.
- Hardcoded analytics.
- Fake examination results.
- Fake leaderboards.
- Incomplete security checks.
- Unimplemented essential actions.

If credentials are unavailable, continue implementing all functionality that does not depend on them, use safe local testing approaches where possible, and clearly document what could not be verified.

Make reasonable technical decisions independently.

Do not repeatedly ask for approval regarding ordinary implementation decisions.

Ask only when blocked by essential credentials, an unresolved business requirement, a destructive operation or an external action requiring authorization.

Do not overwrite existing working code unnecessarily.

Do not modify unrelated repositories.

Do not expose secrets.

Do not introduce unnecessary dependencies.

Maintain clean, professional, production-quality source code.

After every completed phase:

1. Inspect the implemented functionality.
2. Run appropriate tests.
3. Run lint checks.
4. Run builds where appropriate.
5. Fix discovered issues.
6. Update PROGRESS.md.
7. Document unresolved problems.
8. Identify the next implementation phase.
9. Leave the application in a runnable state.

Continue through subsequent implementation phases within the available execution context.

If the context or execution limit prevents completing the entire project, finish the current coherent implementation step, preserve working functionality, update PROGRESS.md with the exact remaining work and provide clear continuation instructions.

When beginning a subsequent session, read AGENTS.md and PROGRESS.md, inspect the existing code, verify completed functionality and continue from the next incomplete task.

Never rebuild the entire project simply because a new session has started.

## 54. FINAL ACCEPTANCE CRITERIA

The Exam Guru project is complete only when all essential requirements below are implemented and verified.

### Public website

- Beautiful modern homepage.
- Dynamic examination cards.
- Dynamic category cards.
- Dynamic examination paper cards.
- Search and filtering.
- Functional Sinhala and English language switching.
- Complete mobile responsiveness.

### Admin dashboard

- Secure administrator login.
- Role-based permissions.
- Dynamic examination management.
- Dynamic category management.
- Complete paper builder.
- MCQ question builder.
- Short-answer question builder.
- Question bank.
- Media uploads.
- Draft saving.
- Preview and publication.
- Attempt management.
- Leaderboard moderation.
- Real analytics.
- Platform settings.

### Examination functionality

- Guest access without registration.
- Nickname validation.
- Dynamic examination instructions.
- Configurable attempt restrictions.
- Secure attempt creation.
- Backend-authoritative countdown.
- MCQ answers.
- Short-answer questions.
- Automatic answer saving.
- Question flagging.
- Navigation restrictions.
- Refresh recovery.
- Reconnection recovery.
- Manual submission.
- Automatic timeout submission.

### Results and leaderboards

- Accurate backend marking.
- Correct, incorrect and unanswered statistics.
- Accurate total marks.
- Percentage calculation.
- Pass status when configured.
- Attractive results dashboard.
- Configurable answer review.
- Top ten paper-specific leaderboards.
- Candidate ranking.
- Leaderboard consent.
- Best attempt per guest identity.
- Historical paper version integrity.

### Quality and security

- No exposed answer keys.
- No unauthorized attempt access.
- Secure administrator authentication.
- Proper validation.
- Reliable database persistence.
- Responsive design.
- Accessible interfaces.
- Successful essential automated tests.
- Successful production builds.
- Complete setup documentation.
- Deployment readiness.

## 55. FINAL INSTRUCTION

Begin now by inspecting my current project directory.

Create the necessary project documentation and implementation plan, then immediately start implementing the actual application.

Do not stop after presenting the plan.

Prioritize building a complete, functional, secure and visually premium Exam Guru platform.

Ensure that the public candidate experience and administrative experience both receive exceptional UI/UX attention.

The final application must feel like a professionally developed, modern commercial EdTech platform rather than a simple student project.

Use the confirmed JavaScript-based MERN architecture, MongoDB Atlas, separate frontend and backend folders, Sinhala and English language support, premium indigo branding and all examination functionality specified above.

Proceed with implementation.

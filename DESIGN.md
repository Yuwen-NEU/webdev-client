# Kambaz Quizzes: Design and User Guide

CS 5610 Web Development, Fall 2026, final project.
Yuwen Huang, section CS5610-09.

- Client: https://github.com/Yuwen-NEU/webdev-client (branch `project`)
- Server: https://github.com/Yuwen-NEU/webdev-server (branch `project`)

## 1. Goals

Kambaz is the learning management system built across assignments A1–A6.
The project adds a **Quizzes** section so that:

- **Faculty** can create, edit, preview, publish, and delete quizzes made of
  multiple-choice, true/false, and fill-in-the-blank questions.
- **Students** can see the published quizzes of the courses they are enrolled
  in, take them, and come back later to see their score and answers.

Supporting goals from the project requirements:

- Two kinds of users, chosen at sign-up (Student or Faculty), with
  permissions enforced on the server, not only hidden in the UI.
- Each user sees only their own courses: faculty see courses they created,
  students see courses they enrolled in and can browse all courses to enroll.

## 2. Architecture

```
Browser (Next.js / React)  ──HTTP + session cookie──▶  Express API  ──Mongoose──▶  MongoDB Atlas
  Vercel                                               Render                      database kambaz-project
```

- **Client**: Next.js App Router with client components. Server data is
  cached in **Zustand** stores (courses, modules, assignments, quizzes); the
  signed-in user lives in a React context. Styling is Tailwind utility
  classes. Rich text is edited with **TipTap** and sanitized with **DOMPurify**
  before it is displayed.
- **Server**: Express with `express-session`. Every resource follows the
  course pattern of schema → model → DAO → routes. New in the project:
  `Kambaz/auth.ts` (role checks), `Kambaz/Quizzes/*` (quizzes, grading),
  and `Kambaz/Attempts/*` (student attempts).
- **Database**: MongoDB Atlas. Collections: `users`, `courses`, `modules`,
  `assignments`, `enrollments`, `quizzes`, `attempts`.

### Data model

**Quiz** (`quizzes` collection)

| Field | Notes |
|---|---|
| `_id`, `course` | the quiz belongs to one course |
| `title`, `description` | description is HTML from the rich-text editor |
| `quizType`, `assignmentGroup` | Graded Quiz / Practice Quiz / Graded Survey / Ungraded Survey; Quizzes / Exams / Assignments / Project |
| `points` | always recomputed by the server as the sum of question points |
| `shuffleAnswers`, `hasTimeLimit` + `timeLimit`, `multipleAttempts` + `howManyAttempts` | quiz options |
| `showCorrectAnswers` | Immediately, After the due date, or Never |
| `accessCode`, `oneQuestionAtATime`, `webcamRequired`, `lockQuestionsAfterAnswering` | quiz options |
| `dueDate`, `availableDate`, `untilDate` | ISO date strings (UTC) |
| `published` | students only see published quizzes |
| `questions[]` | embedded questions (see below) |

**Question** (embedded in its quiz): `_id`, `type`, `title`, `points`,
`question` (HTML), and one answer field per type:
`choices[]` with exactly one `correct: true` (multiple choice),
`correctBoolean` (true/false), or `answers[]` (fill in the blank).

**Attempt** (`attempts` collection): `quiz`, `course`, `user`,
`attemptNumber`, `answers[]` (`question`, `answer`, `correct`, `points`),
`score`, `totalPoints`, `submittedAt`.

### API

| Method and path | Who | Purpose |
|---|---|---|
| `GET /api/courses/:cid/quizzes` | signed in | faculty: all quizzes; students: published only, without answers, with their attempt count and last score |
| `POST /api/courses/:cid/quizzes` | faculty | create a quiz with default settings |
| `GET /api/quizzes/:qid` | signed in | one quiz (answers removed for students) |
| `PUT /api/quizzes/:qid` | faculty | update any fields, including publish and questions |
| `DELETE /api/quizzes/:qid` | faculty | delete the quiz and its attempts |
| `POST /api/quizzes/:qid/copy` | faculty | copy the quiz (settings and questions, no attempts) into the course in `courseId`, unpublished |
| `POST /api/quizzes/:qid/start` | signed in | checks availability, attempts left, and the access code before a student sees the questions |
| `POST /api/quizzes/:qid/attempts` | signed in | grade answers; saved for students, not saved for faculty previews |
| `GET /api/quizzes/:qid/attempts/latest` | signed in | the student's last attempt, with correct answers when allowed |

## 3. Design decisions

1. **Questions are embedded in the quiz document.** A quiz has a handful of
   questions that are always loaded, edited, and graded together, so one
   document keeps reads simple and keeps `points` consistent in one update.
   Attempts are a separate collection because they grow with every student
   and every retake.
2. **Grading happens on the server.** Students never receive the correct
   answers (or the access code) while a quiz is open, so they cannot be read
   from the browser's network tab. The server compares answers, saves the
   score, and decides when correct answers may be shown.
3. **Each saved answer records whether it was correct.** If faculty later
   edit a question, a student's past result does not change.
4. **Permissions are enforced on the server.** `requireSignedIn` and
   `requireEditor` guard every route that changes data. Faculty, TAs, and
   admins may edit; students may only read, enroll themselves, take quizzes,
   and edit their own profile (but not their role). The UI hides the same
   controls, but hiding alone is not security.
5. **Dates are stored as ISO strings in UTC.** The editor uses the browser's
   local time and converts on save, so "Available", "Closed", and "Due" mean
   the same moment for the server (which runs in UTC) and for every user.
6. **Faculty preview reuses the student screen.** Preview and Take share
   one component, so faculty see exactly what students see; only the
   preview banner, the Edit Quiz button, and "not saved" differ.
7. **New questions stay local until saved.** "+ New Question" adds a draft
   at the bottom of the list in edit mode; Cancel discards it and Update
   Question saves only the question list, without saving half-finished edits
   on the Details tab.
8. **A quiz closes at its due date.** A quiz is "Closed" once its due date
   has passed (or its Until date, if that comes first). The server applies
   the same rule when a student starts or submits, so a quiz page left open
   cannot be submitted after it closes.
9. **Copies start unpublished.** A copied quiz keeps every setting and
   question but none of the student attempts, so faculty can adjust dates
   before students see it. A copy into the same course gets " (Copy)" added
   to its title so the two can be told apart.

## 4. User guide

### Signing up and courses

1. Open the site, click **Open Kambaz**, then **Sign up**. Choose
   **Student** or **Faculty** in the "I am a" menu.
2. **Faculty:** on the Dashboard, fill in New Course and click **Add**. The
   course appears on your Dashboard.
3. **Students:** the Dashboard starts empty. Click **Enrollments** to see all
   courses, click **Enroll** on the ones you want, then click
   **Enrollments** again to return to your courses.

### Faculty: building a quiz

1. Open a course, then **Quizzes**, then **+ Quiz**. A quiz named
   "Unnamed Quiz" is created and its editor opens.
2. **Details tab:** set the title, instructions, quiz type, assignment
   group, options (shuffle, time limit, multiple attempts, when to show
   correct answers, access code, one question at a time, webcam, lock
   questions), and the Due / Available from / Until dates.
3. **Questions tab:** click **+ New Question**, choose the type, set the
   title, points, and question text, then:
   - Multiple choice: type the answers and select the one correct answer
     with its radio button. **Add Another Answer** adds more.
   - True/False: choose True or False.
   - Fill in the blank: list every accepted answer. Matching ignores
     upper/lower case and extra spaces.
   Click **Update Question** to save it, or **Cancel** to discard.
4. Click **Save** (go to the quiz's details) or **Save & Publish** (publish
   and go to the quiz list). **Cancel** leaves without saving.
5. In the quiz list, click 🚫 to publish or ✅ to unpublish. The ⋮ menu has
   Edit, Delete, Publish/Unpublish, **Copy to…**, and Sort by name, due
   date, or available date.
6. **Copy to…** opens a dialog listing the courses you teach. Pick one and
   click **Copy**. The copy is unpublished and has no student attempts.
7. On a quiz's details screen, **Preview** lets you answer the quiz as a
   student would and shows your score and which questions were wrong.
   Nothing is saved. **Edit Quiz** returns to the questions.

### Students: taking a quiz

1. Open a course, then **Quizzes**. Each quiz shows whether it is
   Available, Closed (past its due date), or "Not available until …", plus
   its due date, points, number of questions, and your last score.
2. Open a quiz and click **Start the Quiz**. Enter the access code if asked.
3. Answer the questions. With "one question at a time", use Next and
   Previous (Previous is hidden when answers lock). A timer shows the time
   left and submits automatically when it reaches zero.
4. Click **Submit Quiz**. The results page shows your score and each
   question in green with ✓ or red with ✗; correct answers appear when the
   quiz allows it.
5. If the quiz allows more attempts, click **Retake the Quiz**. Only your
   last attempt is shown.

## 5. Testing

- API tests (Node scripts against a local server) cover the permission rules
  for signed-out users, students, and faculty, the A6 routes, and the quiz
  routes: defaults, points, publishing, hidden answers, access codes,
  attempt limits, availability dates, grading, and copying (including the
  refusals for students, signed-out users, and unknown courses).
- Browser tests (headless Chrome) walk through the faculty flow (create,
  edit details, add all three question types, publish, sort, copy, preview)
  and the student flow (sign up, enroll, take, results, retake, attempts used
  up, blocked from the editor), plus access codes and answer locking.

## 6. Limitations and future work

- The time limit is enforced in the browser; the server does not yet reject
  late submissions.
- "Webcam Required" is stored and shown to students but not enforced.

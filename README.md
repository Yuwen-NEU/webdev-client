# Kambaz Quizzes (client)

CS 5610 Web Development, Fall 2026, final project by Yuwen Huang
(section CS5610-09).

Kambaz is the course's learning management system. This project adds a
**Quizzes** section: faculty create, edit, preview, publish, and copy
quizzes with multiple-choice, true/false, and fill-in-the-blank questions;
students take them and review their graded attempts. See [DESIGN.md](DESIGN.md) for the
architecture, design decisions, and a user guide.

- Server repository: https://github.com/Yuwen-NEU/webdev-server (branch `project`)
- Stack: HTML, CSS, Tailwind, Next.js / React, Zustand, Node / Express,
  MongoDB

## Demo accounts

| Role | Username | Password |
|---|---|---|
| Faculty | `bruce_banner` | `banner123` |
| Student | `iron_man` | `stark123` |
| Admin | `nick_fury` | `fury123` |

Both demo users are in **Aerodynamics**, which has a sample published quiz.
You can also sign up as a new Student or Faculty user.

## Run locally

1. Start the server (see its README): it listens on http://localhost:4000.
2. In this folder:

   ```bash
   npm install
   npm run dev
   ```

3. Open http://localhost:3000.

`.env.development` points the client at the local server:

```
NEXT_PUBLIC_HTTP_SERVER=http://localhost:4000
```

On Vercel, set `NEXT_PUBLIC_HTTP_SERVER` to the deployed server URL. It is
read at build time, so redeploy after changing it.

## Where things are

| Path | What |
|---|---|
| `app/page.tsx` | Public landing page (project summary, demo accounts, link to `/team`) |
| `app/team/page.tsx` | Team members, sections, and GitHub repositories |
| `app/(kambaz)/account/` | Sign in, sign up (Student / Faculty), profile, admin Users screen, `roles.ts` |
| `app/(kambaz)/dashboard/` | Dashboard: my courses, browse and enroll, faculty course editing |
| `app/(kambaz)/courses/[cid]/quizzes/` | Quiz list, details, editor (Details and Questions tabs), preview, take, results |
| `app/(kambaz)/store/` | Zustand stores (courses, modules, assignments, enrollments, quizzes) |
| `app/(kambaz)/components/` | Rich-text editor (TipTap) and sanitized rich-text display |
| `app/labs/` | Labs 1–6 from the assignments |

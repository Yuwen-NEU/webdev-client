import Link from "next/link";
import "@/app/labs/lab2/tailwind/utilities.css";
import { BRANCH, CLIENT_REPO, MEMBERS, SERVER_REPO } from "./team/info";

// Public landing page for the final project. It lists the team, sections,
// and repositories, and links to the fuller /team page.

const DEMO_ACCOUNTS = [
  {
    role: "Faculty",
    username: "bruce_banner",
    password: "banner123",
    note: "Creates, edits, previews, and publishes quizzes",
  },
  {
    role: "Student",
    username: "iron_man",
    password: "stark123",
    note: "Takes quizzes and sees scores",
  },
  {
    role: "Admin",
    username: "nick_fury",
    password: "fury123",
    note: "Faculty rights plus the Users screen",
  },
];

const STACK = [
  "HTML",
  "CSS",
  "Tailwind",
  "Next.js / React",
  "Zustand",
  "Node / Express",
  "MongoDB (Mongoose)",
];

export default function Landing() {
  return (
    <main
      id="wd-landing"
      className="mx-auto max-w-3xl px-6 py-10 font-sans text-neutral-900"
    >
      <p className="m-0 text-sm font-semibold tracking-wide text-red-600 uppercase">
        CS 5610 Web Development · Fall 2026 · Final Project
      </p>
      <h1 className="mt-1 mb-2 text-4xl font-bold">Kambaz Quizzes</h1>
      <p className="mb-6 text-lg text-neutral-600">
        A Quizzes section for Kambaz, the course&apos;s learning management
        system. Faculty build quizzes with multiple-choice, true/false, and
        fill-in-the-blank questions; students take them and review their graded
        attempts.
      </p>
      <section
        id="wd-landing-team"
        className="mb-6 rounded border border-neutral-200 bg-neutral-50 p-4 text-sm"
      >
        <p className="m-0 mb-1">
          <strong>Team:</strong>{" "}
          {MEMBERS.map((m) => `${m.name} (section ${m.section})`).join(", ")}
        </p>
        <p className="m-0">
          <strong>Source:</strong>{" "}
          <a
            id="wd-landing-github-client"
            href={`${CLIENT_REPO}/tree/${BRANCH}`}
            className="text-blue-600"
          >
            front end
          </a>{" "}
          ·{" "}
          <a
            id="wd-landing-github-server"
            href={`${SERVER_REPO}/tree/${BRANCH}`}
            className="text-blue-600"
          >
            server
          </a>{" "}
          <span className="text-neutral-500">
            (GitHub, branch <code>{BRANCH}</code>)
          </span>
        </p>
      </section>

      <div className="mb-10 flex flex-wrap gap-3">
        <Link
          id="wd-landing-kambaz-link"
          href="/account/signin"
          className="rounded bg-red-600 px-4 py-2 font-medium text-white no-underline"
        >
          Open Kambaz
        </Link>
        <Link
          id="wd-landing-team-link"
          href="/team"
          className="rounded border border-neutral-300 px-4 py-2 font-medium text-neutral-900 no-underline"
        >
          Team &amp; source code
        </Link>
        <Link
          id="wd-landing-labs-link"
          href="/labs"
          className="rounded border border-neutral-300 px-4 py-2 font-medium text-neutral-900 no-underline"
        >
          Labs
        </Link>
      </div>

      <section id="wd-demo" className="mb-8">
        <h2 className="mb-2 text-xl font-semibold">Try it</h2>
        <p className="mb-3 text-sm text-neutral-600">
          Sign in with a demo account, open{" "}
          <strong>Dashboard → Aerodynamics → Quizzes</strong>, and open the
          sample quiz. You can also sign up as a new Student or Faculty user.
          The server sleeps when idle, so the first request can take about 30
          seconds.
        </p>
        <table className="w-full border-collapse text-left text-sm">
          <thead>
            <tr className="border-b border-neutral-300">
              <th className="py-2 pr-4">Role</th>
              <th className="py-2 pr-4">Username</th>
              <th className="py-2 pr-4">Password</th>
              <th className="py-2">What to try</th>
            </tr>
          </thead>
          <tbody>
            {DEMO_ACCOUNTS.map((a) => (
              <tr key={a.username} className="border-b border-neutral-200">
                <td className="py-2 pr-4">{a.role}</td>
                <td className="py-2 pr-4 font-mono">{a.username}</td>
                <td className="py-2 pr-4 font-mono">{a.password}</td>
                <td className="py-2 text-neutral-600">{a.note}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>

      <section id="wd-stack">
        <h2 className="mb-2 text-xl font-semibold">Stack</h2>
        <p className="m-0 text-sm text-neutral-600">{STACK.join(" · ")}</p>
      </section>
    </main>
  );
}

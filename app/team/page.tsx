import Link from "next/link";
import "@/app/labs/lab2/tailwind/utilities.css";

// Project deliverable page, linked from the landing page: full names and
// sections of the team members, plus the client and server repositories.
const CLIENT_REPO = "https://github.com/Yuwen-NEU/webdev-client";
const SERVER_REPO = "https://github.com/Yuwen-NEU/webdev-server";
const BRANCH = "project";

const MEMBERS = [{ name: "Yuwen Huang", section: "CS5610-09" }];

export default function Team() {
  return (
    <main
      id="wd-team-page"
      className="mx-auto max-w-3xl px-6 py-10 font-sans text-neutral-900"
    >
      <Link id="wd-team-home" href="/" className="text-sm text-blue-600">
        ← Kambaz Quizzes
      </Link>
      <h1 className="mt-2 mb-6 text-3xl font-bold">Team and source code</h1>

      <section id="wd-team" className="mb-8">
        <h2 className="mb-2 text-xl font-semibold">Team</h2>
        <table className="w-full border-collapse text-left text-sm">
          <thead>
            <tr className="border-b border-neutral-300">
              <th className="py-2 pr-4">Full name</th>
              <th className="py-2 pr-4">Section</th>
            </tr>
          </thead>
          <tbody>
            {MEMBERS.map((m) => (
              <tr key={m.name} className="wd-team-member border-b border-neutral-200">
                <td className="py-2 pr-4">{m.name}</td>
                <td className="py-2 pr-4">{m.section}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>

      <section id="wd-repos" className="mb-8">
        <h2 className="mb-2 text-xl font-semibold">GitHub repositories</h2>
        <ul className="m-0 list-disc pl-6 text-sm">
          <li className="mb-1">
            Front end (Next.js / React):{" "}
            <a
              id="wd-github-client"
              href={`${CLIENT_REPO}/tree/${BRANCH}`}
              className="text-blue-600"
            >
              {CLIENT_REPO}
            </a>{" "}
            (branch <code>{BRANCH}</code>)
          </li>
          <li className="mb-1">
            Server (Node / Express):{" "}
            <a
              id="wd-github-server"
              href={`${SERVER_REPO}/tree/${BRANCH}`}
              className="text-blue-600"
            >
              {SERVER_REPO}
            </a>{" "}
            (branch <code>{BRANCH}</code>)
          </li>
          <li>
            Design and user guide:{" "}
            <a
              id="wd-design-doc"
              href={`${CLIENT_REPO}/blob/${BRANCH}/DESIGN.md`}
              className="text-blue-600"
            >
              DESIGN.md
            </a>
          </li>
        </ul>
      </section>
    </main>
  );
}

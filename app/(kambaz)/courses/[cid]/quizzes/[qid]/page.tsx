"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { FaPencilAlt } from "react-icons/fa";
import type { Quiz } from "../../../../store/quizzesStore";
import { useIsEditor } from "../../../../account/roles";
import RichText from "../../../../components/RichText";
import * as client from "../client";
import {
  ASSIGNMENT_GROUPS,
  QUIZ_TYPES,
  SHOW_CORRECT_ANSWERS,
  attemptsAllowedOf,
  formatDate,
  labelOf,
  yesNo,
} from "../utils";

const BTN =
  "inline-flex items-center gap-1 rounded border px-3 py-1.5 text-sm no-underline";

export default function QuizDetails() {
  const { cid, qid } = useParams<{ cid: string; qid: string }>();
  const canEdit = useIsEditor();
  const [quiz, setQuiz] = useState<Quiz | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    client
      .findQuizById(qid)
      .then(setQuiz)
      .catch(() => setError("This quiz is not available."));
  }, [qid]);

  if (error) return <p className="text-red-600">{error}</p>;
  if (!quiz) return null;
  return canEdit ? (
    <FacultyDetails cid={cid} quiz={quiz} />
  ) : (
    <StudentDetails cid={cid} quiz={quiz} />
  );
}

function FacultyDetails({ cid, quiz }: { cid: string; quiz: Quiz }) {
  const rows: [string, string][] = [
    ["Quiz Type", labelOf(QUIZ_TYPES, quiz.quizType)],
    ["Points", String(quiz.points)],
    ["Assignment Group", labelOf(ASSIGNMENT_GROUPS, quiz.assignmentGroup)],
    ["Shuffle Answers", yesNo(quiz.shuffleAnswers)],
    [
      "Time Limit",
      quiz.hasTimeLimit ? `${quiz.timeLimit} Minutes` : "No time limit",
    ],
    ["Multiple Attempts", yesNo(quiz.multipleAttempts)],
    ["How Many Attempts", String(attemptsAllowedOf(quiz))],
    [
      "Show Correct Answers",
      labelOf(SHOW_CORRECT_ANSWERS, quiz.showCorrectAnswers),
    ],
    ["Access Code", quiz.accessCode || "None"],
    ["One Question at a Time", yesNo(quiz.oneQuestionAtATime)],
    ["Webcam Required", yesNo(quiz.webcamRequired)],
    ["Lock Questions After Answering", yesNo(quiz.lockQuestionsAfterAnswering)],
  ];
  return (
    <div id="wd-quiz-details" className="max-w-3xl">
      <div className="mb-4 flex flex-wrap justify-center gap-2 border-b border-neutral-300 pb-4">
        <Link
          id="wd-quiz-preview"
          href={`/courses/${cid}/quizzes/${quiz._id}/preview`}
          className={`${BTN} border-neutral-300 bg-neutral-100 text-neutral-900`}
        >
          Preview
        </Link>
        <Link
          id="wd-quiz-edit"
          href={`/courses/${cid}/quizzes/${quiz._id}/edit`}
          className={`${BTN} border-neutral-300 bg-neutral-100 text-neutral-900`}
        >
          <FaPencilAlt /> Edit
        </Link>
      </div>
      <h2 id="wd-quiz-title" className="mb-1 text-2xl font-semibold">
        {quiz.title}
      </h2>
      <p
        className={`mb-4 text-sm font-medium ${quiz.published ? "text-green-700" : "text-neutral-500"}`}
      >
        {quiz.published ? "Published" : "Not published"}
      </p>
      <dl
        id="wd-quiz-summary"
        className="grid grid-cols-[minmax(0,240px)_1fr] gap-x-4 gap-y-2 text-sm"
      >
        {rows.map(([label, value]) => (
          <div key={label} className="contents">
            <dt className="text-right font-semibold">{label}</dt>
            <dd className="m-0">{value}</dd>
          </div>
        ))}
      </dl>
      <DatesTable quiz={quiz} />
    </div>
  );
}

function DatesTable({ quiz }: { quiz: Quiz }) {
  return (
    <table
      id="wd-quiz-dates"
      className="mt-6 w-full border-collapse text-left text-sm"
    >
      <thead>
        <tr className="border-b border-neutral-300">
          <th className="p-2">Due</th>
          <th className="p-2">Available from</th>
          <th className="p-2">Until</th>
        </tr>
      </thead>
      <tbody>
        <tr>
          <td className="p-2">{formatDate(quiz.dueDate) || "-"}</td>
          <td className="p-2">{formatDate(quiz.availableDate) || "-"}</td>
          <td className="p-2">{formatDate(quiz.untilDate) || "-"}</td>
        </tr>
      </tbody>
    </table>
  );
}

function StudentDetails({ cid, quiz }: { cid: string; quiz: Quiz }) {
  const used = quiz.attemptCount ?? 0;
  const allowed = quiz.attemptsAllowed ?? attemptsAllowedOf(quiz);
  const reason =
    quiz.availability === "NOT_YET"
      ? `This quiz is not available until ${formatDate(quiz.availableDate)}.`
      : quiz.availability === "CLOSED"
        ? "This quiz is closed."
        : used >= allowed
          ? "You have used all of your attempts."
          : "";
  return (
    <div id="wd-quiz-details" className="max-w-3xl">
      <h2 id="wd-quiz-title" className="mb-3 text-2xl font-semibold">
        {quiz.title}
      </h2>
      <dl className="mb-4 flex flex-wrap gap-x-6 gap-y-1 border-y border-neutral-300 py-3 text-sm">
        <div>
          <dt className="inline font-semibold">Due </dt>
          <dd className="inline">
            {formatDate(quiz.dueDate) || "No due date"}
          </dd>
        </div>
        <div>
          <dt className="inline font-semibold">Points </dt>
          <dd className="inline">{quiz.points}</dd>
        </div>
        <div>
          <dt className="inline font-semibold">Questions </dt>
          <dd className="inline">{quiz.questions.length}</dd>
        </div>
        <div>
          <dt className="inline font-semibold">Time Limit </dt>
          <dd className="inline">
            {quiz.hasTimeLimit ? `${quiz.timeLimit} Minutes` : "None"}
          </dd>
        </div>
        <div>
          <dt className="inline font-semibold">Attempts </dt>
          <dd className="inline">
            {used} of {allowed} used
          </dd>
        </div>
      </dl>
      {quiz.description && (
        <RichText html={quiz.description} className="mb-4" />
      )}
      {quiz.webcamRequired && (
        <p className="mb-3 rounded bg-yellow-50 p-2 text-sm text-yellow-800">
          This quiz requires a webcam.
        </p>
      )}
      {quiz.hasAccessCode && (
        <p className="mb-3 text-sm text-neutral-600">
          You will need an access code from your instructor to start.
        </p>
      )}
      <div className="flex flex-wrap items-center gap-3">
        {reason ? (
          <p id="wd-quiz-unavailable" className="m-0 font-medium text-red-600">
            {reason}
          </p>
        ) : (
          <Link
            id="wd-start-quiz"
            href={`/courses/${cid}/quizzes/${quiz._id}/take`}
            className={`${BTN} border-red-600 bg-red-600 text-white`}
          >
            {used > 0 ? "Retake the Quiz" : "Start the Quiz"}
          </Link>
        )}
        {used > 0 && (
          <Link
            id="wd-view-last-attempt"
            href={`/courses/${cid}/quizzes/${quiz._id}/results`}
            className="text-sm text-blue-600"
          >
            View your last attempt (score {quiz.lastScore ?? "?"}/{quiz.points})
          </Link>
        )}
      </div>
    </div>
  );
}

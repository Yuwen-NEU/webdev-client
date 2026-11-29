"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { FaBan, FaCheckCircle, FaPlus, FaRocket } from "react-icons/fa";
import { IoEllipsisVertical } from "react-icons/io5";
import { useQuizzesStore, type Quiz } from "../../../store/quizzesStore";
import { useIsEditor } from "../../../account/roles";
import * as client from "./client";
import { availabilityLabel, formatDate } from "./utils";

type SortKey = "name" | "dueDate" | "availableDate";

// Empty dates sort last; names compare case-insensitively.
function compareQuizzes(a: Quiz, b: Quiz, key: SortKey) {
  if (key === "name")
    return a.title.localeCompare(b.title, undefined, { sensitivity: "base" });
  const av = a[key] ? new Date(a[key]).getTime() : Infinity;
  const bv = b[key] ? new Date(b[key]).getTime() : Infinity;
  return av - bv;
}

export default function Quizzes() {
  const { cid } = useParams<{ cid: string }>();
  const router = useRouter();
  const canEdit = useIsEditor();
  const allQuizzes = useQuizzesStore((state) => state.quizzes);
  const setQuizzes = useQuizzesStore((state) => state.setQuizzes);
  const addQuiz = useQuizzesStore((state) => state.addQuiz);
  const updateQuiz = useQuizzesStore((state) => state.updateQuiz);
  const deleteQuiz = useQuizzesStore((state) => state.deleteQuiz);
  const [sortKey, setSortKey] = useState<SortKey | null>(null);
  const [loaded, setLoaded] = useState(false);
  // Captured once per load so "Available" / "Closed" stay stable while open.
  const [now, setNow] = useState(0);

  useEffect(() => {
    client
      .findQuizzesForCourse(cid)
      .then(setQuizzes)
      .catch(() => setQuizzes([]))
      .finally(() => {
        setNow(Date.now());
        setLoaded(true);
      });
  }, [cid, setQuizzes]);

  const quizzes = useMemo(() => {
    const forCourse = allQuizzes.filter((q) => q.course === cid);
    return sortKey
      ? [...forCourse].sort((a, b) => compareQuizzes(a, b, sortKey))
      : forCourse;
  }, [allQuizzes, cid, sortKey]);

  // + Quiz: create with defaults, then go straight to its editor.
  const onAddQuiz = async () => {
    const quiz = await client.createQuiz(cid);
    addQuiz(quiz);
    router.push(`/courses/${cid}/quizzes/${quiz._id}/edit`);
  };
  const onTogglePublish = async (quiz: Quiz) => {
    updateQuiz(
      await client.updateQuiz(quiz._id, { published: !quiz.published }),
    );
  };
  const onDelete = async (quiz: Quiz) => {
    if (
      !window.confirm(
        `Delete "${quiz.title}"? Student attempts are deleted too.`,
      )
    )
      return;
    await client.deleteQuiz(quiz._id);
    deleteQuiz(quiz._id);
  };

  return (
    <div id="wd-quizzes">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <h3 className="m-0 text-xl font-semibold">Quizzes</h3>
        {canEdit && (
          <button
            id="wd-add-quiz"
            type="button"
            onClick={onAddQuiz}
            className="inline-flex items-center gap-1 rounded border border-red-600 bg-red-600 px-3 py-1.5 text-sm font-medium text-white"
          >
            <FaPlus /> Quiz
          </button>
        )}
      </div>

      <div className="mb-3 rounded bg-neutral-200 p-3 text-lg font-semibold">
        Assignment Quizzes
        {sortKey && (
          <span
            id="wd-quiz-sort-label"
            className="ms-2 text-sm font-normal text-neutral-600"
          >
            (sorted by{" "}
            {sortKey === "name"
              ? "name"
              : sortKey === "dueDate"
                ? "due date"
                : "available date"}
            )
          </span>
        )}
      </div>

      {loaded && quizzes.length === 0 && (
        <p
          id="wd-quizzes-empty"
          className="rounded border border-dashed border-neutral-300 p-6 text-center text-neutral-600"
        >
          {canEdit
            ? "No quizzes yet. Click the + Quiz button to add your first quiz."
            : "No quizzes are available in this course yet."}
        </p>
      )}

      <ul id="wd-quiz-list" className="m-0 list-none p-0">
        {loaded &&
          quizzes.map((quiz) => (
            <li
              key={quiz._id}
              className={`wd-quiz-list-item mb-3 flex items-start gap-3 border border-l-[3px] border-neutral-300 bg-white p-3 ${
                quiz.published ? "border-l-green-600" : "border-l-neutral-400"
              }`}
            >
              <FaRocket
                className={`mt-1 shrink-0 text-xl ${quiz.published ? "text-green-700" : "text-neutral-400"}`}
              />
              <div className="min-w-0 flex-1">
                <Link
                  href={`/courses/${cid}/quizzes/${quiz._id}`}
                  className="wd-quiz-link font-semibold text-neutral-900 no-underline hover:underline"
                >
                  {quiz.title}
                </Link>
                <div className="wd-quiz-details mt-1 flex flex-wrap gap-x-2 text-sm text-neutral-600">
                  <span className="wd-quiz-availability font-semibold">
                    {availabilityLabel(quiz, now)}
                  </span>
                  {quiz.dueDate && (
                    <span className="wd-quiz-due">
                      | Due {formatDate(quiz.dueDate)}
                    </span>
                  )}
                  <span className="wd-quiz-points">| {quiz.points} pts</span>
                  <span className="wd-quiz-question-count">
                    | {quiz.questions.length}{" "}
                    {quiz.questions.length === 1 ? "Question" : "Questions"}
                  </span>
                  {!canEdit && quiz.lastScore !== undefined && (
                    <span className="wd-quiz-score font-semibold text-neutral-800">
                      | Score {quiz.lastScore}/{quiz.points}
                    </span>
                  )}
                </div>
              </div>
              {canEdit && (
                <div className="flex shrink-0 items-center gap-3">
                  <button
                    type="button"
                    onClick={() => onTogglePublish(quiz)}
                    className="wd-quiz-publish-toggle cursor-pointer border-0 bg-transparent p-0 text-xl"
                    title={
                      quiz.published
                        ? "Published: click to unpublish"
                        : "Unpublished: click to publish"
                    }
                  >
                    {quiz.published ? (
                      <FaCheckCircle className="text-green-600" />
                    ) : (
                      <FaBan className="text-red-600" />
                    )}
                  </button>
                  <QuizContextMenu
                    quiz={quiz}
                    onEdit={() =>
                      router.push(`/courses/${cid}/quizzes/${quiz._id}`)
                    }
                    onDelete={() => onDelete(quiz)}
                    onTogglePublish={() => onTogglePublish(quiz)}
                    onSort={setSortKey}
                  />
                </div>
              )}
            </li>
          ))}
      </ul>
    </div>
  );
}

function QuizContextMenu({
  quiz,
  onEdit,
  onDelete,
  onTogglePublish,
  onSort,
}: {
  quiz: Quiz;
  onEdit: () => void;
  onDelete: () => void;
  onTogglePublish: () => void;
  onSort: (key: SortKey) => void;
}) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  // Close when clicking anywhere outside the menu.
  useEffect(() => {
    if (!open) return;
    const close = (e: MouseEvent) => {
      if (!ref.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", close);
    return () => document.removeEventListener("mousedown", close);
  }, [open]);

  const item =
    "block w-full cursor-pointer border-0 bg-transparent px-4 py-2 text-left text-sm hover:bg-neutral-100";
  const run = (action: () => void) => () => {
    setOpen(false);
    action();
  };
  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        className="wd-quiz-context-menu-button cursor-pointer border-0 bg-transparent p-0 text-xl"
        onClick={() => setOpen(!open)}
        title="Quiz options"
        aria-haspopup="menu"
        aria-expanded={open}
      >
        <IoEllipsisVertical />
      </button>
      {open && (
        <div
          role="menu"
          className="wd-quiz-context-menu absolute end-0 z-10 mt-1 w-52 rounded border border-neutral-300 bg-white py-1 shadow-lg"
        >
          <button
            type="button"
            role="menuitem"
            className={`wd-quiz-edit ${item}`}
            onClick={run(onEdit)}
          >
            Edit
          </button>
          <button
            type="button"
            role="menuitem"
            className={`wd-quiz-delete ${item} text-red-600`}
            onClick={run(onDelete)}
          >
            Delete
          </button>
          <button
            type="button"
            role="menuitem"
            className={`wd-quiz-publish ${item}`}
            onClick={run(onTogglePublish)}
          >
            {quiz.published ? "Unpublish" : "Publish"}
          </button>
          <div className="mt-1 border-t border-neutral-200 px-4 pt-2 pb-1 text-xs font-semibold text-neutral-500 uppercase">
            Sort quizzes by
          </div>
          <button
            type="button"
            role="menuitem"
            className={`wd-quiz-sort-name ${item}`}
            onClick={run(() => onSort("name"))}
          >
            Name
          </button>
          <button
            type="button"
            role="menuitem"
            className={`wd-quiz-sort-due ${item}`}
            onClick={run(() => onSort("dueDate"))}
          >
            Due date
          </button>
          <button
            type="button"
            role="menuitem"
            className={`wd-quiz-sort-available ${item}`}
            onClick={run(() => onSort("availableDate"))}
          >
            Available date
          </button>
        </div>
      )}
    </div>
  );
}

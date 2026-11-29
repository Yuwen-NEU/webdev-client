"use client";

import { Suspense, useEffect, useState } from "react";
import { useParams, useRouter, useSearchParams } from "next/navigation";
import { FaBan, FaCheckCircle } from "react-icons/fa";
import {
  useQuizzesStore,
  type Question,
  type Quiz,
} from "../../../../../store/quizzesStore";
import { useAccountContext } from "../../../../../account/AccountContext";
import { useIsEditor } from "../../../../../account/roles";
import * as client from "../../client";
import { sumPoints } from "../../utils";
import DetailsEditor from "./DetailsEditor";
import QuestionsEditor from "./QuestionsEditor";

type Tab = "details" | "questions";

// useSearchParams (for ?tab=questions) must sit inside Suspense (Next 16).
export default function QuizEditorPage() {
  return (
    <Suspense fallback={null}>
      <QuizEditor />
    </Suspense>
  );
}

function QuizEditor() {
  const { cid, qid } = useParams<{ cid: string; qid: string }>();
  const router = useRouter();
  const searchParams = useSearchParams();
  const canEdit = useIsEditor();
  const { sessionChecked } = useAccountContext();
  const updateQuizInStore = useQuizzesStore((state) => state.updateQuiz);
  const [tab, setTab] = useState<Tab>(
    searchParams.get("tab") === "questions" ? "questions" : "details",
  );
  // Local draft of the Details fields: nothing reaches the server until Save.
  const [draft, setDraft] = useState<Quiz | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    client
      .findQuizById(qid)
      .then(setDraft)
      .catch(() => setError("Quiz not found."));
  }, [qid]);
  // Students can't edit; send them to the quiz's details screen.
  useEffect(() => {
    if (sessionChecked && !canEdit)
      router.replace(`/courses/${cid}/quizzes/${qid}`);
  }, [sessionChecked, canEdit, router, cid, qid]);

  if (error) return <p className="text-red-600">{error}</p>;
  if (!draft || !canEdit) return null;

  const showTab = (next: Tab) => {
    setTab(next);
    router.replace(`/courses/${cid}/quizzes/${qid}/edit?tab=${next}`, {
      scroll: false,
    });
  };
  const save = async (publish: boolean) => {
    const updates: Partial<Quiz> = {
      ...draft,
      // Number boxes may be left empty while typing; never save below 1.
      timeLimit: Math.max(1, Number(draft.timeLimit) || 20),
      howManyAttempts: Math.max(1, Number(draft.howManyAttempts) || 1),
      ...(publish ? { published: true } : {}),
    };
    const saved = await client.updateQuiz(qid, updates);
    updateQuizInStore(saved);
    // Save -> Quiz Details; Save & Publish -> Quiz List.
    router.push(
      publish ? `/courses/${cid}/quizzes` : `/courses/${cid}/quizzes/${qid}`,
    );
  };
  // Questions are saved one at a time ("Update Question"), without touching
  // any unsaved Details edits in the draft.
  const saveQuestions = async (questions: Question[]) => {
    const saved = await client.updateQuiz(qid, { questions });
    updateQuizInStore(saved);
    setDraft((d) =>
      d ? { ...d, questions: saved.questions, points: saved.points } : d,
    );
  };

  const tabClass = (t: Tab) =>
    `-mb-px cursor-pointer border px-4 py-2 text-sm ${
      tab === t
        ? "rounded-t border-neutral-300 border-b-white bg-white font-semibold text-red-600"
        : "border-transparent bg-transparent text-neutral-600 hover:text-red-600"
    }`;
  return (
    <div id="wd-quiz-editor" className="max-w-4xl">
      <div className="mb-3 flex flex-wrap items-center justify-end gap-4 text-sm">
        <span id="wd-quiz-editor-points" className="font-semibold">
          Points {sumPoints(draft.questions)}
        </span>
        <span className="inline-flex items-center gap-1 text-neutral-600">
          {draft.published ? (
            <>
              <FaCheckCircle className="text-green-600" /> Published
            </>
          ) : (
            <>
              <FaBan className="text-red-600" /> Not Published
            </>
          )}
        </span>
      </div>
      <div role="tablist" className="mb-4 flex border-b border-neutral-300">
        <button
          type="button"
          role="tab"
          id="wd-quiz-details-tab"
          aria-selected={tab === "details"}
          className={tabClass("details")}
          onClick={() => showTab("details")}
        >
          Details
        </button>
        <button
          type="button"
          role="tab"
          id="wd-quiz-questions-tab"
          aria-selected={tab === "questions"}
          className={tabClass("questions")}
          onClick={() => showTab("questions")}
        >
          Questions
        </button>
      </div>

      {tab === "details" ? (
        <DetailsEditor
          quiz={draft}
          onChange={(patch) => setDraft({ ...draft, ...patch })}
        />
      ) : (
        <QuestionsEditor questions={draft.questions} onSave={saveQuestions} />
      )}

      <hr className="my-4 border-neutral-300" />
      <div className="flex flex-wrap justify-end gap-2">
        <button
          type="button"
          id="wd-quiz-cancel"
          onClick={() => router.push(`/courses/${cid}/quizzes`)}
          className="rounded border border-neutral-300 bg-neutral-100 px-3 py-1.5 text-sm"
        >
          Cancel
        </button>
        <button
          type="button"
          id="wd-quiz-save-publish"
          onClick={() => save(true)}
          className="rounded border border-neutral-300 bg-neutral-100 px-3 py-1.5 text-sm"
        >
          Save &amp; Publish
        </button>
        <button
          type="button"
          id="wd-quiz-save"
          onClick={() => save(false)}
          className="rounded border border-red-600 bg-red-600 px-3 py-1.5 text-sm text-white"
        >
          Save
        </button>
      </div>
    </div>
  );
}

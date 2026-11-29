"use client";

import { useState } from "react";
import { FaCheck, FaPencilAlt, FaPlus, FaTrash } from "react-icons/fa";
import type { Question } from "../../../../../store/quizzesStore";
import RichText from "../../../../../components/RichText";
import { QUESTION_TYPES, labelOf, newQuestion, sumPoints } from "../../utils";
import QuestionEditor from "./QuestionEditor";

// `questions` are the saved questions. New questions stay local (drafts)
// until their Update Question button saves them at the bottom of the list.
export default function QuestionsEditor({
  questions,
  onSave,
}: {
  questions: Question[];
  onSave: (questions: Question[]) => Promise<void>;
}) {
  const [drafts, setDrafts] = useState<Question[]>([]);
  const [editing, setEditing] = useState<string[]>([]);
  const isDraft = (id: string) => drafts.some((d) => d._id === id);
  const stopEditing = (id: string) =>
    setEditing((ids) => ids.filter((x) => x !== id));

  const onNewQuestion = () => {
    const question = newQuestion();
    setDrafts([...drafts, question]);
    setEditing([...editing, question._id]); // new questions open in edit mode
  };
  const onCancel = (id: string) => {
    if (isDraft(id)) setDrafts(drafts.filter((d) => d._id !== id));
    stopEditing(id);
  };
  const onUpdate = async (question: Question) => {
    const saved = isDraft(question._id)
      ? [...questions, question]
      : questions.map((q) => (q._id === question._id ? question : q));
    await onSave(saved);
    setDrafts(drafts.filter((d) => d._id !== question._id));
    stopEditing(question._id);
  };
  const onDelete = async (question: Question) => {
    if (!window.confirm(`Delete "${question.title}"?`)) return;
    await onSave(questions.filter((q) => q._id !== question._id));
  };

  const all = [...questions, ...drafts];
  return (
    <div id="wd-quiz-questions-editor">
      <p className="mb-3 text-sm text-neutral-600">
        <span
          id="wd-quiz-questions-points"
          className="font-semibold text-neutral-900"
        >
          Points: {sumPoints(questions)}
        </span>{" "}
        across {questions.length} saved{" "}
        {questions.length === 1 ? "question" : "questions"}.
      </p>
      {all.length === 0 && (
        <p
          id="wd-quiz-questions-empty"
          className="rounded border border-dashed border-neutral-300 p-6 text-center text-neutral-600"
        >
          This quiz has no questions yet. Click + New Question to add one.
        </p>
      )}
      <ol className="m-0 list-none p-0">
        {all.map((question, index) => (
          <li key={question._id} className="wd-quiz-question mb-4">
            {editing.includes(question._id) ? (
              <QuestionEditor
                initial={question}
                onCancel={() => onCancel(question._id)}
                onUpdate={onUpdate}
              />
            ) : (
              <QuestionPreview
                number={index + 1}
                question={question}
                onEdit={() => setEditing([...editing, question._id])}
                onDelete={() => onDelete(question)}
              />
            )}
          </li>
        ))}
      </ol>
      <div className="flex justify-center">
        <button
          type="button"
          id="wd-new-question"
          onClick={onNewQuestion}
          className="inline-flex items-center gap-1 rounded border border-neutral-300 bg-neutral-100 px-3 py-1.5 text-sm"
        >
          <FaPlus /> New Question
        </button>
      </div>
    </div>
  );
}

// Read-only card: what the question looks like plus its correct answer(s).
function QuestionPreview({
  number,
  question,
  onEdit,
  onDelete,
}: {
  number: number;
  question: Question;
  onEdit: () => void;
  onDelete: () => void;
}) {
  return (
    <div className="rounded border border-neutral-300 bg-white">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-neutral-300 bg-neutral-100 px-3 py-2">
        <span className="font-semibold">
          {number}. {question.title}{" "}
          <span className="text-sm font-normal text-neutral-500">
            ({labelOf(QUESTION_TYPES, question.type)})
          </span>
        </span>
        <span className="flex items-center gap-3 text-sm">
          <span>{question.points} pts</span>
          <button
            type="button"
            className="wd-edit-question cursor-pointer border-0 bg-transparent p-0 inline-flex items-center gap-1 text-blue-600"
            onClick={onEdit}
          >
            <FaPencilAlt /> Edit
          </button>
          <button
            type="button"
            className="wd-delete-question cursor-pointer border-0 bg-transparent p-0 text-red-600"
            onClick={onDelete}
            title="Delete question"
          >
            <FaTrash />
          </button>
        </span>
      </div>
      <div className="p-3 text-sm">
        <RichText
          html={question.question || "<p><em>No question text yet.</em></p>"}
          className="mb-2"
        />
        {question.type === "MULTIPLE_CHOICE" && (
          <ul className="m-0 list-none p-0">
            {question.choices.map((c) => (
              <li
                key={c._id}
                className={`flex items-center gap-2 py-0.5 ${c.correct ? "font-semibold text-green-700" : ""}`}
              >
                {c.correct ? (
                  <FaCheck />
                ) : (
                  <span className="inline-block w-[14px]" />
                )}
                {c.text}
              </li>
            ))}
          </ul>
        )}
        {question.type === "TRUE_FALSE" && (
          <p className="m-0 font-semibold text-green-700">
            Correct answer: {question.correctBoolean ? "True" : "False"}
          </p>
        )}
        {question.type === "FILL_IN_BLANK" && (
          <p className="m-0 font-semibold text-green-700">
            Accepted answers: {(question.answers ?? []).join(", ")}
          </p>
        )}
      </div>
    </div>
  );
}

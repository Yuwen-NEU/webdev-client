"use client";

import { useState } from "react";
import { FaPlus, FaTrash } from "react-icons/fa";
import type { Question, QuestionType } from "../../../../../store/quizzesStore";
import RichTextEditor from "../../../../../components/RichTextEditor";
import { QUESTION_TYPES, newId, newQuestion } from "../../utils";

const INPUT = "rounded border border-neutral-300 bg-white px-2 py-1 text-sm";
const INSTRUCTIONS: Record<QuestionType, string> = {
  MULTIPLE_CHOICE:
    "Enter your question and multiple answers, then select the one correct answer.",
  TRUE_FALSE:
    "Enter your question text, then select if True or False is the correct answer.",
  FILL_IN_BLANK:
    "Enter your question text, then define all possible correct answers for the blank. Students will see the question followed by a small text box to type their answer. Answers are not case-sensitive.",
};

// Returns a cleaned copy ready to save, or an error message.
function validate(q: Question): { question?: Question; error?: string } {
  if (!q.title.trim()) return { error: "Give the question a title." };
  if (!(q.points >= 0)) return { error: "Points must be 0 or more." };
  if (q.type === "MULTIPLE_CHOICE") {
    const choices = q.choices.filter((c) => c.text.trim() !== "");
    if (choices.length < 2) return { error: "Add at least two answers." };
    if (choices.filter((c) => c.correct).length !== 1) {
      return { error: "Select exactly one correct answer (with text)." };
    }
    return { question: { ...q, choices } };
  }
  if (q.type === "FILL_IN_BLANK") {
    const answers = (q.answers ?? []).map((a) => a.trim()).filter(Boolean);
    if (answers.length === 0)
      return { error: "Add at least one possible answer." };
    return { question: { ...q, answers } };
  }
  return { question: q };
}

// Edit form for one question. Changes stay local until Update Question.
export default function QuestionEditor({
  initial,
  onCancel,
  onUpdate,
}: {
  initial: Question;
  onCancel: () => void;
  onUpdate: (question: Question) => Promise<void>;
}) {
  const [q, setQ] = useState<Question>(initial);
  const [error, setError] = useState("");

  // Switching type keeps the shared fields and fills in the new type's.
  const setType = (type: QuestionType) =>
    setQ({
      ...q,
      type,
      choices: q.choices?.length ? q.choices : newQuestion().choices,
      correctBoolean: q.correctBoolean ?? true,
      answers: q.answers?.length ? q.answers : [""],
    });
  const setChoice = (id: string, patch: { text?: string; correct?: boolean }) =>
    setQ({
      ...q,
      choices: q.choices.map((c) =>
        c._id === id
          ? { ...c, ...patch }
          : patch.correct // only one correct answer
            ? { ...c, correct: false }
            : c,
      ),
    });
  const answers = q.answers ?? [];
  const save = async () => {
    const result = validate(q);
    if (result.error || !result.question) {
      setError(result.error ?? "");
      return;
    }
    await onUpdate(result.question);
  };

  return (
    <div className="wd-question-editor rounded border border-neutral-400 bg-white">
      <div className="flex flex-wrap items-center gap-2 border-b border-neutral-300 bg-neutral-100 p-3">
        <input
          aria-label="Question title"
          className={`wd-question-title ${INPUT} min-w-0 flex-1`}
          value={q.title}
          onChange={(e) => setQ({ ...q, title: e.target.value })}
        />
        <select
          aria-label="Question type"
          className={`wd-question-type ${INPUT}`}
          value={q.type}
          onChange={(e) => setType(e.target.value as QuestionType)}
        >
          {QUESTION_TYPES.map((t) => (
            <option key={t.value} value={t.value}>
              {t.label}
            </option>
          ))}
        </select>
        <label className="flex items-center gap-1 text-sm">
          pts:
          <input
            type="number"
            min={0}
            aria-label="Points"
            className={`wd-question-points ${INPUT} w-20`}
            value={q.points}
            onChange={(e) => setQ({ ...q, points: Number(e.target.value) })}
          />
        </label>
      </div>
      <div className="p-3">
        <p className="mb-3 text-sm text-neutral-600">{INSTRUCTIONS[q.type]}</p>
        <div className="mb-1 text-sm font-semibold">Question:</div>
        <div className="mb-4">
          <RichTextEditor
            value={q.question}
            onChange={(question) => setQ({ ...q, question })}
          />
        </div>
        <div className="mb-2 text-sm font-semibold">Answers:</div>

        {q.type === "MULTIPLE_CHOICE" && (
          <div className="wd-mc-choices">
            {q.choices.map((choice) => (
              <div key={choice._id} className="mb-2 flex items-start gap-2">
                <label
                  className={`flex w-36 shrink-0 items-center gap-1 pt-2 text-sm ${choice.correct ? "font-semibold text-green-700" : "text-neutral-600"}`}
                >
                  <input
                    type="radio"
                    name={`correct-${q._id}`}
                    checked={!!choice.correct}
                    onChange={() => setChoice(choice._id, { correct: true })}
                  />
                  {choice.correct ? "Correct Answer" : "Possible Answer"}
                </label>
                <textarea
                  rows={2}
                  className={`wd-mc-choice-text ${INPUT} min-w-0 flex-1`}
                  value={choice.text}
                  onChange={(e) =>
                    setChoice(choice._id, { text: e.target.value })
                  }
                />
                <button
                  type="button"
                  className="mt-2 cursor-pointer border-0 bg-transparent p-0 text-red-600"
                  title="Remove answer"
                  onClick={() =>
                    setQ({
                      ...q,
                      choices: q.choices.filter((c) => c._id !== choice._id),
                    })
                  }
                >
                  <FaTrash />
                </button>
              </div>
            ))}
            <button
              type="button"
              className="wd-add-choice cursor-pointer border-0 bg-transparent p-0 inline-flex items-center gap-1 text-sm text-red-600"
              onClick={() =>
                setQ({
                  ...q,
                  choices: [
                    ...q.choices,
                    { _id: newId(), text: "", correct: false },
                  ],
                })
              }
            >
              <FaPlus /> Add Another Answer
            </button>
          </div>
        )}

        {q.type === "TRUE_FALSE" && (
          <div className="wd-tf-answer flex flex-col gap-2 text-sm">
            {[true, false].map((value) => (
              <label
                key={String(value)}
                className={`flex items-center gap-2 ${q.correctBoolean === value ? "font-semibold text-green-700" : ""}`}
              >
                <input
                  type="radio"
                  name={`tf-${q._id}`}
                  checked={q.correctBoolean === value}
                  onChange={() => setQ({ ...q, correctBoolean: value })}
                />
                {value ? "True" : "False"}
              </label>
            ))}
          </div>
        )}

        {q.type === "FILL_IN_BLANK" && (
          <div className="wd-blank-answers">
            {answers.map((answer, i) => (
              <div key={i} className="mb-2 flex items-center gap-2">
                <span className="w-36 shrink-0 text-sm text-neutral-600">
                  Possible Answer
                </span>
                <input
                  className={`wd-blank-answer ${INPUT} min-w-0 flex-1`}
                  value={answer}
                  onChange={(e) =>
                    setQ({
                      ...q,
                      answers: answers.map((a, j) =>
                        j === i ? e.target.value : a,
                      ),
                    })
                  }
                />
                <button
                  type="button"
                  className="cursor-pointer border-0 bg-transparent p-0 text-red-600"
                  title="Remove answer"
                  onClick={() =>
                    setQ({ ...q, answers: answers.filter((_, j) => j !== i) })
                  }
                >
                  <FaTrash />
                </button>
              </div>
            ))}
            <button
              type="button"
              className="wd-add-blank-answer cursor-pointer border-0 bg-transparent p-0 inline-flex items-center gap-1 text-sm text-red-600"
              onClick={() => setQ({ ...q, answers: [...answers, ""] })}
            >
              <FaPlus /> Add Another Answer
            </button>
          </div>
        )}

        {error && (
          <p className="wd-question-error mt-3 text-sm text-red-600">{error}</p>
        )}
        <div className="mt-4 flex justify-end gap-2">
          <button
            type="button"
            className="wd-cancel-question rounded border border-neutral-300 bg-neutral-100 px-3 py-1.5 text-sm"
            onClick={onCancel}
          >
            Cancel
          </button>
          <button
            type="button"
            className="wd-update-question rounded border border-red-600 bg-red-600 px-3 py-1.5 text-sm text-white"
            onClick={save}
          >
            Update Question
          </button>
        </div>
      </div>
    </div>
  );
}

"use client";

import type { ReactNode } from "react";
import type { Quiz } from "../../../../../store/quizzesStore";
import RichTextEditor from "../../../../../components/RichTextEditor";
import {
  ASSIGNMENT_GROUPS,
  QUIZ_TYPES,
  SHOW_CORRECT_ANSWERS,
  fromLocalInput,
  sumPoints,
  toLocalInput,
} from "../../utils";

const INPUT =
  "w-full rounded border border-neutral-300 bg-white px-3 py-2 text-sm";
const ROW = "mb-4 grid grid-cols-1 gap-2 md:grid-cols-[180px_1fr] md:gap-4";
const LABEL = "pt-2 text-sm md:text-right";

function Row({
  label,
  htmlFor,
  children,
}: {
  label: string;
  htmlFor?: string;
  children: ReactNode;
}) {
  return (
    <div className={ROW}>
      <label htmlFor={htmlFor} className={LABEL}>
        {label}
      </label>
      <div>{children}</div>
    </div>
  );
}

function Check({
  id,
  label,
  checked,
  onChange,
}: {
  id: string;
  label: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
}) {
  return (
    <label htmlFor={id} className="mb-2 flex items-center gap-2 text-sm">
      <input
        id={id}
        type="checkbox"
        checked={checked}
        onChange={(e) => onChange(e.target.checked)}
      />
      {label}
    </label>
  );
}

// Every Quiz Details field from the spec ("Assigned to" is ignored).
export default function DetailsEditor({
  quiz,
  onChange,
}: {
  quiz: Quiz;
  onChange: (patch: Partial<Quiz>) => void;
}) {
  return (
    <div id="wd-quiz-details-editor">
      <div className="mb-4">
        <label
          htmlFor="wd-quiz-title-input"
          className="mb-1 block text-sm font-medium"
        >
          Quiz Title
        </label>
        <input
          id="wd-quiz-title-input"
          className={INPUT}
          value={quiz.title}
          onChange={(e) => onChange({ title: e.target.value })}
        />
      </div>
      <div className="mb-6">
        <span className="mb-1 block text-sm font-medium">
          Quiz Instructions
        </span>
        <RichTextEditor
          key={quiz._id}
          id="wd-quiz-description"
          value={quiz.description}
          onChange={(description) => onChange({ description })}
        />
      </div>

      <Row label="Quiz Type" htmlFor="wd-quiz-type">
        <select
          id="wd-quiz-type"
          className={INPUT}
          value={quiz.quizType}
          onChange={(e) => onChange({ quizType: e.target.value })}
        >
          {QUIZ_TYPES.map((o) => (
            <option key={o.value} value={o.value}>
              {o.label}
            </option>
          ))}
        </select>
      </Row>
      <Row label="Points" htmlFor="wd-quiz-points">
        <input
          id="wd-quiz-points"
          className={`${INPUT} bg-neutral-100`}
          value={sumPoints(quiz.questions)}
          readOnly
        />
        <p className="mt-1 text-xs text-neutral-500">
          The sum of the points of all questions.
        </p>
      </Row>
      <Row label="Assignment Group" htmlFor="wd-quiz-group">
        <select
          id="wd-quiz-group"
          className={INPUT}
          value={quiz.assignmentGroup}
          onChange={(e) => onChange({ assignmentGroup: e.target.value })}
        >
          {ASSIGNMENT_GROUPS.map((o) => (
            <option key={o.value} value={o.value}>
              {o.label}
            </option>
          ))}
        </select>
      </Row>

      <Row label="Options">
        <div className="rounded border border-neutral-300 p-4">
          <Check
            id="wd-quiz-shuffle"
            label="Shuffle Answers"
            checked={quiz.shuffleAnswers}
            onChange={(v) => onChange({ shuffleAnswers: v })}
          />
          <div className="mb-2 flex flex-wrap items-center gap-2">
            <Check
              id="wd-quiz-has-time-limit"
              label="Time Limit"
              checked={quiz.hasTimeLimit}
              onChange={(v) => onChange({ hasTimeLimit: v })}
            />
            {quiz.hasTimeLimit && (
              <label className="mb-2 flex items-center gap-2 text-sm">
                <input
                  id="wd-quiz-time-limit"
                  type="number"
                  min={1}
                  className="w-20 rounded border border-neutral-300 px-2 py-1"
                  value={quiz.timeLimit || ""}
                  onChange={(e) =>
                    onChange({
                      timeLimit: Number(e.target.value),
                    })
                  }
                />
                Minutes
              </label>
            )}
          </div>
          <div className="mb-2 flex flex-wrap items-center gap-2">
            <Check
              id="wd-quiz-multiple-attempts"
              label="Allow Multiple Attempts"
              checked={quiz.multipleAttempts}
              onChange={(v) => onChange({ multipleAttempts: v })}
            />
            {quiz.multipleAttempts && (
              <label className="mb-2 flex items-center gap-2 text-sm">
                How many attempts
                <input
                  id="wd-quiz-how-many-attempts"
                  type="number"
                  min={1}
                  className="w-20 rounded border border-neutral-300 px-2 py-1"
                  value={quiz.howManyAttempts || ""}
                  onChange={(e) =>
                    onChange({
                      howManyAttempts: Number(e.target.value),
                    })
                  }
                />
              </label>
            )}
          </div>
          <label htmlFor="wd-quiz-show-correct" className="mb-1 block text-sm">
            Show Correct Answers
          </label>
          <select
            id="wd-quiz-show-correct"
            className={`${INPUT} mb-3`}
            value={quiz.showCorrectAnswers}
            onChange={(e) => onChange({ showCorrectAnswers: e.target.value })}
          >
            {SHOW_CORRECT_ANSWERS.map((o) => (
              <option key={o.value} value={o.value}>
                {o.label}
              </option>
            ))}
          </select>
          <label htmlFor="wd-quiz-access-code" className="mb-1 block text-sm">
            Access Code
          </label>
          <input
            id="wd-quiz-access-code"
            className={`${INPUT} mb-3`}
            placeholder="Leave blank for no access code"
            value={quiz.accessCode ?? ""}
            onChange={(e) => onChange({ accessCode: e.target.value })}
          />
          <Check
            id="wd-quiz-one-at-a-time"
            label="One Question at a Time"
            checked={quiz.oneQuestionAtATime}
            onChange={(v) => onChange({ oneQuestionAtATime: v })}
          />
          <Check
            id="wd-quiz-webcam"
            label="Webcam Required"
            checked={quiz.webcamRequired}
            onChange={(v) => onChange({ webcamRequired: v })}
          />
          <Check
            id="wd-quiz-lock"
            label="Lock Questions After Answering"
            checked={quiz.lockQuestionsAfterAnswering}
            onChange={(v) => onChange({ lockQuestionsAfterAnswering: v })}
          />
        </div>
      </Row>

      <Row label="Assign">
        <div className="rounded border border-neutral-300 p-4">
          <label
            htmlFor="wd-quiz-due-date"
            className="mb-1 block text-sm font-semibold"
          >
            Due
          </label>
          <input
            id="wd-quiz-due-date"
            type="datetime-local"
            className={`${INPUT} mb-4`}
            value={toLocalInput(quiz.dueDate)}
            onChange={(e) =>
              onChange({ dueDate: fromLocalInput(e.target.value) })
            }
          />
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="wd-quiz-available-date"
                className="mb-1 block text-sm font-semibold"
              >
                Available from
              </label>
              <input
                id="wd-quiz-available-date"
                type="datetime-local"
                className={INPUT}
                value={toLocalInput(quiz.availableDate)}
                onChange={(e) =>
                  onChange({ availableDate: fromLocalInput(e.target.value) })
                }
              />
            </div>
            <div>
              <label
                htmlFor="wd-quiz-until-date"
                className="mb-1 block text-sm font-semibold"
              >
                Until
              </label>
              <input
                id="wd-quiz-until-date"
                type="datetime-local"
                className={INPUT}
                value={toLocalInput(quiz.untilDate)}
                onChange={(e) =>
                  onChange({ untilDate: fromLocalInput(e.target.value) })
                }
              />
            </div>
          </div>
        </div>
      </Row>
    </div>
  );
}

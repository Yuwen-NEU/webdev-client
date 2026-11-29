"use client";

import { FaCheck, FaTimes } from "react-icons/fa";
import type { AttemptAnswer, Question } from "../../../store/quizzesStore";
import RichText from "../../../components/RichText";

// Read-only review of a graded attempt: each question is green with a check
// when answered correctly and red with an X when not. Correct answers are
// only shown when `showCorrect` is true (and the server sent them).
export default function QuizReview({
  questions,
  answers,
  showCorrect,
}: {
  questions: Question[];
  answers: AttemptAnswer[];
  showCorrect: boolean;
}) {
  const byQuestion = new Map(answers.map((a) => [a.question, a]));
  return (
    <ol id="wd-quiz-review" className="m-0 list-none p-0">
      {questions.map((question, index) => {
        const result = byQuestion.get(question._id);
        const correct = !!result?.correct;
        const given = result?.answer ?? "";
        return (
          <li
            key={question._id}
            className={`wd-review-question mb-4 rounded border-2 bg-white ${correct ? "wd-correct border-green-600" : "wd-incorrect border-red-600"}`}
          >
            <div
              className={`flex items-center justify-between gap-2 px-3 py-2 ${correct ? "bg-green-50" : "bg-red-50"}`}
            >
              <span className="flex items-center gap-2 font-semibold">
                {correct ? (
                  <FaCheck className="text-green-600" title="Correct" />
                ) : (
                  <FaTimes className="text-red-600" title="Incorrect" />
                )}
                Question {index + 1}: {question.title}
              </span>
              <span className="text-sm">
                {result?.points ?? 0} / {question.points} pts
              </span>
            </div>
            <div className="p-3 text-sm">
              <RichText html={question.question} className="mb-3" />
              {question.type === "MULTIPLE_CHOICE" && (
                <ul className="m-0 list-none p-0">
                  {question.choices.map((choice) => {
                    const picked = choice._id === given;
                    return (
                      <li
                        key={choice._id}
                        className={`mb-1 flex items-center gap-2 rounded px-2 py-1 ${
                          picked
                            ? correct
                              ? "bg-green-100"
                              : "bg-red-100"
                            : ""
                        } ${showCorrect && choice.correct ? "font-semibold text-green-700" : ""}`}
                      >
                        <input
                          type="radio"
                          disabled
                          checked={picked}
                          readOnly
                        />
                        {choice.text}
                        {picked && (
                          <span className="text-xs text-neutral-600">
                            (your answer)
                          </span>
                        )}
                        {showCorrect && choice.correct && (
                          <span className="text-xs">(correct answer)</span>
                        )}
                      </li>
                    );
                  })}
                </ul>
              )}
              {question.type === "TRUE_FALSE" && (
                <ul className="m-0 list-none p-0">
                  {["true", "false"].map((value) => {
                    const picked = value === given;
                    const isAnswer =
                      showCorrect && String(question.correctBoolean) === value;
                    return (
                      <li
                        key={value}
                        className={`mb-1 flex items-center gap-2 rounded px-2 py-1 ${
                          picked
                            ? correct
                              ? "bg-green-100"
                              : "bg-red-100"
                            : ""
                        } ${isAnswer ? "font-semibold text-green-700" : ""}`}
                      >
                        <input
                          type="radio"
                          disabled
                          checked={picked}
                          readOnly
                        />
                        {value === "true" ? "True" : "False"}
                        {picked && (
                          <span className="text-xs text-neutral-600">
                            (your answer)
                          </span>
                        )}
                        {isAnswer && (
                          <span className="text-xs">(correct answer)</span>
                        )}
                      </li>
                    );
                  })}
                </ul>
              )}
              {question.type === "FILL_IN_BLANK" && (
                <div>
                  <p
                    className={`m-0 mb-1 rounded px-2 py-1 ${correct ? "bg-green-100" : "bg-red-100"}`}
                  >
                    Your answer: <strong>{given || "(no answer)"}</strong>
                  </p>
                  {showCorrect && (
                    <p className="m-0 px-2 font-semibold text-green-700">
                      Accepted answers: {(question.answers ?? []).join(", ")}
                    </p>
                  )}
                </div>
              )}
            </div>
          </li>
        );
      })}
    </ol>
  );
}

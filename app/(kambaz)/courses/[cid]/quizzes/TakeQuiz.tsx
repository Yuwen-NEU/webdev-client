"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { FaExclamationCircle, FaPencilAlt } from "react-icons/fa";
import type { Question, Quiz } from "../../../store/quizzesStore";
import RichText from "../../../components/RichText";
import * as client from "./client";
import QuizReview from "./QuizReview";

type Mode = "preview" | "take";
type Phase = "loading" | "code" | "taking" | "done" | "error";

const BTN = "rounded border px-3 py-1.5 text-sm";

// Fisher-Yates shuffle of a copy.
function shuffled<T>(items: T[]): T[] {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}
const formatClock = (seconds: number) =>
  `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, "0")}`;

// Faculty "preview" (graded, nothing saved, correct answers shown) and
// student "take" (access code, attempts, timer; saved by the server).
export default function TakeQuiz({
  cid,
  qid,
  mode,
}: {
  cid: string;
  qid: string;
  mode: Mode;
}) {
  const router = useRouter();
  const [phase, setPhase] = useState<Phase>("loading");
  const [quiz, setQuiz] = useState<Quiz | null>(null);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [index, setIndex] = useState(0);
  const [locked, setLocked] = useState<string[]>([]);
  const [accessCode, setAccessCode] = useState("");
  const [message, setMessage] = useState("");
  const [startedAt, setStartedAt] = useState(0);
  const [remaining, setRemaining] = useState<number | null>(null);
  const [result, setResult] = useState<client.SubmitResult | null>(null);
  const submitting = useRef(false);

  // Shuffle once when the quiz starts, then the timer begins.
  const begin = useCallback((loaded: Quiz) => {
    const questions: Question[] = loaded.questions.map((q) =>
      loaded.shuffleAnswers && q.type === "MULTIPLE_CHOICE"
        ? { ...q, choices: shuffled(q.choices) }
        : q,
    );
    setQuiz({ ...loaded, questions });
    setStartedAt(Date.now());
    setRemaining(loaded.hasTimeLimit ? loaded.timeLimit * 60 : null);
    setPhase("taking");
  }, []);

  const start = useCallback(
    (code: string) =>
      client
        .startQuiz(qid, code)
        .then(begin)
        .catch((e) => {
          const text = client.errorMessage(
            e,
            "You can't take this quiz right now.",
          );
          setMessage(text);
          setPhase(/access code/i.test(text) ? "code" : "error");
        }),
    [qid, begin],
  );

  useEffect(() => {
    if (mode === "preview") {
      client
        .findQuizById(qid)
        .then(begin)
        .catch(() => {
          setMessage("Quiz not found.");
          setPhase("error");
        });
      return;
    }
    // Students: ask for the access code first when the quiz has one.
    client
      .findQuizById(qid)
      .then((meta) => (meta.hasAccessCode ? setPhase("code") : start("")))
      .catch(() => {
        setMessage("This quiz is not available.");
        setPhase("error");
      });
  }, [mode, qid, begin, start]);

  const submit = useCallback(async () => {
    if (!quiz || submitting.current) return;
    submitting.current = true;
    try {
      const graded = await client.submitQuiz(qid, answers, accessCode);
      if (mode === "preview") {
        setResult(graded);
        setPhase("done");
      } else {
        router.push(`/courses/${cid}/quizzes/${qid}/results`);
      }
    } catch (e) {
      setMessage(client.errorMessage(e, "Could not submit the quiz."));
      submitting.current = false;
    }
  }, [quiz, qid, answers, accessCode, mode, router, cid]);

  // Countdown; when time runs out the quiz is submitted automatically.
  const submitRef = useRef(submit);
  useEffect(() => {
    submitRef.current = submit;
  }, [submit]);
  useEffect(() => {
    if (phase !== "taking" || !quiz?.hasTimeLimit) return;
    const timer = setInterval(() => {
      const left = Math.max(
        0,
        quiz.timeLimit * 60 - Math.floor((Date.now() - startedAt) / 1000),
      );
      setRemaining(left);
      if (left === 0) {
        clearInterval(timer);
        submitRef.current();
      }
    }, 1000);
    return () => clearInterval(timer);
  }, [phase, quiz, startedAt]);

  if (phase === "loading") return null;
  if (phase === "error") {
    return (
      <div id="wd-take-quiz-error" className="max-w-xl">
        <p className="mb-3 text-red-600">{message}</p>
        <Link href={`/courses/${cid}/quizzes/${qid}`} className="text-blue-600">
          Back to the quiz
        </Link>
      </div>
    );
  }
  if (phase === "code") {
    return (
      <div id="wd-quiz-access-code-form" className="max-w-sm">
        <h3 className="mb-2 text-lg font-semibold">Access code required</h3>
        <p className="mb-2 text-sm text-neutral-600">
          Enter the access code from your instructor to start the quiz.
        </p>
        {message && <p className="mb-2 text-sm text-red-600">{message}</p>}
        <input
          id="wd-quiz-access-code-input"
          className="mb-2 w-full rounded border border-neutral-300 px-3 py-2"
          value={accessCode}
          onChange={(e) => setAccessCode(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") start(accessCode);
          }}
        />
        <button
          type="button"
          id="wd-quiz-access-code-submit"
          className={`${BTN} border-red-600 bg-red-600 text-white`}
          onClick={() => start(accessCode)}
        >
          Start
        </button>
      </div>
    );
  }
  if (!quiz) return null;

  const editLink = (
    <Link
      id="wd-preview-edit-quiz"
      href={`/courses/${cid}/quizzes/${qid}/edit?tab=questions`}
      className={`${BTN} inline-flex items-center gap-1 border-neutral-300 bg-neutral-100 text-neutral-900 no-underline`}
    >
      <FaPencilAlt /> Edit Quiz
    </Link>
  );

  if (phase === "done" && result) {
    return (
      <div id="wd-quiz-preview-results" className="max-w-3xl">
        <h2 className="mb-1 text-2xl font-semibold">
          {quiz.title}: preview results
        </h2>
        <p id="wd-quiz-score" className="mb-4 text-lg">
          Score: <strong>{result.score}</strong> / {result.totalPoints}
        </p>
        <QuizReview
          questions={result.quiz?.questions ?? quiz.questions}
          answers={result.answers}
          showCorrect
        />
        <div className="flex gap-2">
          {editLink}
          <button
            type="button"
            className={`${BTN} border-neutral-300 bg-white`}
            onClick={() => {
              setAnswers({});
              setLocked([]);
              setIndex(0);
              setResult(null);
              submitting.current = false;
              begin(quiz);
            }}
          >
            Preview again
          </button>
        </div>
      </div>
    );
  }

  const questions = quiz.questions;
  const lock = quiz.lockQuestionsAfterAnswering;
  const isLocked = (id: string) => locked.includes(id);
  const answer = (id: string, value: string) => {
    if (isLocked(id)) return;
    setAnswers((a) => ({ ...a, [id]: value }));
  };
  const lockQuestion = (id: string) => {
    if (lock && !isLocked(id)) setLocked((l) => [...l, id]);
  };
  const goTo = (next: number) => {
    // Leaving a question locks it when the quiz says so.
    if (lock) lockQuestion(questions[index]._id);
    setIndex(next);
  };
  const unanswered = questions.filter((q) => !answers[q._id]).length;
  const onSubmit = () => {
    if (
      unanswered > 0 &&
      !window.confirm(
        `${unanswered} question(s) are unanswered. Submit anyway?`,
      )
    )
      return;
    submit();
  };
  const visible = quiz.oneQuestionAtATime
    ? [questions[index]].filter(Boolean)
    : questions;

  return (
    <div
      id="wd-take-quiz"
      className="flex max-w-5xl flex-col gap-4 lg:flex-row"
    >
      <div className="min-w-0 flex-1">
        <h2 className="mb-2 text-2xl font-semibold">{quiz.title}</h2>
        {mode === "preview" && (
          <p
            id="wd-quiz-preview-banner"
            className="mb-3 flex items-center gap-2 rounded bg-red-50 p-2 text-sm text-red-700"
          >
            <FaExclamationCircle /> This is a preview of the quiz. Your answers
            are graded but not saved.
          </p>
        )}
        <p className="mb-3 text-sm text-neutral-600">
          Started:{" "}
          {new Date(startedAt).toLocaleString("en-US", {
            month: "short",
            day: "numeric",
            hour: "numeric",
            minute: "2-digit",
          })}
        </p>
        {quiz.webcamRequired && (
          <p className="mb-3 rounded bg-yellow-50 p-2 text-sm text-yellow-800">
            This quiz requires a webcam.
          </p>
        )}
        {quiz.description && (
          <div className="mb-4">
            <h3 className="mb-1 text-lg font-semibold">Quiz Instructions</h3>
            <RichText html={quiz.description} />
          </div>
        )}
        {questions.length === 0 && (
          <p className="text-neutral-600">This quiz has no questions.</p>
        )}

        {visible.map((question) => {
          const number = questions.indexOf(question) + 1;
          return (
            <QuestionCard
              key={question._id}
              number={number}
              question={question}
              value={answers[question._id] ?? ""}
              locked={isLocked(question._id)}
              onAnswer={(value) => answer(question._id, value)}
              // All-at-once + lock: a choice locks immediately, typed text on blur.
              onDone={() => lockQuestion(question._id)}
              lockOnChoice={lock && !quiz.oneQuestionAtATime}
            />
          );
        })}

        {quiz.oneQuestionAtATime && questions.length > 0 && (
          <div className="mb-4 flex justify-between">
            {!lock && index > 0 ? (
              <button
                type="button"
                id="wd-quiz-previous"
                className={`${BTN} border-neutral-300 bg-white`}
                onClick={() => goTo(index - 1)}
              >
                ◀ Previous
              </button>
            ) : (
              <span />
            )}
            {index < questions.length - 1 && (
              <button
                type="button"
                id="wd-quiz-next"
                className={`${BTN} border-neutral-300 bg-white`}
                onClick={() => goTo(index + 1)}
              >
                Next ▶
              </button>
            )}
          </div>
        )}

        {message && <p className="mb-2 text-sm text-red-600">{message}</p>}
        <div className="flex flex-wrap items-center justify-end gap-2 border-t border-neutral-300 pt-3">
          {mode === "preview" && editLink}
          <button
            type="button"
            id="wd-submit-quiz"
            className={`${BTN} border-red-600 bg-red-600 text-white`}
            onClick={onSubmit}
          >
            Submit Quiz
          </button>
        </div>
      </div>

      <aside className="w-full shrink-0 lg:w-56">
        {remaining !== null && (
          <p
            id="wd-quiz-timer"
            className={`mb-3 rounded border p-2 text-center font-mono text-lg ${remaining < 60 ? "border-red-600 text-red-600" : "border-neutral-300"}`}
          >
            {formatClock(remaining)}
            <span className="block font-sans text-xs text-neutral-500">
              time remaining
            </span>
          </p>
        )}
        <h4 className="mb-1 text-sm font-semibold">Questions</h4>
        <ol className="m-0 list-none p-0 text-sm">
          {questions.map((q, i) => {
            // With locked one-at-a-time quizzes students can't jump back.
            const canJump = quiz.oneQuestionAtATime && !lock;
            return (
              <li key={q._id} className="mb-1 flex items-center gap-2">
                <span
                  className={`inline-block h-2 w-2 rounded-full ${answers[q._id] ? "bg-green-600" : "bg-neutral-300"}`}
                />
                {canJump ? (
                  <button
                    type="button"
                    className={`cursor-pointer border-0 bg-transparent p-0 text-left ${i === index ? "font-semibold text-red-600" : "text-blue-600"}`}
                    onClick={() => goTo(i)}
                  >
                    Question {i + 1}
                  </button>
                ) : (
                  <span
                    className={
                      quiz.oneQuestionAtATime && i === index
                        ? "font-semibold"
                        : ""
                    }
                  >
                    Question {i + 1}
                  </span>
                )}
              </li>
            );
          })}
        </ol>
      </aside>
    </div>
  );
}

function QuestionCard({
  number,
  question,
  value,
  locked,
  onAnswer,
  onDone,
  lockOnChoice,
}: {
  number: number;
  question: Question;
  value: string;
  locked: boolean;
  onAnswer: (value: string) => void;
  onDone: () => void;
  lockOnChoice: boolean;
}) {
  // Choices lock as soon as they're picked; typed answers lock on blur.
  const choose = (v: string) => {
    onAnswer(v);
    if (lockOnChoice) onDone();
  };
  const options =
    question.type === "TRUE_FALSE"
      ? [
          { _id: "true", text: "True" },
          { _id: "false", text: "False" },
        ]
      : question.choices;
  return (
    <div className="wd-take-question mb-4 rounded border border-neutral-300 bg-white">
      <div className="flex justify-between border-b border-neutral-300 bg-neutral-100 px-3 py-2">
        <span className="font-semibold">
          Question {number}: {question.title}
        </span>
        <span className="text-sm">{question.points} pts</span>
      </div>
      <div className="p-3 text-sm">
        <RichText html={question.question} className="mb-3" />
        {locked && (
          <p className="mb-2 text-xs text-neutral-500">
            This answer is locked.
          </p>
        )}
        {question.type === "FILL_IN_BLANK" ? (
          <input
            className="wd-blank-input w-full max-w-sm rounded border border-neutral-300 px-2 py-1 disabled:bg-neutral-100"
            value={value}
            disabled={locked}
            onChange={(e) => onAnswer(e.target.value)}
            onBlur={() => lockOnChoice && value.trim() !== "" && onDone()}
            placeholder="Type your answer"
          />
        ) : (
          options.map((option) => (
            <label
              key={option._id}
              className="mb-1 flex items-center gap-2 border-t border-neutral-200 py-2 first:border-t-0"
            >
              <input
                type="radio"
                name={`answer-${question._id}`}
                checked={value === option._id}
                disabled={locked}
                onChange={() => choose(option._id)}
              />
              {option.text}
            </label>
          ))
        )}
      </div>
    </div>
  );
}

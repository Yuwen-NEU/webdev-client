"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import * as client from "../../client";
import QuizReview from "../../QuizReview";

// A student's last attempt: when, score, and each answer marked ✓ / ✗.
export default function QuizResults() {
  const { cid, qid } = useParams<{ cid: string; qid: string }>();
  const [data, setData] = useState<client.LatestAttempt | null>(null);
  const [error, setError] = useState("");
  useEffect(() => {
    client
      .findLatestAttempt(qid)
      .then(setData)
      .catch(() => setError("This quiz is not available."));
  }, [qid]);

  if (error) return <p className="text-red-600">{error}</p>;
  if (!data) return null;
  const {
    attempt,
    attemptCount,
    attemptsAllowed,
    availability,
    showCorrectAnswers,
    quiz,
  } = data;
  const canRetake =
    attemptCount < attemptsAllowed && availability === "AVAILABLE";
  return (
    <div id="wd-quiz-results" className="max-w-3xl">
      <h2 className="mb-1 text-2xl font-semibold">{quiz.title}</h2>
      {!attempt ? (
        <p className="text-neutral-600">You have not taken this quiz yet.</p>
      ) : (
        <>
          <div className="mb-4 rounded border border-neutral-300 bg-neutral-50 p-3 text-sm">
            <p id="wd-quiz-score" className="m-0 mb-1 text-lg">
              Score for this attempt: <strong>{attempt.score}</strong> /{" "}
              {attempt.totalPoints}
            </p>
            <p className="m-0 text-neutral-600">
              Attempt {attempt.attemptNumber} of {attemptsAllowed}, submitted{" "}
              {attempt.submittedAt
                ? new Date(attempt.submittedAt).toLocaleString()
                : ""}
            </p>
            {!showCorrectAnswers && (
              <p className="m-0 mt-1 text-neutral-600">
                Correct answers are hidden for this quiz.
              </p>
            )}
          </div>
          <QuizReview
            questions={quiz.questions}
            answers={attempt.answers}
            showCorrect={showCorrectAnswers}
          />
        </>
      )}
      <div className="flex flex-wrap gap-3">
        {canRetake && (
          <Link
            id="wd-retake-quiz"
            href={`/courses/${cid}/quizzes/${qid}/take`}
            className="rounded border border-red-600 bg-red-600 px-3 py-1.5 text-sm text-white no-underline"
          >
            {attempt ? "Retake the Quiz" : "Start the Quiz"}
          </Link>
        )}
        <Link
          href={`/courses/${cid}/quizzes`}
          className="px-1 py-1.5 text-sm text-blue-600"
        >
          Back to Quizzes
        </Link>
      </div>
    </div>
  );
}

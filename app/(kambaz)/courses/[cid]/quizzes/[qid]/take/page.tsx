"use client";

import { useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import { useAccountContext } from "../../../../../account/AccountContext";
import { useIsEditor } from "../../../../../account/roles";
import TakeQuiz from "../../TakeQuiz";

// Students take the quiz here; their answers and score are saved.
export default function QuizTake() {
  const { cid, qid } = useParams<{ cid: string; qid: string }>();
  const router = useRouter();
  const canEdit = useIsEditor();
  const { currentUser, sessionChecked } = useAccountContext();
  useEffect(() => {
    if (sessionChecked && canEdit)
      router.replace(`/courses/${cid}/quizzes/${qid}/preview`);
  }, [sessionChecked, canEdit, router, cid, qid]);
  if (!sessionChecked || !currentUser || canEdit) return null;
  return <TakeQuiz cid={cid} qid={qid} mode="take" />;
}

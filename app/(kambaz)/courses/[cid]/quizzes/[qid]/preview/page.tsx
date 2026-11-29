"use client";

import { useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import { useAccountContext } from "../../../../../account/AccountContext";
import { useIsEditor } from "../../../../../account/roles";
import TakeQuiz from "../../TakeQuiz";

// Faculty preview: answer the quiz as a student would; nothing is saved.
export default function QuizPreview() {
  const { cid, qid } = useParams<{ cid: string; qid: string }>();
  const router = useRouter();
  const canEdit = useIsEditor();
  const { sessionChecked } = useAccountContext();
  useEffect(() => {
    if (sessionChecked && !canEdit)
      router.replace(`/courses/${cid}/quizzes/${qid}/take`);
  }, [sessionChecked, canEdit, router, cid, qid]);
  if (!canEdit) return null;
  return <TakeQuiz cid={cid} qid={qid} mode="preview" />;
}

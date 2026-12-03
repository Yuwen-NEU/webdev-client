import axios from "axios";
import type { Attempt, Quiz } from "../../../store/quizzesStore";

// Every quiz request depends on who is signed in (faculty vs student).
const api = axios.create({ withCredentials: true });
const HTTP_SERVER = process.env.NEXT_PUBLIC_HTTP_SERVER;
const COURSES_API = `${HTTP_SERVER}/api/courses`;
const QUIZZES_API = `${HTTP_SERVER}/api/quizzes`;

export const findQuizzesForCourse = async (cid: string): Promise<Quiz[]> => {
  const { data } = await api.get(`${COURSES_API}/${cid}/quizzes`);
  return data;
};
export const createQuiz = async (
  cid: string,
  quiz: Partial<Quiz> = {},
): Promise<Quiz> => {
  const { data } = await api.post(`${COURSES_API}/${cid}/quizzes`, quiz);
  return data;
};
export const findQuizById = async (qid: string): Promise<Quiz> => {
  const { data } = await api.get(`${QUIZZES_API}/${qid}`);
  return data;
};
// Partial updates: send only the fields that changed.
export const updateQuiz = async (
  qid: string,
  updates: Partial<Quiz>,
): Promise<Quiz> => {
  const { data } = await api.put(`${QUIZZES_API}/${qid}`, updates);
  return data;
};
// Copies settings + questions (not attempts) into a course, unpublished.
export const copyQuiz = async (
  qid: string,
  courseId: string,
): Promise<Quiz> => {
  const { data } = await api.post(`${QUIZZES_API}/${qid}/copy`, { courseId });
  return data;
};
export const deleteQuiz = async (qid: string) => {
  const { data } = await api.delete(`${QUIZZES_API}/${qid}`);
  return data;
};
// Students: checks availability, attempts left, and the access code.
export const startQuiz = async (
  qid: string,
  accessCode = "",
): Promise<Quiz> => {
  const { data } = await api.post(`${QUIZZES_API}/${qid}/start`, {
    accessCode,
  });
  return data;
};
export type SubmitResult = Attempt & { preview?: boolean; quiz?: Quiz };
export const submitQuiz = async (
  qid: string,
  answers: Record<string, string>,
  accessCode = "",
): Promise<SubmitResult> => {
  const { data } = await api.post(`${QUIZZES_API}/${qid}/attempts`, {
    answers,
    accessCode,
  });
  return data;
};
export type LatestAttempt = {
  attempt: Attempt | null;
  attemptCount: number;
  attemptsAllowed: number;
  availability: "NOT_YET" | "AVAILABLE" | "CLOSED";
  showCorrectAnswers: boolean;
  quiz: Quiz;
};
export const findLatestAttempt = async (
  qid: string,
): Promise<LatestAttempt> => {
  const { data } = await api.get(`${QUIZZES_API}/${qid}/attempts/latest`);
  return data;
};

// Server error message (e.g. "Incorrect access code.") or a fallback.
export const errorMessage = (e: unknown, fallback = "Something went wrong.") =>
  axios.isAxiosError(e) ? (e.response?.data?.message ?? fallback) : fallback;

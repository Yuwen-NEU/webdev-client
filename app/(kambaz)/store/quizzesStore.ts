"use client";

import { create } from "zustand";

export type QuestionType = "MULTIPLE_CHOICE" | "TRUE_FALSE" | "FILL_IN_BLANK";

// `correct`, `correctBoolean`, and `answers` are only sent to faculty
// (or to students after grading, when the quiz allows it).
export type Choice = { _id: string; text: string; correct?: boolean };
export type Question = {
  _id: string;
  type: QuestionType;
  title: string;
  points: number;
  question: string; // HTML
  choices: Choice[];
  correctBoolean?: boolean;
  answers?: string[];
};

export type Quiz = {
  _id: string;
  course: string;
  title: string;
  description: string;
  quizType: string;
  points: number;
  assignmentGroup: string;
  shuffleAnswers: boolean;
  hasTimeLimit: boolean;
  timeLimit: number;
  multipleAttempts: boolean;
  howManyAttempts: number;
  showCorrectAnswers: string;
  accessCode?: string; // faculty only
  hasAccessCode?: boolean; // students only
  oneQuestionAtATime: boolean;
  webcamRequired: boolean;
  lockQuestionsAfterAnswering: boolean;
  dueDate: string; // ISO strings, "" when unset
  availableDate: string;
  untilDate: string;
  published: boolean;
  questions: Question[];
  // Student-only extras from the server
  attemptCount?: number;
  attemptsAllowed?: number;
  lastScore?: number;
  availability?: "NOT_YET" | "AVAILABLE" | "CLOSED";
};

export type AttemptAnswer = {
  question: string;
  answer: string;
  correct: boolean;
  points: number;
};
export type Attempt = {
  _id?: string;
  attemptNumber?: number;
  answers: AttemptAnswer[];
  score: number;
  totalPoints: number;
  submittedAt?: string;
};

// Client cache of the quizzes Express returned for the open course.
type QuizzesStore = {
  quizzes: Quiz[];
  setQuizzes: (quizzes: Quiz[]) => void;
  addQuiz: (quiz: Quiz) => void;
  updateQuiz: (quiz: Quiz) => void;
  deleteQuiz: (quizId: string) => void;
};

export const useQuizzesStore = create<QuizzesStore>((set) => ({
  quizzes: [],
  setQuizzes: (quizzes) => set({ quizzes }),
  addQuiz: (quiz) => set((state) => ({ quizzes: [...state.quizzes, quiz] })),
  updateQuiz: (quiz) =>
    set((state) => ({
      quizzes: state.quizzes.map((q) => (q._id === quiz._id ? quiz : q)),
    })),
  deleteQuiz: (quizId) =>
    set((state) => ({
      quizzes: state.quizzes.filter((q) => q._id !== quizId),
    })),
}));

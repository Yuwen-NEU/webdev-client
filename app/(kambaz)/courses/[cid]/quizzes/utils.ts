import type { Question, QuestionType, Quiz } from "../../../store/quizzesStore";

export const QUIZ_TYPES = [
  { value: "GRADED_QUIZ", label: "Graded Quiz" },
  { value: "PRACTICE_QUIZ", label: "Practice Quiz" },
  { value: "GRADED_SURVEY", label: "Graded Survey" },
  { value: "UNGRADED_SURVEY", label: "Ungraded Survey" },
];
export const ASSIGNMENT_GROUPS = [
  { value: "QUIZZES", label: "Quizzes" },
  { value: "EXAMS", label: "Exams" },
  { value: "ASSIGNMENTS", label: "Assignments" },
  { value: "PROJECT", label: "Project" },
];
export const SHOW_CORRECT_ANSWERS = [
  { value: "IMMEDIATELY", label: "Immediately after submitting" },
  { value: "AFTER_DUE_DATE", label: "After the due date" },
  { value: "NEVER", label: "Never" },
];
export const QUESTION_TYPES: { value: QuestionType; label: string }[] = [
  { value: "MULTIPLE_CHOICE", label: "Multiple Choice" },
  { value: "TRUE_FALSE", label: "True/False" },
  { value: "FILL_IN_BLANK", label: "Fill in the Blank" },
];
export const labelOf = (
  options: { value: string; label: string }[],
  value: string,
) => options.find((o) => o.value === value)?.label ?? value;

export const yesNo = (value: boolean) => (value ? "Yes" : "No");

export const sumPoints = (questions: Question[] = []) =>
  questions.reduce((total, q) => total + (Number(q.points) || 0), 0);

export const newId = () => crypto.randomUUID();

export function newQuestion(type: QuestionType = "MULTIPLE_CHOICE"): Question {
  return {
    _id: newId(),
    type,
    title: "New Question",
    points: 1,
    question: "",
    choices: [
      { _id: newId(), text: "", correct: true },
      { _id: newId(), text: "", correct: false },
    ],
    correctBoolean: true,
    answers: [""],
  };
}

// <input type="datetime-local"> works in local time; the server stores ISO.
export function toLocalInput(iso: string) {
  if (!iso) return "";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "";
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}
export const fromLocalInput = (value: string) =>
  value ? new Date(value).toISOString() : "";

export function formatDate(iso: string) {
  if (!iso) return "";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "";
  const day = d.toLocaleDateString("en-US", { month: "short", day: "numeric" });
  const time = d.toLocaleTimeString("en-US", {
    hour: "numeric",
    minute: "2-digit",
  });
  return `${day} at ${time}`;
}

// Same rule as the server's availability().
export function availabilityOf(quiz: Quiz, now: number) {
  if (quiz.availableDate && now < new Date(quiz.availableDate).getTime())
    return "NOT_YET";
  // Closed once the due date (or the until date, if earlier) has passed.
  if (quiz.dueDate && now > new Date(quiz.dueDate).getTime()) return "CLOSED";
  if (quiz.untilDate && now > new Date(quiz.untilDate).getTime())
    return "CLOSED";
  return "AVAILABLE";
}
export function availabilityLabel(quiz: Quiz, now: number) {
  switch (availabilityOf(quiz, now)) {
    case "NOT_YET":
      return `Not available until ${formatDate(quiz.availableDate)}`;
    case "CLOSED":
      return "Closed";
    default:
      return "Available";
  }
}

export const attemptsAllowedOf = (quiz: Quiz) =>
  quiz.multipleAttempts ? Math.max(1, Number(quiz.howManyAttempts) || 1) : 1;

import { useAccountContext, type User } from "./AccountContext";

// Same rule as the server (webdev-server/Kambaz/auth.ts):
// faculty-side roles edit course content, students only read it.
export const EDITOR_ROLES = ["FACULTY", "TA", "ADMIN"];

export const isEditor = (user: User | null) =>
  !!user && EDITOR_ROLES.includes(user.role);

export function useIsEditor() {
  const { currentUser } = useAccountContext();
  return isEditor(currentUser);
}

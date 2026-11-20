"use client";

import { useEffect, type ReactNode } from "react";
import { useAccountContext } from "./AccountContext";
import * as client from "./client";

// Restores the signed-in user from the server session after a refresh.
// Pages render right away (signed out); screens that need a user wait
// for sessionChecked instead of the whole app rendering nothing.
export default function Session({ children }: { children: ReactNode }) {
  const { setCurrentUser, setSessionChecked } = useAccountContext();
  useEffect(() => {
    const fetchProfile = async () => {
      try {
        setCurrentUser(await client.profile());
      } catch {
        setCurrentUser(null);
      } finally {
        setSessionChecked(true);
      }
    };
    fetchProfile();
  }, [setCurrentUser, setSessionChecked]);
  return children;
}

"use client";

import { redirect } from "next/navigation";
import { useAccountContext } from "./AccountContext";

export default function AccountPage() {
  const { currentUser, sessionChecked } = useAccountContext();
  // Wait until the server says whether someone is signed in.
  if (!sessionChecked) return null;
  if (!currentUser) {
    redirect("/account/signin");
  } else {
    redirect("/account/profile");
  }
}

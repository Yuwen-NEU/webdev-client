"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import "@/app/labs/lab2/tailwind/utilities.css";
import "../kambaz.css";
import { useAccountContext } from "./AccountContext";

const LABELS = { signin: "Signin", signup: "Signup", profile: "Profile" } as const;

export default function AccountNavigation() {
  const { currentUser } = useAccountContext();
  const links = currentUser
    ? (["profile"] as const)
    : (["signin", "signup"] as const);
  const pathname = usePathname() ?? "";
  return (
    <div id="wd-account-navigation" className="wd list-group rounded-none text-lg">
      {links.map((link) => {
        const href = `/account/${link}`;
        return (
          <Link
            key={link}
            href={href}
            id={`wd-account-${link}-link`}
            className={
              pathname === href
                ? "list-group-item active border-0"
                : "list-group-item border-0 text-red-600"
            }
          >
            {LABELS[link]}
          </Link>
        );
      })}
      {currentUser && currentUser.role === "ADMIN" && (
        <Link
          href="/account/users"
          id="wd-account-users-link"
          className={
            pathname.endsWith("users")
              ? "list-group-item active border-0"
              : "list-group-item border-0 text-red-600"
          }
        >
          Users
        </Link>
      )}
    </div>
  );
}

"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import axios from "axios";
import { emptyUser, useAccountContext } from "../AccountContext";
import * as client from "../client";

const INPUT = "mb-2 w-full rounded border border-neutral-300 px-3 py-2";

export default function Signup() {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [verify, setVerify] = useState("");
  const [role, setRole] = useState("STUDENT");
  const [error, setError] = useState("");
  const { setCurrentUser } = useAccountContext();
  const router = useRouter();

  const signup = async () => {
    if (!username || !password) return;
    if (password !== verify) {
      setError("Passwords do not match");
      return;
    }
    try {
      const { _id, ...newUser } = emptyUser;
      void _id; // the server assigns the id
      const current = await client.signup({
        ...newUser,
        username,
        password,
        role,
      });
      setCurrentUser(current);
      router.push("/account/profile");
    } catch (e) {
      setError(
        axios.isAxiosError(e)
          ? (e.response?.data?.message ?? e.message)
          : "Unable to sign up",
      );
    }
  };

  return (
    <div id="wd-signup-screen" className="max-w-sm">
      <h1 className="mb-3 text-2xl font-semibold">Sign up</h1>
      {error && (
        <p id="wd-signup-error" className="mb-2 text-sm text-red-600">
          {error}
        </p>
      )}
      <input
        id="wd-username"
        placeholder="username"
        className={`wd-username ${INPUT}`}
        value={username}
        onChange={(e) => setUsername(e.target.value)}
      />
      <input
        id="wd-password"
        placeholder="password"
        type="password"
        className={`wd-password ${INPUT}`}
        value={password}
        onChange={(e) => setPassword(e.target.value)}
      />
      <input
        id="wd-password-verify"
        placeholder="verify password"
        type="password"
        className={`wd-password-verify ${INPUT}`}
        value={verify}
        onChange={(e) => setVerify(e.target.value)}
      />
      <label
        htmlFor="wd-signup-role"
        className="mb-1 block text-sm font-medium"
      >
        I am a
      </label>
      <select
        id="wd-signup-role"
        className={`${INPUT} bg-white`}
        value={role}
        onChange={(e) => setRole(e.target.value)}
      >
        <option value="STUDENT">Student</option>
        <option value="FACULTY">Faculty</option>
      </select>
      <button
        type="button"
        onClick={signup}
        id="wd-signup-btn"
        className="mb-2 block w-full rounded bg-blue-600 px-3 py-2 text-center text-white"
      >
        Sign up
      </button>
      <Link
        id="wd-signin-link"
        href="/account/signin"
        className="text-blue-600"
      >
        Sign in
      </Link>
    </div>
  );
}

"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useAccountContext, type User } from "../AccountContext";
import * as client from "../client";

const INPUT =
  "mb-2 w-full rounded border border-neutral-300 px-3 py-2 font-sans";

function ProfileForm({ user }: { user: User }) {
  // Local copy so typing does not write the context until Update.
  const [profile, setProfile] = useState<User>(user);
  const [saved, setSaved] = useState(false);
  const { setCurrentUser } = useAccountContext();
  const router = useRouter();

  const updateProfile = async () => {
    const updated = await client.updateUser(profile);
    setCurrentUser(updated);
    setSaved(true);
  };
  const signout = async () => {
    await client.signout();
    setCurrentUser(null);
    router.push("/account/signin");
  };

  return (
    <div id="wd-profile-screen" className="max-w-sm">
      <h1 className="mb-3 text-2xl font-semibold">Profile</h1>
      {saved && (
        <p id="wd-profile-saved" className="mb-2 text-sm text-green-700">
          Profile saved.
        </p>
      )}
      <input
        id="wd-username"
        placeholder="username"
        className={`wd-username ${INPUT}`}
        value={profile.username}
        onChange={(e) => setProfile({ ...profile, username: e.target.value })}
      />
      <input
        id="wd-password"
        placeholder="password"
        type="password"
        className={`wd-password ${INPUT}`}
        value={profile.password}
        onChange={(e) => setProfile({ ...profile, password: e.target.value })}
      />
      <input
        id="wd-firstname"
        placeholder="First Name"
        className={INPUT}
        value={profile.firstName}
        onChange={(e) => setProfile({ ...profile, firstName: e.target.value })}
      />
      <input
        id="wd-lastname"
        placeholder="Last Name"
        className={INPUT}
        value={profile.lastName}
        onChange={(e) => setProfile({ ...profile, lastName: e.target.value })}
      />
      <input
        id="wd-email"
        type="email"
        placeholder="email"
        className={INPUT}
        value={profile.email}
        onChange={(e) => setProfile({ ...profile, email: e.target.value })}
      />
      <select
        id="wd-role"
        disabled={user.role !== "ADMIN"}
        title={
          user.role !== "ADMIN" ? "Only an admin can change roles" : undefined
        }
        className={`${INPUT} bg-white disabled:bg-neutral-100 disabled:text-neutral-500`}
        value={profile.role}
        onChange={(e) => setProfile({ ...profile, role: e.target.value })}
      >
        <option value="USER">User</option>
        <option value="ADMIN">Admin</option>
        <option value="FACULTY">Faculty</option>
        <option value="TA">TA</option>
        <option value="STUDENT">Student</option>
      </select>
      <button
        type="button"
        onClick={updateProfile}
        id="wd-update-profile-btn"
        className="mb-2 block w-full rounded bg-blue-600 px-3 py-2 text-center text-white"
      >
        Update
      </button>
      <button
        type="button"
        onClick={signout}
        id="wd-signout-btn"
        className="block w-full rounded bg-red-600 px-3 py-2 text-center text-white"
      >
        Sign out
      </button>
    </div>
  );
}

export default function Profile() {
  const { currentUser, sessionChecked } = useAccountContext();
  const router = useRouter();
  useEffect(() => {
    if (sessionChecked && !currentUser) router.push("/account/signin");
  }, [sessionChecked, currentUser, router]);
  if (!currentUser) return null;
  return <ProfileForm key={currentUser._id} user={currentUser} />;
}

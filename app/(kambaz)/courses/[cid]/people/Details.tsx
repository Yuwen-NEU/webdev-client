"use client";

import { useEffect, useState, type KeyboardEvent } from "react";
import { FaCheck, FaPencilAlt, FaUserCircle } from "react-icons/fa";
import { IoCloseSharp } from "react-icons/io5";
import type { User } from "../../../account/AccountContext";
import * as client from "../../../account/client";
import { useIsEditor } from "../../../account/roles";

const FIELD = "rounded border border-neutral-300 px-2 py-1 text-sm";

export default function PeopleDetails({
  uid,
  onClose,
}: {
  uid: string | null;
  onClose: () => void;
}) {
  const [user, setUser] = useState<Partial<User>>({});
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [role, setRole] = useState("");
  const [editing, setEditing] = useState(false);
  const canEdit = useIsEditor();

  useEffect(() => {
    if (!uid) return;
    const fetchUser = async () => {
      const user = await client.findUserById(uid);
      setUser(user);
      setName(`${user.firstName ?? ""} ${user.lastName ?? ""}`.trim());
      setEmail(user.email ?? "");
      setRole(user.role ?? "");
    };
    fetchUser();
  }, [uid]);

  const deleteUser = async (uid: string) => {
    await client.deleteUser(uid);
    onClose();
  };
  const saveUser = async () => {
    const [firstName, ...rest] = name.trim().split(" ");
    const lastName = rest.join(" ");
    const updatedUser = { ...user, firstName, lastName, email, role } as User;
    await client.updateUser(updatedUser);
    setUser(updatedUser);
    setEditing(false);
    onClose();
  };
  const onEnter = (e: KeyboardEvent) => {
    if (e.key === "Enter") saveUser();
  };

  if (!uid) return null;
  return (
    <div className="wd-people-details fixed top-0 end-0 bottom-0 z-20 w-full max-w-sm overflow-y-auto bg-white p-4 shadow">
      <button
        type="button"
        onClick={onClose}
        className="wd-close-details absolute end-2 top-2"
        title="Close"
      >
        <IoCloseSharp className="text-3xl" />
      </button>
      <div className="mt-2 text-center">
        <FaUserCircle className="me-2 inline text-8xl text-neutral-500" />
      </div>
      <hr className="my-3 border-neutral-300" />
      <div className="wd-name mb-2 flex items-center gap-2 text-lg text-red-700">
        {!editing && !canEdit && (
          <span>
            {user.firstName} {user.lastName}
          </span>
        )}
        {!editing && canEdit && (
          <>
            <span className="cursor-pointer" onClick={() => setEditing(true)}>
              {user.firstName} {user.lastName}
            </span>
            <FaPencilAlt
              className="wd-edit cursor-pointer text-base text-neutral-600"
              onClick={() => setEditing(true)}
              title="Edit"
            />
          </>
        )}
        {editing && (
          <>
            <input
              className={`wd-edit-name ${FIELD} w-full text-base text-black`}
              value={name}
              onChange={(e) => setName(e.target.value)}
              onKeyDown={onEnter}
            />
            <FaCheck
              className="wd-save cursor-pointer text-base text-green-600"
              onClick={saveUser}
              title="Save"
            />
          </>
        )}
      </div>
      <b>Roles:</b>{" "}
      {editing ? (
        <select
          className={`wd-edit-role ${FIELD} bg-white`}
          value={role}
          onChange={(e) => setRole(e.target.value)}
        >
          <option value="STUDENT">Students</option>
          <option value="TA">Assistants</option>
          <option value="FACULTY">Faculty</option>
          <option value="ADMIN">Administrators</option>
        </select>
      ) : (
        <span className="wd-roles">{user.role}</span>
      )}
      <br />
      <b>Email:</b>{" "}
      {editing ? (
        <input
          type="email"
          className={`wd-edit-email ${FIELD} mt-1`}
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          onKeyDown={onEnter}
        />
      ) : (
        <span className="wd-email">{user.email}</span>
      )}
      <br />
      <b>Login ID:</b> <span className="wd-login-id">{user.loginId}</span>
      <br />
      <b>Section:</b> <span className="wd-section">{user.section}</span>
      <br />
      <b>Total Activity:</b>{" "}
      <span className="wd-total-activity">{user.totalActivity}</span>
      <hr className="my-3 border-neutral-300" />
      {canEdit && (
        <button
          type="button"
          onClick={() => deleteUser(uid)}
          className="wd-delete float-end rounded bg-red-600 px-3 py-1 text-sm text-white"
        >
          Delete
        </button>
      )}
      <button
        type="button"
        onClick={onClose}
        className="wd-cancel float-end me-2 rounded bg-neutral-200 px-3 py-1 text-sm"
      >
        Cancel
      </button>
    </div>
  );
}

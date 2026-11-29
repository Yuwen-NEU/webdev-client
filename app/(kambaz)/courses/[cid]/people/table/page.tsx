"use client";

import { useCallback, useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { emptyUser, type User } from "../../../../account/AccountContext";
import PeopleTable from "../Table";
import * as client from "../../../client";
import { useIsEditor } from "../../../../account/roles";

const INPUT = "rounded border border-neutral-300 px-2 py-1 text-sm";

// Course People: only users enrolled in this course (§6.4.3.5).
export default function People() {
  const { cid } = useParams<{ cid: string }>();
  const [users, setUsers] = useState<User[]>([]);
  const [person, setPerson] = useState<User>(emptyUser);
  const canEdit = useIsEditor();

  const fetchUsers = useCallback(async () => {
    try {
      setUsers(await client.findUsersForCourse(cid));
    } catch {
      setUsers([]);
    }
  }, [cid]);
  useEffect(() => {
    client
      .findUsersForCourse(cid)
      .then(setUsers)
      .catch(() => setUsers([]));
  }, [cid]);

  const addPerson = async () => {
    if (person.firstName.trim() === "" || person.lastName.trim() === "") return;
    const { _id, ...draft } = person;
    void _id; // the server assigns the id
    // username is unique and required in Mongo, so generate one.
    const user = await client.createUser({
      ...draft,
      username: draft.username || `user${Date.now()}`,
      password: draft.password || "password123",
    });
    await client.enrollIntoCourse(user._id, cid);
    setPerson(emptyUser);
    fetchUsers();
  };
  const removePerson = async (userId: string) => {
    await client.unenrollFromCourse(userId, cid);
    fetchUsers();
  };

  return (
    <div>
      {canEdit && (
        <div
          id="wd-add-person-form"
          className="mb-3 flex flex-wrap items-center gap-2"
        >
          <input
            className={INPUT}
            placeholder="First name"
            value={person.firstName}
            onChange={(e) =>
              setPerson({ ...person, firstName: e.target.value })
            }
            id="wd-person-first-name"
          />
          <input
            className={INPUT}
            placeholder="Last name"
            value={person.lastName}
            onChange={(e) => setPerson({ ...person, lastName: e.target.value })}
            id="wd-person-last-name"
          />
          <select
            className={`${INPUT} bg-white`}
            value={person.role}
            onChange={(e) => setPerson({ ...person, role: e.target.value })}
            id="wd-person-role"
          >
            <option value="STUDENT">Student</option>
            <option value="TA">TA</option>
            <option value="FACULTY">Faculty</option>
          </select>
          <button
            type="button"
            onClick={addPerson}
            id="wd-add-person-click"
            className="rounded bg-red-600 px-3 py-1 text-sm font-medium text-white"
          >
            + People
          </button>
        </div>
      )}
      <PeopleTable
        users={users}
        fetchUsers={fetchUsers}
        onUnenroll={canEdit ? removePerson : undefined}
      />
    </div>
  );
}

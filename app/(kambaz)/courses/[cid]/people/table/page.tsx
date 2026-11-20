"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { FaTrash, FaUserCircle } from "react-icons/fa";
import { emptyUser, type User } from "../../../../account/AccountContext";
import * as client from "../../../client";

const INPUT = "rounded border border-neutral-300 px-2 py-1 text-sm";

export default function PeopleTable() {
  const { cid } = useParams<{ cid: string }>();
  const [enrolled, setEnrolled] = useState<User[]>([]);
  const [person, setPerson] = useState<User>(emptyUser);

  useEffect(() => {
    client
      .findUsersForCourse(cid)
      .then(setEnrolled)
      .catch(() => setEnrolled([]));
  }, [cid]);

  const addPerson = async () => {
    if (person.firstName.trim() === "" || person.lastName.trim() === "") return;
    const { _id, ...draft } = person;
    void _id; // the server assigns the id
    const user = await client.createUser(draft);
    await client.enrollIntoCourse(user._id, cid);
    setEnrolled([...enrolled, user]);
    setPerson(emptyUser);
  };
  const removePerson = async (userId: string) => {
    await client.unenrollFromCourse(userId, cid);
    setEnrolled(enrolled.filter((u) => u._id !== userId));
  };

  return (
    <div id="wd-people-table" className="overflow-x-auto">
      <div id="wd-add-person-form" className="mb-3 flex flex-wrap items-center gap-2">
        <input
          className={INPUT}
          placeholder="First name"
          value={person.firstName}
          onChange={(e) => setPerson({ ...person, firstName: e.target.value })}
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
      <table className="w-full border-collapse text-left text-sm">
        <thead>
          <tr className="border-b border-neutral-300">
            <th className="p-2">Name</th>
            <th className="p-2">Login ID</th>
            <th className="p-2">Section</th>
            <th className="p-2">Role</th>
            <th className="p-2">Last Activity</th>
            <th className="p-2">Total Activity</th>
            <th className="p-2"></th>
          </tr>
        </thead>
        <tbody>
          {enrolled.map((user) => (
            <tr key={user._id} className="border-b border-neutral-200 odd:bg-neutral-50">
              <td className="wd-full-name p-2 text-nowrap">
                <FaUserCircle className="me-2 inline align-middle text-4xl text-neutral-500" />
                <span className="text-red-700">
                  <span className="wd-first-name">{user.firstName}</span>{" "}
                  <span className="wd-last-name">{user.lastName}</span>
                </span>
              </td>
              <td className="wd-login-id p-2">{user.loginId}</td>
              <td className="wd-section p-2">{user.section}</td>
              <td className="wd-role p-2">{user.role}</td>
              <td className="wd-last-activity p-2">{user.lastActivity}</td>
              <td className="wd-total-activity p-2">{user.totalActivity}</td>
              <td className="p-2">
                <FaTrash
                  className="wd-unenroll-person cursor-pointer text-red-600"
                  onClick={() => removePerson(user._id)}
                  title="Remove from course"
                />
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

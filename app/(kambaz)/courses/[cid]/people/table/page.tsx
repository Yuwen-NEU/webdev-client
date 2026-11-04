"use client";

import { useState } from "react";
import { useParams } from "next/navigation";
import { FaTrash, FaUserCircle } from "react-icons/fa";
import { emptyUser, type User } from "../../../../account/AccountContext";
import { useUsersStore } from "../../../../store/usersStore";
import {
  isEnrolled,
  useEnrollmentsStore,
} from "../../../../store/enrollmentsStore";

const INPUT = "rounded border border-neutral-300 px-2 py-1 text-sm";

export default function PeopleTable() {
  const { cid } = useParams<{ cid: string }>();
  const users = useUsersStore((state) => state.users);
  const addUser = useUsersStore((state) => state.addUser);
  const enrollments = useEnrollmentsStore((state) => state.enrollments);
  const enroll = useEnrollmentsStore((state) => state.enroll);
  const unenroll = useEnrollmentsStore((state) => state.unenroll);
  const [person, setPerson] = useState<User>(emptyUser);
  const enrolled = users.filter((usr) => isEnrolled(enrollments, usr._id, cid));

  const addPerson = () => {
    if (person.firstName.trim() === "" || person.lastName.trim() === "") return;
    const user = { ...person, _id: crypto.randomUUID() };
    addUser(user);
    enroll(user._id, cid);
    setPerson(emptyUser);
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
                  onClick={() => unenroll(user._id, cid)}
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

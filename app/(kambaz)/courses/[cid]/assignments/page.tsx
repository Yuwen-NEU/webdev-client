"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import "@/app/labs/lab2/tailwind/utilities.css";
import { FaPlus, FaSearch } from "react-icons/fa";
import AssignmentItem from "./AssignmentItem";
import DeleteAssignmentDialog from "./DeleteAssignmentDialog";
import {
  useAssignmentsStore,
  type Assignment,
} from "../../../store/assignmentsStore";
import * as client from "../../client";
import { useIsEditor } from "../../../account/roles";

export default function Assignments() {
  const { cid } = useParams<{ cid: string }>();
  const router = useRouter();
  const assignments = useAssignmentsStore((state) => state.assignments).filter(
    (assignment) => assignment.course === cid,
  );
  const setAssignments = useAssignmentsStore((state) => state.setAssignments);
  const deleteAssignment = useAssignmentsStore(
    (state) => state.deleteAssignment,
  );
  const [toDelete, setToDelete] = useState<Assignment | null>(null);
  const canEdit = useIsEditor();

  useEffect(() => {
    const load = async () => {
      try {
        setAssignments(await client.findAssignmentsForCourse(cid));
      } catch {
        setAssignments([]);
      }
    };
    load();
  }, [cid, setAssignments]);

  const onDeleteAssignment = async (assignmentId: string) => {
    await client.deleteAssignment(assignmentId);
    deleteAssignment(assignmentId);
  };
  return (
    <div id="wd-assignments">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <div className="relative">
          <FaSearch className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-neutral-500" />
          <input
            placeholder="Search for Assignments"
            id="wd-search-assignment"
            className="rounded border border-neutral-300 py-1.5 pr-3 pl-9 text-sm"
          />
        </div>
        {canEdit && (
          <div className="flex gap-2">
            <button
              id="wd-add-assignment-group"
              type="button"
              className="inline-flex items-center gap-1 rounded border border-neutral-300 bg-white px-3 py-1.5 text-sm"
            >
              <FaPlus /> Group
            </button>
            <button
              id="wd-add-assignment"
              type="button"
              onClick={() => router.push(`/courses/${cid}/assignments/new`)}
              className="inline-flex items-center gap-1 rounded border border-red-600 bg-red-600 px-3 py-1.5 text-sm font-medium text-white"
            >
              <FaPlus /> Assignment
            </button>
          </div>
        )}
      </div>
      <h3
        id="wd-assignments-title"
        className="mb-3 flex items-center justify-between rounded bg-neutral-200 p-3 text-lg font-semibold"
      >
        <span>ASSIGNMENTS</span>
        <span className="flex items-center gap-2">
          <span className="rounded-full border border-neutral-400 px-3 py-0.5 text-sm font-normal">
            40% of Total
          </span>
          {canEdit && (
            <button
              type="button"
              className="rounded border border-neutral-300 bg-white px-2 py-1 text-sm"
            >
              <FaPlus />
            </button>
          )}
        </span>
      </h3>
      <ul id="wd-assignment-list" className="m-0 list-none p-0">
        {assignments.map((assignment) => (
          <AssignmentItem
            key={assignment._id}
            cid={cid}
            aid={assignment._id}
            title={assignment.title}
            details={`Multiple Modules | Not available until ${assignment.available} | Due ${assignment.due} | ${assignment.points} pts`}
            onDelete={canEdit ? () => setToDelete(assignment) : undefined}
          />
        ))}
      </ul>
      {toDelete && (
        <DeleteAssignmentDialog
          title={toDelete.title}
          onCancel={() => setToDelete(null)}
          onConfirm={async () => {
            await onDeleteAssignment(toDelete._id);
            setToDelete(null);
          }}
        />
      )}
    </div>
  );
}

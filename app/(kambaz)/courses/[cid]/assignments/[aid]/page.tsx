"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import {
  emptyAssignment,
  useAssignmentsStore,
  type Assignment,
} from "../../../../store/assignmentsStore";
import * as client from "../../../client";
import { useIsEditor } from "../../../../account/roles";

const INPUT =
  "w-full rounded border border-neutral-300 bg-white px-3 py-2 font-sans text-sm";
const LABEL = "pt-2 text-sm md:text-right";
const ENTRY_OPTIONS = [
  { id: "wd-text-entry", label: "Text Entry", checked: false },
  { id: "wd-website-url", label: "Website URL", checked: true },
  { id: "wd-media-recordings", label: "Media Recordings", checked: false },
  { id: "wd-student-annotation", label: "Student Annotation", checked: false },
  { id: "wd-file-upload", label: "File Uploads", checked: false },
];
const ROW = "mb-4 grid grid-cols-1 gap-2 md:grid-cols-[160px_1fr] md:gap-4";

// Loads the course's assignments from Express, then shows the form for one.
export default function AssignmentEditor() {
  const { cid, aid } = useParams<{ cid: string; aid: string }>();
  const assignments = useAssignmentsStore((state) => state.assignments);
  const setAssignments = useAssignmentsStore((state) => state.setAssignments);
  const [loaded, setLoaded] = useState(false);
  useEffect(() => {
    const load = async () => {
      try {
        setAssignments(await client.findAssignmentsForCourse(cid));
      } finally {
        setLoaded(true);
      }
    };
    load();
  }, [cid, setAssignments]);
  if (!loaded) return null;
  const existing = assignments.find((a) => a._id === aid && a.course === cid);
  return (
    <AssignmentForm
      key={existing?._id ?? "new"}
      cid={cid}
      aid={aid}
      initial={existing ?? emptyAssignment(cid)}
    />
  );
}

function AssignmentForm({
  cid,
  aid,
  initial,
}: {
  cid: string;
  aid: string;
  initial: Assignment;
}) {
  const router = useRouter();
  const addAssignment = useAssignmentsStore((state) => state.addAssignment);
  const updateAssignment = useAssignmentsStore(
    (state) => state.updateAssignment,
  );
  const isNew = aid === "new";
  const canEdit = useIsEditor();
  // Local draft: edits only reach the server when Save is clicked.
  const [assignment, setAssignment] = useState<Assignment>(initial);
  const save = async () => {
    if (isNew) {
      const { _id, ...draft } = assignment;
      void _id; // the server assigns the id
      addAssignment(await client.createAssignmentForCourse(cid, draft));
    } else {
      updateAssignment(await client.updateAssignment(assignment));
    }
    router.push(`/courses/${cid}/assignments`);
  };
  return (
    <div id="wd-assignments-editor" className="max-w-3xl">
      {/* Students see the same screen, read-only. */}
      <fieldset disabled={!canEdit} className="m-0 min-w-0 border-0 p-0">
        <div className="mb-4">
          <label htmlFor="wd-name" className="mb-1 block text-sm font-medium">
            Assignment Name
          </label>
          <input
            id="wd-name"
            value={assignment.title}
            onChange={(e) =>
              setAssignment({ ...assignment, title: e.target.value })
            }
            className={INPUT}
          />
          <p id="wd-ai-assignment-id" className="mt-1 text-sm text-neutral-500">
            Assignment id: {isNew ? "(new)" : aid}
          </p>
        </div>
        <div className="mb-4">
          <textarea
            id="wd-description"
            rows={8}
            className={INPUT}
            value={assignment.description}
            onChange={(e) =>
              setAssignment({ ...assignment, description: e.target.value })
            }
          />
        </div>

        <div className={ROW}>
          <label htmlFor="wd-points" className={LABEL}>
            Points
          </label>
          <input
            id="wd-points"
            type="number"
            value={assignment.points}
            onChange={(e) =>
              setAssignment({ ...assignment, points: Number(e.target.value) })
            }
            className={INPUT}
          />
        </div>

        <div className={ROW}>
          <label htmlFor="wd-group" className={LABEL}>
            Assignment Group
          </label>
          <select id="wd-group" defaultValue="ASSIGNMENTS" className={INPUT}>
            <option value="ASSIGNMENTS">ASSIGNMENTS</option>
            <option value="QUIZZES">QUIZZES</option>
            <option value="EXAMS">EXAMS</option>
            <option value="PROJECT">PROJECT</option>
          </select>
        </div>

        <div className={ROW}>
          <label htmlFor="wd-display-grade-as" className={LABEL}>
            Display Grade as
          </label>
          <select
            id="wd-display-grade-as"
            defaultValue="PERCENTAGE"
            className={INPUT}
          >
            <option value="PERCENTAGE">Percentage</option>
            <option value="POINTS">Points</option>
            <option value="COMPLETE">Complete/Incomplete</option>
            <option value="LETTER">Letter Grade</option>
          </select>
        </div>

        <div className={ROW}>
          <label htmlFor="wd-submission-type" className={LABEL}>
            Submission Type
          </label>
          <div className="rounded border border-neutral-300 p-4">
            <select
              id="wd-submission-type"
              defaultValue="ONLINE"
              className={`${INPUT} mb-4`}
            >
              <option value="ONLINE">Online</option>
              <option value="ON_PAPER">On Paper</option>
              <option value="NO_SUBMISSION">No Submission</option>
            </select>
            <div className="mb-2 text-sm font-semibold">
              Online Entry Options
            </div>
            {ENTRY_OPTIONS.map(({ id, label, checked }) => (
              <div key={id} className="mb-2 flex items-center gap-2 text-sm">
                <input
                  type="checkbox"
                  name="online-entry"
                  id={id}
                  defaultChecked={checked}
                />
                <label htmlFor={id}>{label}</label>
              </div>
            ))}
          </div>
        </div>

        <div className={ROW}>
          <label htmlFor="wd-assign-to" className={LABEL}>
            Assign
          </label>
          <div className="rounded border border-neutral-300 p-4">
            <label
              htmlFor="wd-assign-to"
              className="mb-1 block text-sm font-semibold"
            >
              Assign to
            </label>
            <input
              id="wd-assign-to"
              defaultValue="Everyone"
              className={`${INPUT} mb-4`}
            />
            <label
              htmlFor="wd-due-date"
              className="mb-1 block text-sm font-semibold"
            >
              Due
            </label>
            <input
              type="date"
              id="wd-due-date"
              value={assignment.due}
              onChange={(e) =>
                setAssignment({ ...assignment, due: e.target.value })
              }
              className={`${INPUT} mb-4`}
            />
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="wd-available-from"
                  className="mb-1 block text-sm font-semibold"
                >
                  Available from
                </label>
                <input
                  type="date"
                  id="wd-available-from"
                  value={assignment.available}
                  onChange={(e) =>
                    setAssignment({ ...assignment, available: e.target.value })
                  }
                  className={INPUT}
                />
              </div>
              <div>
                <label
                  htmlFor="wd-available-until"
                  className="mb-1 block text-sm font-semibold"
                >
                  Until
                </label>
                <input
                  type="date"
                  id="wd-available-until"
                  value={assignment.until ?? ""}
                  onChange={(e) =>
                    setAssignment({ ...assignment, until: e.target.value })
                  }
                  className={INPUT}
                />
              </div>
            </div>
          </div>
        </div>

        <div className={ROW}>
          <label htmlFor="wd-ai-editor-notes" className={LABEL}>
            Sample notes
          </label>
          <textarea id="wd-ai-editor-notes" rows={3} className={INPUT} />
        </div>
      </fieldset>
      <hr className="my-4 border-neutral-300" />
      <div className="flex justify-end gap-2">
        <Link
          href={`/courses/${cid}/assignments`}
          id="wd-cancel"
          className="rounded border border-neutral-300 bg-neutral-100 px-3 py-1.5 text-sm text-neutral-900 no-underline"
        >
          {canEdit ? "Cancel" : "Back"}
        </Link>
        {canEdit && (
          <button
            type="button"
            onClick={save}
            id="wd-save"
            className="rounded border border-red-600 bg-red-600 px-3 py-1.5 text-sm text-white"
          >
            Save
          </button>
        )}
      </div>
    </div>
  );
}

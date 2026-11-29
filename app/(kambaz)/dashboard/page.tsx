"use client";

import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import "@/app/labs/lab2/tailwind/utilities.css";
import CourseCard from "./CourseCard";
import {
  emptyCourse,
  useCoursesStore,
  type Course,
} from "../store/coursesStore";
import { isEnrolled, useEnrollmentsStore } from "../store/enrollmentsStore";
import * as client from "../courses/client";
import { useAccountContext } from "../account/AccountContext";
import { isEditor } from "../account/roles";

const FIELD =
  "block w-full max-w-xl rounded border border-neutral-300 px-3 py-1.5 font-sans";

export default function Dashboard() {
  const courses = useCoursesStore((state) => state.courses);
  const setCourses = useCoursesStore((state) => state.setCourses);
  const addCourse = useCoursesStore((state) => state.addCourse);
  const updateCourse = useCoursesStore((state) => state.updateCourse);
  const enrollments = useEnrollmentsStore((state) => state.enrollments);
  const setEnrollments = useEnrollmentsStore((state) => state.setEnrollments);
  const { currentUser, sessionChecked } = useAccountContext();
  const canEdit = isEditor(currentUser);
  const router = useRouter();
  const [course, setCourse] = useState<Course>(emptyCourse);
  const [showAllCourses, setShowAllCourses] = useState(false);

  // Express is the source of truth: reload whenever the user or toggle changes.
  // Faculty see the courses they created (the server enrolls the author);
  // students see the courses they enrolled in.
  const fetchCourses = useCallback(async () => {
    if (!currentUser) return;
    try {
      setEnrollments(await client.findMyEnrollments());
      setCourses(
        showAllCourses
          ? await client.fetchAllCourses()
          : await client.findMyCourses(),
      );
    } catch {
      setCourses([]);
    }
  }, [currentUser, showAllCourses, setCourses, setEnrollments]);
  useEffect(() => {
    fetchCourses();
  }, [fetchCourses]);
  // The Dashboard is only for signed-in users.
  useEffect(() => {
    if (sessionChecked && !currentUser) router.push("/account/signin");
  }, [sessionChecked, currentUser, router]);

  // Unenrolling hides a card right away instead of waiting for a reload.
  const visibleCourses =
    currentUser && !showAllCourses
      ? courses.filter((c) => isEnrolled(enrollments, currentUser._id, c._id))
      : courses;

  const onAddCourse = async () => {
    if (!canEdit) return;
    const { _id, ...draft } = course;
    void _id; // the server assigns the id
    const newCourse = await client.createCourse(draft);
    addCourse(newCourse);
    // The server enrolled the author; refresh the enrollment cache.
    if (currentUser) setEnrollments(await client.findMyEnrollments());
  };
  const onUpdateCourse = async () => {
    const saved = await client.updateCourse(course);
    updateCourse(saved);
  };

  if (!currentUser) return null;
  return (
    <div id="wd-dashboard">
      <h1
        id="wd-dashboard-title"
        className="flex flex-wrap items-center justify-between gap-2 text-3xl font-semibold"
      >
        Dashboard
        {currentUser && (
          <button
            type="button"
            title={
              showAllCourses
                ? "Show only my courses"
                : "Browse all courses to enroll"
            }
            id="wd-enrollments-toggle"
            onClick={() => setShowAllCourses(!showAllCourses)}
            className="rounded bg-blue-600 px-3 py-1.5 text-sm font-medium text-white"
          >
            Enrollments
          </button>
        )}
      </h1>
      <hr className="my-3 border-neutral-300" />
      {canEdit && (
        <>
          <h5 className="flex flex-wrap items-center gap-2 text-lg font-semibold">
            New Course
            <button
              type="button"
              className="rounded bg-blue-600 px-3 py-1.5 text-sm font-medium text-white"
              id="wd-add-new-course-click"
              onClick={onAddCourse}
            >
              Add
            </button>
            <button
              type="button"
              className="rounded bg-yellow-400 px-3 py-1.5 text-sm font-medium"
              id="wd-update-course-click"
              onClick={onUpdateCourse}
            >
              Update
            </button>
          </h5>
          <div className="mt-2 mb-3 flex max-w-xl flex-col gap-2">
            <input
              className={FIELD}
              value={course.name}
              onChange={(e) => setCourse({ ...course, name: e.target.value })}
              id="wd-course-name"
              placeholder="Course name"
            />
            <textarea
              className={FIELD}
              rows={3}
              value={course.description}
              onChange={(e) =>
                setCourse({ ...course, description: e.target.value })
              }
              id="wd-course-description"
              placeholder="Course description"
            />
            <div className="flex flex-wrap gap-2">
              <label className="flex flex-1 flex-col text-sm">
                Course number
                <input
                  className={FIELD}
                  value={course.number}
                  onChange={(e) =>
                    setCourse({ ...course, number: e.target.value })
                  }
                  id="wd-course-number"
                />
              </label>
              <label className="flex flex-1 flex-col text-sm">
                Start date
                <input
                  type="date"
                  className={FIELD}
                  value={course.startDate}
                  onChange={(e) =>
                    setCourse({ ...course, startDate: e.target.value })
                  }
                  id="wd-course-start-date"
                />
              </label>
            </div>
          </div>
          <hr className="my-3 border-neutral-300" />
        </>
      )}
      <h2 id="wd-dashboard-published" className="text-2xl">
        Published Courses ({visibleCourses.length})
      </h2>
      <hr className="my-3 border-neutral-300" />
      {visibleCourses.length === 0 && (
        <p id="wd-dashboard-empty" className="mb-4 text-neutral-600">
          {canEdit
            ? "You have no courses yet. Fill in New Course above and click Add."
            : "You are not enrolled in any courses yet. Click Enrollments to browse all courses and enroll."}
        </p>
      )}
      <div id="wd-dashboard-courses" className="flex flex-wrap gap-8">
        {visibleCourses.map((c) => (
          <CourseCard
            key={c._id}
            course={c}
            onEdit={() => setCourse(c)}
            fetchCourses={fetchCourses}
          />
        ))}
      </div>
    </div>
  );
}

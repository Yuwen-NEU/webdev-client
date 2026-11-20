"use client";

import { ReactNode, useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { FaAlignJustify } from "react-icons/fa";
import CourseNavigation from "./Navigation";
import Breadcrumb from "./Breadcrumb";
import { useCoursesStore, type Course } from "../../store/coursesStore";
import { useAccountContext } from "../../account/AccountContext";
import * as client from "../client";

export default function CoursesLayout({
  children,
}: Readonly<{
  children: ReactNode;
}>) {
  const { cid } = useParams();
  const courseId = typeof cid === "string" ? cid : "";
  const courses = useCoursesStore((state) => state.courses);
  const [fetchedCourse, setFetchedCourse] = useState<Course | undefined>();
  const course = courses.find((c) => c._id === courseId) ?? fetchedCourse;
  const { currentUser } = useAccountContext();
  const router = useRouter();
  const [showCourseNav, setShowCourseNav] = useState(true);
  const cached = courses.some((c) => c._id === courseId);

  // Opened directly (not from the Dashboard): ask Express for the course name.
  useEffect(() => {
    if (cached) return;
    client
      .fetchAllCourses()
      .then((all) => setFetchedCourse(all.find((c) => c._id === courseId)))
      .catch(() => setFetchedCourse(undefined));
  }, [cached, courseId]);

  // Signed-in users may only open courses they are enrolled in.
  useEffect(() => {
    if (!currentUser) return;
    client
      .findMyEnrollments()
      .then((mine) => {
        if (!mine.some((e) => e.course === courseId)) router.replace("/dashboard");
      })
      .catch(() => {});
  }, [currentUser, courseId, router]);

  return (
    <div id="wd-courses">
      <h2 className="flex items-center text-2xl text-red-600">
        <FaAlignJustify
          className="me-4 mb-1 cursor-pointer text-xl"
          onClick={() => setShowCourseNav(!showCourseNav)}
          title="Toggle course navigation"
          id="wd-course-nav-toggle"
        />
        <Breadcrumb course={course} />
        <span id="wd-course-id" className="ms-2 text-base text-neutral-500">
          ({course?._id})
        </span>
      </h2>
      <hr className="my-3 border-neutral-300" />
      <div className="flex gap-4">
        {showCourseNav && (
          <div className="hidden w-[140px] shrink-0 md:block">
            <CourseNavigation cid={courseId} />
          </div>
        )}
        <div className="min-w-0 flex-1">{children}</div>
      </div>
    </div>
  );
}

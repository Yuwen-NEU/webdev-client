import Link from "next/link";
import Image from "next/image";
import { useCoursesStore, type Course } from "../store/coursesStore";
import { isEnrolled, useEnrollmentsStore } from "../store/enrollmentsStore";
import { useAccountContext } from "../account/AccountContext";
import * as client from "../courses/client";
import { isEditor } from "../account/roles";

const BTN =
  "inline-flex items-center justify-center rounded px-3 py-1.5 text-sm font-medium";

export default function CourseCard({
  course,
  onEdit,
  fetchCourses,
}: {
  course: Course;
  onEdit: () => void;
  fetchCourses: () => Promise<void>;
}) {
  const deleteCourse = useCoursesStore((state) => state.deleteCourse);
  const enrollments = useEnrollmentsStore((state) => state.enrollments);
  const { currentUser } = useAccountContext();
  const canEdit = isEditor(currentUser);
  const enrolled =
    currentUser !== null &&
    isEnrolled(enrollments, currentUser._id, course._id);

  const onDeleteCourse = async () => {
    await client.deleteCourse(course._id);
    deleteCourse(course._id);
  };
  const onToggleEnrollment = async () => {
    if (!currentUser) return;
    if (enrolled) await client.unenrollFromCourse(currentUser._id, course._id);
    else await client.enrollIntoCourse(currentUser._id, course._id);
    // Refetch courses (and enrollments) so the card and its label update.
    await fetchCourses();
  };
  return (
    <div className="wd-dashboard-course w-[300px] max-w-full overflow-hidden rounded-lg border border-neutral-200 bg-white shadow-sm">
      <Link
        href={`/courses/${course._id}/home`}
        className="wd-dashboard-course-link block text-neutral-900 no-underline"
      >
        <Image
          src={course.image}
          width={300}
          height={160}
          alt={course.name}
          className="h-40 w-full object-cover"
        />
        <div className="p-4">
          <h5 className="wd-dashboard-course-title m-0 mb-2 truncate text-lg font-semibold whitespace-nowrap">
            {course.name}
          </h5>
          <p className="wd-dashboard-course-description m-0 mb-3 h-[100px] overflow-hidden text-sm text-neutral-600">
            {course.description}
          </p>
          <div className="flex flex-wrap gap-2">
            <button type="button" className={`${BTN} bg-blue-600 text-white`}>
              Go
            </button>
            {canEdit && (
              <>
                <button
                  type="button"
                  id="wd-edit-course-click"
                  className={`${BTN} bg-yellow-400`}
                  onClick={(event) => {
                    event.preventDefault();
                    onEdit();
                  }}
                >
                  Edit
                </button>
                <button
                  type="button"
                  id="wd-delete-course-click"
                  className={`${BTN} bg-red-600 text-white`}
                  onClick={(event) => {
                    event.preventDefault();
                    onDeleteCourse();
                  }}
                >
                  Delete
                </button>
              </>
            )}
            {currentUser && (
              <button
                type="button"
                id={
                  enrolled
                    ? "wd-unenroll-course-click"
                    : "wd-enroll-course-click"
                }
                className={`${BTN} text-white ${enrolled ? "bg-red-600" : "bg-green-600"}`}
                onClick={(event) => {
                  event.preventDefault();
                  onToggleEnrollment();
                }}
              >
                {enrolled ? "Unenroll" : "Enroll"}
              </button>
            )}
          </div>
        </div>
      </Link>
    </div>
  );
}

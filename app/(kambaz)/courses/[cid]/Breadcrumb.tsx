"use client";

import { usePathname } from "next/navigation";

export default function Breadcrumb({
  course,
}: {
  course: { name: string } | undefined;
}) {
  const pathname = usePathname() ?? "";
  // /courses/:cid/<section>/... -> label the section, even on deeper pages
  // such as /quizzes/:qid/edit.
  const section = pathname.split("/")[3] ?? "";
  const label =
    section === "people"
      ? "People"
      : section.charAt(0).toUpperCase() + section.slice(1);
  return (
    <span id="wd-breadcrumb">
      {course?.name} &gt; {label}
    </span>
  );
}

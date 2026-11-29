"use client";

import DOMPurify from "dompurify";

// Shows HTML written in the rich-text editor. Sanitized first, because
// quiz text is stored on the server and shown to other users.
export default function RichText({
  html,
  className = "",
  id,
}: {
  html: string;
  className?: string;
  id?: string;
}) {
  const clean =
    typeof window === "undefined" ? "" : DOMPurify.sanitize(html ?? "");
  return (
    <div
      id={id}
      className={`wd-rich-text ${className}`}
      dangerouslySetInnerHTML={{ __html: clean }}
    />
  );
}

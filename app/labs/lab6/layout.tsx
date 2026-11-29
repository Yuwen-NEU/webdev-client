import { ReactNode } from "react";
import "@/app/labs/lab2/tailwind/utilities.css";

// Lab 6 controls are styled with Lab 2's Tailwind utilities (no Preflight).
export default function Lab6Layout({
  children,
}: Readonly<{ children: ReactNode }>) {
  return <>{children}</>;
}

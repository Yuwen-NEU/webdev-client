"use client";

import { create } from "zustand";

export type Enrollment = { _id: string; user: string; course: string };

// Client cache of the signed-in user's enrollments from Express.
type EnrollmentsStore = {
  enrollments: Enrollment[];
  setEnrollments: (enrollments: Enrollment[]) => void;
};

export const isEnrolled = (
  enrollments: Enrollment[],
  user: string,
  course: string,
) => enrollments.some((e) => e.user === user && e.course === course);

export const useEnrollmentsStore = create<EnrollmentsStore>((set) => ({
  enrollments: [],
  setEnrollments: (enrollments) => set({ enrollments }),
}));

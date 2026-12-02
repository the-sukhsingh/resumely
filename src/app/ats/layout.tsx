import type { Metadata } from "next";
import React from "react";

export const metadata: Metadata = {
  title: "ATS Resume Checker",
  description:
    "Upload any PDF resume for an instant AI ATS readiness score, 4-axis rubric breakdown, strengths analysis, and optional job description keyword match.",
  alternates: {
    canonical: "/ats",
  },
};

export default function AtsLayout({ children }: { children: React.ReactNode }) {
  return children;
}

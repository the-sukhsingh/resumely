"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import { signIn } from "next-auth/react";
import { useQuery } from "convex/react";
import { api } from "../../../convex/_generated/api";
import { Doc } from "../../../convex/_generated/dataModel";
import { useAuth } from "@/context/AuthContext";
import Feedback from "@/components/custom/feedback";
import ColoredButton from "@/components/custom/colored-button";
import AtsResultsView from "@/components/ats/AtsResultsView";
import { AtsPreviewReport, AtsReport } from "@/types/ats";
import {
  UploadFile,
  CheckCircle as DuoCheckCircle,
  DuoFile,
} from "@/components/icons";
import {
  AlertCircle,
  ChevronDown,
  ChevronUp,
  Loader2,
  ScanSearch,
  Sparkles,
} from "lucide-react";
import { cn } from "@/lib/utils";

const PENDING_STORAGE_KEY = "resumely_ats_pending";
const PENDING_TTL_MS = 30 * 60 * 1000;

interface PendingAtsPayload {
  resumeText: string;
  fileName: string;
  jobDescription: string;
  previewReport: AtsPreviewReport;
  savedAt: number;
}

function savePendingAts(payload: PendingAtsPayload) {
  try {
    sessionStorage.setItem(PENDING_STORAGE_KEY, JSON.stringify(payload));
  } catch {
    // Ignore storage errors in restricted browsing modes
  }
}

function loadPendingAts(): PendingAtsPayload | null {
  try {
    const raw = sessionStorage.getItem(PENDING_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as PendingAtsPayload;
    if (!parsed?.resumeText || !parsed?.previewReport) return null;
    if (Date.now() - (parsed.savedAt || 0) > PENDING_TTL_MS) {
      sessionStorage.removeItem(PENDING_STORAGE_KEY);
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

function clearPendingAts() {
  try {
    sessionStorage.removeItem(PENDING_STORAGE_KEY);
  } catch {
    // Ignore storage errors
  }
}

function masterResumeToText(master: Doc<"resumeVersions">): string {
  const lines: string[] = [];
  const p = master.personalInfo;
  if (p) {
    lines.push(p.name);
    const contact = [p.email, p.phone, p.location, p.linkedin, p.github, p.website]
      .filter(Boolean)
      .join(" | ");
    if (contact) lines.push(contact);
  }
  if (master.summary) {
    lines.push("", "SUMMARY", master.summary);
  }
  if (master.experience?.length) {
    lines.push("", "EXPERIENCE");
    for (const exp of master.experience) {
      lines.push(
        `${exp.position} — ${exp.company}${exp.location ? ` (${exp.location})` : ""} | ${exp.startDate} - ${exp.current ? "Present" : exp.endDate || ""}`
      );
      for (const b of exp.bullets || []) {
        if (b) lines.push(`• ${b}`);
      }
    }
  }
  if (master.projects?.length) {
    lines.push("", "PROJECTS");
    for (const proj of master.projects) {
      lines.push(`${proj.name}: ${proj.description}`);
      if (proj.technologies?.length) {
        lines.push(`Technologies: ${proj.technologies.filter(Boolean).join(", ")}`);
      }
      for (const b of proj.bullets || []) {
        if (b) lines.push(`• ${b}`);
      }
    }
  }
  if (master.skills?.length) {
    lines.push("", "SKILLS");
    for (const group of master.skills) {
      const items = (group.items || []).filter(Boolean).join(", ");
      if (items) lines.push(`${group.category}: ${items}`);
    }
  }
  if (master.education?.length) {
    lines.push("", "EDUCATION");
    for (const edu of master.education) {
      lines.push(
        `${edu.degree}${edu.field ? ` in ${edu.field}` : ""} — ${edu.institution}${edu.gpa ? ` (GPA: ${edu.gpa})` : ""}`
      );
    }
  }
  if (master.certifications?.length) {
    lines.push("", "CERTIFICATIONS");
    for (const cert of master.certifications) {
      lines.push(`${cert.name} — ${cert.issuer}${cert.date ? ` (${cert.date})` : ""}`);
    }
  }
  if (master.achievements?.length) {
    lines.push("", "ACHIEVEMENTS");
    for (const ach of master.achievements) {
      lines.push(`${ach.title}: ${ach.description}`);
    }
  }
  return lines.join("\n").trim();
}

export default function AtsCheckerPage() {
  const { user, isAuthenticated, isLoading: authLoading } = useAuth();
  const masterResume = useQuery(
    api.masterResumes.getMasterResumeByUser,
    user ? { userId: user._id } : "skip"
  );

  const inputRef = useRef<HTMLInputElement>(null);
  const autoUnlockStartedRef = useRef(false);

  const [dragActive, setDragActive] = useState(false);
  const [analyzing, setAnalyzing] = useState(false);
  const [unlockingFull, setUnlockingFull] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [showJdInput, setShowJdInput] = useState(false);
  const [jobDescription, setJobDescription] = useState("");
  const [report, setReport] = useState<AtsReport | null>(null);
  const [selectedFileName, setSelectedFileName] = useState<string | null>(null);

  const runTextAnalysis = useCallback(
    async (resumeText: string, fileName: string, jdText: string, isAutoUnlock = false) => {
      setError(null);
      if (isAutoUnlock) {
        setUnlockingFull(true);
      } else {
        setAnalyzing(true);
      }

      try {
        const res = await fetch("/api/ats/analyze", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            resumeText,
            fileName,
            jobDescription: jdText.trim() || undefined,
          }),
        });

        const data = await res.json();
        if (!res.ok) {
          throw new Error(data.error || "Failed to analyze resume.");
        }

        const nextReport = data as AtsReport;
        setReport(nextReport);

        if (!nextReport.authenticated) {
          savePendingAts({
            resumeText: nextReport.resumeText,
            fileName: nextReport.fileName,
            jobDescription: jdText,
            previewReport: nextReport,
            savedAt: Date.now(),
          });
        } else {
          clearPendingAts();
        }
      } catch (err) {
        const message = err instanceof Error ? err.message : "Failed to run ATS analysis.";
        setError(message);
      } finally {
        setAnalyzing(false);
        setUnlockingFull(false);
      }
    },
    []
  );

  // Automatically unlock full report after returning from OAuth sign-in
  useEffect(() => {
    if (authLoading || !isAuthenticated || autoUnlockStartedRef.current) return;
    if (report?.authenticated) return;

    const pending = loadPendingAts();
    if (!pending) return;

    autoUnlockStartedRef.current = true;

    void Promise.resolve().then(() => {
      setReport(pending.previewReport);
      setJobDescription(pending.jobDescription || "");
      if (pending.jobDescription?.trim()) {
        setShowJdInput(true);
      }

      void runTextAnalysis(
        pending.resumeText,
        pending.fileName,
        pending.jobDescription || "",
        true
      );
    });
  }, [authLoading, isAuthenticated, report?.authenticated, runTextAnalysis]);

  // Never display gated enhancements if the user is not authenticated
  const visibleReport = !authLoading && !isAuthenticated && report?.authenticated ? null : report;

  const handleFile = async (file: File) => {
    if (file.type !== "application/pdf" && !file.name.toLowerCase().endsWith(".pdf")) {
      setError("Please upload a PDF file (.pdf).");
      return;
    }

    setError(null);
    setSelectedFileName(file.name);
    setAnalyzing(true);
    clearPendingAts();

    try {
      const formData = new FormData();
      formData.append("file", file);
      if (jobDescription.trim()) {
        formData.append("jobDescription", jobDescription.trim());
      }

      const res = await fetch("/api/ats/analyze", {
        method: "POST",
        body: formData,
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Failed to analyze PDF resume.");
      }

      const nextReport = data as AtsReport;
      setReport(nextReport);

      if (!nextReport.authenticated) {
        savePendingAts({
          resumeText: nextReport.resumeText,
          fileName: nextReport.fileName,
          jobDescription,
          previewReport: nextReport,
          savedAt: Date.now(),
        });
      }
    } catch (err) {
      const message = err instanceof Error ? err.message : "Failed to analyze resume.";
      setError(message);
    } finally {
      setAnalyzing(false);
      setSelectedFileName(null);
    }
  };

  const handleCheckMasterResume = async () => {
    if (!masterResume) return;
    const text = masterResumeToText(masterResume);
    if (text.length < 50) {
      setError("Your Master Resume does not have enough content yet to run an ATS check.");
      return;
    }
    clearPendingAts();
    await runTextAnalysis(text, masterResume.name || "Master Resume", jobDescription);
  };

  const handleSignInToUnlock = () => {
    if (report && !report.authenticated) {
      savePendingAts({
        resumeText: report.resumeText,
        fileName: report.fileName,
        jobDescription,
        previewReport: report,
        savedAt: Date.now(),
      });
    }
    void signIn("google", { redirectTo: "/ats" });
  };

  const handleReset = () => {
    clearPendingAts();
    autoUnlockStartedRef.current = false;
    setReport(null);
    setError(null);
    setSelectedFileName(null);
  };

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    if (e.dataTransfer.files?.[0]) {
      void handleFile(e.dataTransfer.files[0]);
    }
  };

  return (
    <div className="min-h-screen w-full bg-background text-foreground antialiased selection:bg-neutral-200 dark:selection:bg-neutral-800">
      {/* Subtle ambient background matching /resume, /tracker, and /mcp */}
      <div className="pointer-events-none fixed inset-0 noise opacity-50 bg-primary/5 dark:opacity-30" />

      <main id="main-content" className="relative z-10 max-w-5xl mx-auto px-6 pt-20 pb-24 space-y-7">
        <Feedback />

        {/* ─── Hero Anchor Card ─── */}
        <section className="group relative rounded-[30px] bg-linear-to-b from-card/90 to-card/40 dark:from-card/40 dark:to-card/10 p-5 sm:p-6 transition-all duration-200 shadow-xs overflow-hidden outline-2 outline-white dark:outline-black">
          <div className="absolute inset-0 blur-2xl pointer-events-none">
            <span className="size-100 rounded-full bg-violet-200/50 dark:bg-violet-400/20 inline-flex absolute -left-5 -translate-y-1/2" />
            <span className="size-100 rounded-full bg-emerald-200/50 dark:bg-emerald-400/10 inline-flex absolute -right-5 -translate-y-1/3" />
          </div>

          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-5 relative z-10">
            <div className="space-y-2">
              <div>
                <div className="flex items-center gap-2">
                  <h1 className="text-base sm:text-lg font-semibold tracking-tight text-foreground">
                    ATS Resume Checker
                  </h1>
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-medium text-emerald-600 dark:text-emerald-400 bg-emerald-500/10">
                    <ScanSearch className="size-3" />
                    <span>AI Powered</span>
                  </span>
                </div>
                <p className="text-xs text-muted-foreground mt-0.5">
                  Upload any PDF resume for an instant AI ATS readiness score, strengths breakdown, and tailored improvement plan
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-3 pt-0.5 text-[11px] font-medium text-foreground/90">
                <span className="inline-flex items-center gap-1">
                  <strong className="text-foreground font-semibold">Instant</strong>
                  <span className="text-muted-foreground">score &amp; strengths</span>
                </span>
                <span className="inline-flex items-center gap-1">
                  <strong className="text-foreground font-semibold">4-axis</strong>
                  <span className="text-muted-foreground">ATS rubric</span>
                </span>
                <span className="inline-flex items-center gap-1">
                  <strong className="text-foreground font-semibold">Optional</strong>
                  <span className="text-muted-foreground">job description match</span>
                </span>
              </div>
            </div>

            {isAuthenticated && masterResume && !visibleReport && (
              <div className="flex items-center gap-2.5 shrink-0 self-start lg:self-center">
                <ColoredButton
                  type="button"
                  color="neutral"
                  size="lg"
                  disabled={analyzing}
                  onClick={handleCheckMasterResume}
                  className="rounded-full px-5 active:scale-[0.97] cursor-pointer"
                >
                  {analyzing ? (
                    <Loader2 className="size-3.5 animate-spin mr-1.5" />
                  ) : (
                    <DuoFile size={15} className="mr-1.5" />
                  )}
                  <span>Check Master Resume</span>
                </ColoredButton>
              </div>
            )}
          </div>
        </section>

        {/* Inline Error Alert */}
        {error && (
          <div
            role="alert"
            className="rounded-2xl border border-rose-500/30 bg-rose-500/8 px-4 py-3 flex items-start gap-3 text-xs text-rose-700 dark:text-rose-300"
          >
            <AlertCircle className="size-4 shrink-0 mt-0.5" />
            <div className="flex-1 leading-relaxed">{error}</div>
          </div>
        )}

        {/* ─── Upload Workbench OR Results View ─── */}
        {visibleReport ? (
          <AtsResultsView
            report={visibleReport}
            hasJobDescription={jobDescription.trim().length > 0}
            unlockingFull={unlockingFull}
            onReset={handleReset}
            onSignInToUnlock={handleSignInToUnlock}
          />
        ) : (
          <section className="relative rounded-3xl border border-border/70 bg-card/40 dark:bg-card/20 backdrop-blur-md overflow-hidden shadow-xs">
            {/* Optional Job Description Accordion Toggle */}
            <div className="px-6 sm:px-8 pt-5 pb-4 border-b border-border/50 flex flex-col gap-3">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="space-y-0.5">
                  <h2 className="text-sm font-semibold tracking-tight text-foreground">
                    Upload your resume PDF
                  </h2>
                  <p className="text-xs text-muted-foreground">
                    {isAuthenticated
                      ? "Get your full ATS score, strengths, and prioritized enhancements."
                      : "Get your ATS score and strengths immediately — sign in after to unlock full enhancements."}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => setShowJdInput((v) => !v)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium bg-muted/50 hover:bg-muted text-foreground border border-border/60 transition-colors cursor-pointer"
                >
                  <Sparkles className="size-3.5 text-amber-500" />
                  <span>{showJdInput ? "Hide job description" : "Add target job description (optional)"}</span>
                  {showJdInput ? (
                    <ChevronUp className="size-3.5 text-muted-foreground" />
                  ) : (
                    <ChevronDown className="size-3.5 text-muted-foreground" />
                  )}
                </button>
              </div>

              {showJdInput && (
                <div className="pt-1">
                  <textarea
                    value={jobDescription}
                    onChange={(e) => setJobDescription(e.target.value)}
                    disabled={analyzing}
                    rows={4}
                    placeholder="Paste the job posting or role requirements here to score keyword alignment against a specific role..."
                    className="w-full rounded-2xl border border-border/70 bg-background/70 px-4 py-3 text-xs text-foreground placeholder:text-muted-foreground/60 focus:outline-none focus:ring-1 focus:ring-foreground/25 focus:border-foreground/30 transition-colors resize-y"
                  />
                </div>
              )}
            </div>

            {/* Interactive Drop Canvas (matches ResumeUploader) */}
            <div className="p-6 sm:p-10 bg-linear-to-b from-transparent to-muted/5">
              <div
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    inputRef.current?.click();
                  }
                }}
                onClick={() => !analyzing && inputRef.current?.click()}
                onDragEnter={handleDrag}
                onDragLeave={handleDrag}
                onDragOver={handleDrag}
                onDrop={handleDrop}
                className={cn(
                  "group relative flex flex-col items-center justify-center py-10 sm:py-14 px-6 sm:px-12 rounded-2xl border-2 border-dashed transition-all duration-150 cursor-pointer outline-none text-center select-none",
                  "bg-background/40 hover:bg-muted/20 border-border/80 hover:border-foreground/30",
                  dragActive && "border-foreground/60 bg-muted/40 ring-4 ring-foreground/5 scale-[1.005]",
                  analyzing && "pointer-events-none opacity-85"
                )}
              >
                <input
                  ref={inputRef}
                  type="file"
                  id="ats-resume-upload-input"
                  className="hidden"
                  accept=".pdf,application/pdf"
                  onChange={(e) => {
                    if (e.target.files?.[0]) {
                      void handleFile(e.target.files[0]);
                      e.target.value = "";
                    }
                  }}
                />

                {analyzing ? (
                  <div className="flex flex-col items-center justify-center py-4">
                    <div className="size-12 rounded-full border border-border/80 bg-background flex items-center justify-center mb-3 shadow-xs">
                      <Loader2 className="size-5 animate-spin text-foreground" />
                    </div>
                    <p className="text-sm font-semibold tracking-tight text-foreground">
                      Scoring {selectedFileName || "Resume"}...
                    </p>
                    <p className="text-xs text-muted-foreground mt-1 max-w-xs leading-relaxed">
                      Running AI ATS readability, keyword, and impact checks.
                    </p>
                    <div className="w-36 h-1 rounded-full bg-muted overflow-hidden mt-4">
                      <div className="h-full bg-foreground/60 rounded-full animate-pulse" />
                    </div>
                  </div>
                ) : (
                  <>
                    <div className="size-14 rounded-2xl border border-border/80 bg-background/90 flex items-center justify-center text-foreground group-hover:scale-105 group-hover:border-foreground/30 transition-all duration-150 shadow-xs mb-4">
                      <UploadFile size={32} />
                    </div>

                    <div className="space-y-1">
                      <p className="text-sm sm:text-base font-medium text-foreground tracking-tight">
                        Drop your PDF resume here, or browse
                      </p>
                      <p className="text-xs text-muted-foreground max-w-sm mx-auto leading-relaxed">
                        No account needed to check your ATS score and strengths. Sign in anytime to reveal full enhancement suggestions.
                      </p>
                    </div>

                    <div className="mt-5 flex items-center gap-3">
                      <ColoredButton
                        type="button"
                        color="neutral"
                        size="default"
                        className="rounded-full px-5 font-medium"
                      >
                        Choose PDF File
                      </ColoredButton>
                    </div>
                  </>
                )}
              </div>
            </div>

            {/* Bottom Tabular Spec Strip (matches ResumeVersionList) */}
            <div className="px-6 sm:px-8 py-3 bg-muted/20 border-t border-border/50 flex flex-wrap items-center justify-between gap-y-2 gap-x-6 text-[11px] text-muted-foreground font-mono">
              <div className="flex items-center gap-4">
                <span>FORMAT: PDF (.pdf)</span>
                <span className="hidden sm:inline text-border">·</span>
                <span>LIMIT: 10MB</span>
              </div>
              <div className="flex items-center gap-2 text-foreground/80">
                <span className="text-emerald-500 inline-flex items-center">
                  <DuoCheckCircle size={14} />
                </span>
                <span>AI ATS ENGINE READY</span>
              </div>
            </div>
          </section>
        )}
      </main>
    </div>
  );
}

"use client";

import React from "react";
import Link from "@/components/navigation/Link";
import { AtsReport } from "@/types/ats";
import ScoreGauge from "./ScoreGauge";
import ColoredButton from "@/components/custom/colored-button";
import { CheckCircle as DuoCheckCircle, DuoFile } from "@/components/icons";
import {
  AlertTriangle,
  ArrowUpRight,
  Check,
  Loader2,
  Lock,
  RotateCcw,
  Sparkles,
  Tag,
  Wrench,
} from "lucide-react";
import { cn } from "@/lib/utils";

interface AtsResultsViewProps {
  report: AtsReport;
  hasJobDescription: boolean;
  unlockingFull: boolean;
  onReset: () => void;
  onSignInToUnlock: () => void;
}

const PRIORITY_STYLES: Record<"high" | "medium" | "low", { label: string; className: string }> = {
  high: {
    label: "High Impact",
    className: "bg-rose-500/10 text-rose-600 dark:text-rose-400 border-rose-500/20",
  },
  medium: {
    label: "Medium",
    className: "bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/20",
  },
  low: {
    label: "Polish",
    className: "bg-muted text-muted-foreground border-border/60",
  },
};

export default function AtsResultsView({
  report,
  hasJobDescription,
  unlockingFull,
  onReset,
  onSignInToUnlock,
}: AtsResultsViewProps) {
  return (
    <div className="space-y-6">
      {/* ─── Score Overview Card ─── */}
      <section className="rounded-3xl border border-border/60 bg-card/50 backdrop-blur-xl p-5 sm:p-7 space-y-6 shadow-xs">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-border/50">
          <div className="flex items-center gap-3 min-w-0">
            <div className="size-9 rounded-2xl bg-primary/8 text-foreground flex items-center justify-center shrink-0 border border-border/50">
              <DuoFile size={18} />
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <h2 className="text-sm sm:text-base font-semibold tracking-tight truncate">
                  {report.fileName}
                </h2>
                <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-mono uppercase tracking-wider bg-muted/70 text-muted-foreground border border-border/50">
                  {hasJobDescription ? "JD Calibrated" : "General ATS Rubric"}
                </span>
              </div>
              <p className="text-xs text-muted-foreground mt-0.5 line-clamp-2">
                {report.summary}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onReset}
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-medium bg-muted/50 hover:bg-muted text-foreground border border-border/60 transition-colors cursor-pointer self-start sm:self-center shrink-0"
          >
            <RotateCcw className="size-3.5" />
            <span>Check another resume</span>
          </button>
        </div>

        <ScoreGauge
          score={report.score}
          verdict={report.verdict}
          categoryScores={report.categoryScores}
        />
      </section>

      {/* ─── Section 1: What Is Good (Always Visible) ─── */}
      <section className="space-y-3.5">
        <div className="flex items-center justify-between px-1">
          <div className="flex items-center gap-2">
            <span className="text-emerald-500 inline-flex items-center">
              <DuoCheckCircle size={18} />
            </span>
            <h3 className="text-sm font-semibold tracking-tight text-foreground">
              What&apos;s Working Well
            </h3>
          </div>
          <span className="text-xs text-muted-foreground">
            {report.strengths.length} strengths detected
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
          {report.strengths.map((item, idx) => (
            <div
              key={`${item.title}-${idx}`}
              className="rounded-3xl border border-border/60 bg-card/40 backdrop-blur-xl p-5 space-y-2"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-foreground">
                  <span className="size-5 rounded-full bg-emerald-500/12 text-emerald-600 dark:text-emerald-400 inline-flex items-center justify-center shrink-0">
                    <Check className="size-3" />
                  </span>
                  <span>{item.title}</span>
                </span>
                <span className="px-2 py-0.5 rounded-full text-[10px] font-mono text-muted-foreground bg-muted/60 border border-border/40 shrink-0">
                  {item.section}
                </span>
              </div>
              <p className="text-xs text-muted-foreground leading-relaxed pl-6.5">
                {item.detail}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* ─── Section 2: What to Change & Enhance (Server-Gated Until Authenticated) ─── */}
      <section className="space-y-3.5">
        <div className="flex items-center justify-between px-1">
          <div className="flex items-center gap-2">
            <span className="text-amber-500 inline-flex items-center">
              {report.authenticated ? (
                <Wrench className="size-4" />
              ) : (
                <Lock className="size-4" />
              )}
            </span>
            <h3 className="text-sm font-semibold tracking-tight text-foreground">
              What to Change &amp; Enhance
            </h3>
          </div>
          <span className="text-xs text-muted-foreground">
            {report.authenticated
              ? `${report.enhancements.length} recommended improvements`
              : "Sign in to unlock"}
          </span>
        </div>

        {unlockingFull ? (
          <div className="rounded-3xl border border-border/60 bg-card/40 backdrop-blur-xl p-8 flex flex-col items-center justify-center text-center gap-3">
            <div className="size-11 rounded-2xl bg-primary/8 border border-border/60 flex items-center justify-center">
              <Loader2 className="size-5 animate-spin text-foreground" />
            </div>
            <div className="space-y-1">
              <p className="text-sm font-semibold text-foreground">
                Unlocking your enhancement plan...
              </p>
              <p className="text-xs text-muted-foreground max-w-sm">
                Generating prioritized edits, missing ATS keywords, and formatting diagnostics for {report.fileName}.
              </p>
            </div>
          </div>
        ) : !report.authenticated ? (
          /* Gated View — Zero backend enhancement data is loaded or rendered here */
          <div className="relative rounded-3xl border border-border/60 bg-card/40 backdrop-blur-xl overflow-hidden">
            {/* Static decorative placeholder rows (no real data) */}
            <div
              aria-hidden="true"
              className="p-5 sm:p-6 space-y-3.5 select-none pointer-events-none blur-[6px] opacity-45"
            >
              {[1, 2, 3].map((row) => (
                <div
                  key={row}
                  className="rounded-2xl border border-border/60 bg-background/60 p-4 space-y-2.5"
                >
                  <div className="flex items-center justify-between gap-3">
                    <div className="h-3.5 w-48 rounded-full bg-foreground/15" />
                    <div className="h-4 w-20 rounded-full bg-amber-500/20" />
                  </div>
                  <div className="h-2.5 w-full rounded-full bg-muted-foreground/20" />
                  <div className="h-2.5 w-4/5 rounded-full bg-muted-foreground/15" />
                </div>
              ))}
            </div>

            {/* Centered Auth Gate Overlay */}
            <div className="absolute inset-0 flex items-center justify-center p-5 bg-linear-to-b from-background/40 via-background/75 to-background/90">
              <div className="w-full max-w-md rounded-3xl border border-border/70 bg-card/95 backdrop-blur-xl p-6 text-center shadow-lg space-y-4">
                <div className="size-11 rounded-2xl bg-amber-500/10 text-amber-600 dark:text-amber-400 border border-amber-500/20 flex items-center justify-center mx-auto">
                  <Lock className="size-5" />
                </div>

                <div className="space-y-1.5">
                  <h4 className="text-base font-semibold tracking-tight text-foreground">
                    Log in to see what to change &amp; enhance
                  </h4>
                  <p className="text-xs text-muted-foreground leading-relaxed">
                    Sign in to unlock prioritized ATS fixes, specific bullet rewrites, missing keyword gaps, and formatting checks for your resume.
                  </p>
                </div>

                <div className="pt-1 flex flex-col items-center gap-2.5">
                  <ColoredButton
                    type="button"
                    color="blue"
                    size="lg"
                    onClick={onSignInToUnlock}
                    className="w-full rounded-full font-medium cursor-pointer"
                  >
                    <Sparkles className="size-4 mr-1.5" />
                    <span>Continue with Google to Unlock Full Report</span>
                  </ColoredButton>
                  <span className="text-[11px] text-muted-foreground">
                    Your uploaded resume stays ready and unlocks automatically after login.
                  </span>
                </div>
              </div>
            </div>
          </div>
        ) : (
          /* Authenticated Full Results */
          <div className="space-y-6">
            {/* Priority Enhancements */}
            <div className="space-y-3">
              {report.enhancements.map((item, idx) => {
                const priority = PRIORITY_STYLES[item.priority] ?? PRIORITY_STYLES.medium;
                return (
                  <div
                    key={`${item.title}-${idx}`}
                    className="rounded-3xl border border-border/60 bg-card/40 backdrop-blur-xl p-5 space-y-3"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-2 min-w-0">
                        <span
                          className={cn(
                            "px-2.5 py-0.5 rounded-full text-[10px] font-medium border shrink-0",
                            priority.className
                          )}
                        >
                          {priority.label}
                        </span>
                        <h4 className="text-sm font-semibold text-foreground tracking-tight">
                          {item.title}
                        </h4>
                      </div>
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-mono text-muted-foreground bg-muted/60 border border-border/40 shrink-0">
                        {item.section}
                      </span>
                    </div>

                    <div className="space-y-2 text-xs leading-relaxed">
                      <p className="text-muted-foreground">
                        <strong className="font-medium text-foreground/90">Issue: </strong>
                        {item.issue}
                      </p>
                      <p className="text-muted-foreground">
                        <strong className="font-medium text-foreground/90">How to improve: </strong>
                        {item.suggestion}
                      </p>
                    </div>

                    {item.exampleFix && (
                      <div className="rounded-2xl bg-muted/40 border border-border/50 px-4 py-3 space-y-1">
                        <div className="text-[10px] font-mono uppercase tracking-wider text-muted-foreground">
                          Example Enhancement
                        </div>
                        <p className="text-xs text-foreground/90 leading-relaxed">
                          {item.exampleFix}
                        </p>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>

            {/* Missing Keywords + Formatting Checks */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              {/* Missing Keywords */}
              <div className="rounded-3xl border border-border/60 bg-card/40 backdrop-blur-xl p-5 space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <Tag className="size-4 text-muted-foreground" />
                    <h4 className="text-sm font-semibold tracking-tight">
                      Missing or Weak Keywords
                    </h4>
                  </div>
                  <span className="text-[11px] text-muted-foreground">
                    {report.missingKeywords.length} suggested
                  </span>
                </div>

                {report.missingKeywords.length === 0 ? (
                  <p className="text-xs text-muted-foreground">
                    Strong keyword coverage detected for this profile.
                  </p>
                ) : (
                  <div className="flex flex-wrap gap-1.5">
                    {report.missingKeywords.map((kw) => (
                      <span
                        key={kw}
                        className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium bg-background/80 border border-border/60 text-foreground/90"
                      >
                        {kw}
                      </span>
                    ))}
                  </div>
                )}
              </div>

              {/* Formatting & Parsing Checks */}
              <div className="rounded-3xl border border-border/60 bg-card/40 backdrop-blur-xl p-5 space-y-3">
                <h4 className="text-sm font-semibold tracking-tight">
                  ATS Parsing &amp; Structure Checks
                </h4>
                <div className="space-y-2.5">
                  {report.formattingChecks.map((check, idx) => (
                    <div key={`${check.label}-${idx}`} className="flex items-start gap-2.5">
                      {check.passed ? (
                        <span className="size-5 rounded-full bg-emerald-500/12 text-emerald-600 dark:text-emerald-400 inline-flex items-center justify-center shrink-0 mt-0.5">
                          <Check className="size-3" />
                        </span>
                      ) : (
                        <span className="size-5 rounded-full bg-amber-500/12 text-amber-600 dark:text-amber-400 inline-flex items-center justify-center shrink-0 mt-0.5">
                          <AlertTriangle className="size-3" />
                        </span>
                      )}
                      <div className="min-w-0">
                        <div className="text-xs font-medium text-foreground">
                          {check.label}
                        </div>
                        <p className="text-[11px] text-muted-foreground leading-relaxed">
                          {check.note}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Next Step Studio CTA */}
            <div className="rounded-3xl border border-border/60 bg-card/50 backdrop-blur-xl p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="space-y-1">
                <h4 className="text-sm font-semibold tracking-tight">
                  Ready to apply these improvements?
                </h4>
                <p className="text-xs text-muted-foreground">
                  Import or edit your resume in Resumely Studio to tailor bullets and export an ATS-clean vector PDF.
                </p>
              </div>
              <ColoredButton
                asChild
                color="neutral"
                size="lg"
                className="rounded-full px-5 shrink-0 self-start sm:self-center"
              >
                <Link href="/resume" className="inline-flex items-center gap-1.5">
                  <span>Open Resume Studio</span>
                  <ArrowUpRight className="size-4" />
                </Link>
              </ColoredButton>
            </div>
          </div>
        )}
      </section>
    </div>
  );
}

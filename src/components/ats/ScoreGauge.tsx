"use client";

import React from "react";
import { motion, useReducedMotion } from "motion/react";
import { AtsCategoryScores } from "@/types/ats";
import { cn } from "@/lib/utils";

interface ScoreGaugeProps {
  score: number;
  verdict: string;
  categoryScores: AtsCategoryScores;
}

function getScoreTone(score: number) {
  if (score >= 80) {
    return {
      stroke: "stroke-emerald-500",
      text: "text-emerald-600 dark:text-emerald-400",
      badge: "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/20",
      bar: "bg-emerald-500",
    };
  }
  if (score >= 60) {
    return {
      stroke: "stroke-amber-500",
      text: "text-amber-600 dark:text-amber-400",
      badge: "bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/20",
      bar: "bg-amber-500",
    };
  }
  return {
    stroke: "stroke-rose-500",
    text: "text-rose-600 dark:text-rose-400",
    badge: "bg-rose-500/10 text-rose-600 dark:text-rose-400 border-rose-500/20",
    bar: "bg-rose-500",
  };
}

const CATEGORY_META: Array<{ key: keyof AtsCategoryScores; label: string }> = [
  { key: "formatting", label: "Formatting & Parsing" },
  { key: "keywords", label: "Keyword Alignment" },
  { key: "impact", label: "Impact & Metrics" },
  { key: "clarity", label: "Clarity & Structure" },
];

export default function ScoreGauge({ score, verdict, categoryScores }: ScoreGaugeProps) {
  const shouldReduceMotion = useReducedMotion();
  const clampedScore = Math.max(0, Math.min(100, Math.round(score)));
  const tone = getScoreTone(clampedScore);

  const radius = 52;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (clampedScore / 100) * circumference;

  return (
    <div className="flex flex-col md:flex-row items-center md:items-stretch gap-6 sm:gap-8">
      {/* Circular Score Ring */}
      <div className="flex flex-col items-center justify-center shrink-0">
        <div className="relative size-34 flex items-center justify-center">
          <svg className="size-full -rotate-90" viewBox="0 0 124 124" aria-hidden="true">
            <circle
              cx="62"
              cy="62"
              r={radius}
              fill="none"
              strokeWidth="8"
              className="stroke-muted/50"
            />
            <motion.circle
              cx="62"
              cy="62"
              r={radius}
              fill="none"
              strokeWidth="8"
              strokeLinecap="round"
              strokeDasharray={circumference}
              initial={
                shouldReduceMotion
                  ? { strokeDashoffset }
                  : { strokeDashoffset: circumference }
              }
              animate={{ strokeDashoffset }}
              transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
              className={tone.stroke}
            />
          </svg>

          <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
            <span className={cn("text-3xl font-semibold tracking-tight tabular-nums", tone.text)}>
              {clampedScore}
            </span>
            <span className="text-[10px] font-mono uppercase tracking-wider text-muted-foreground">
              / 100 ATS
            </span>
          </div>
        </div>

        <span
          className={cn(
            "mt-2.5 inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-medium border",
            tone.badge
          )}
        >
          {verdict}
        </span>
      </div>

      {/* Category Breakdown Grid */}
      <div className="flex-1 w-full grid grid-cols-1 sm:grid-cols-2 gap-3.5 content-center">
        {CATEGORY_META.map(({ key, label }) => {
          const val = Math.max(0, Math.min(100, Math.round(categoryScores[key] ?? 0)));
          const barTone = getScoreTone(val).bar;

          return (
            <div
              key={key}
              className="rounded-2xl border border-border/50 bg-background/60 px-4 py-3 space-y-2"
            >
              <div className="flex items-center justify-between gap-2 text-xs">
                <span className="font-medium text-foreground/90">{label}</span>
                <span className="font-mono font-semibold tabular-nums text-foreground">
                  {val}%
                </span>
              </div>
              <div className="h-1.5 w-full rounded-full bg-muted/70 overflow-hidden">
                <motion.div
                  initial={shouldReduceMotion ? { width: `${val}%` } : { width: 0 }}
                  animate={{ width: `${val}%` }}
                  transition={{ duration: 0.75, ease: [0.22, 1, 0.36, 1] }}
                  className={cn("h-full rounded-full", barTone)}
                />
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

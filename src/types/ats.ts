export interface AtsCategoryScores {
  formatting: number;
  keywords: number;
  impact: number;
  clarity: number;
}

export interface AtsStrengthItem {
  title: string;
  detail: string;
  section: string;
}

export interface AtsEnhancementItem {
  title: string;
  section: string;
  priority: "high" | "medium" | "low";
  issue: string;
  suggestion: string;
  exampleFix?: string;
}

export interface AtsFormattingCheck {
  label: string;
  passed: boolean;
  note: string;
}

export interface AtsPreviewReport {
  authenticated: false;
  fileName: string;
  resumeText: string;
  score: number;
  verdict: string;
  summary: string;
  categoryScores: AtsCategoryScores;
  strengths: AtsStrengthItem[];
}

export interface AtsFullReport {
  authenticated: true;
  fileName: string;
  resumeText: string;
  score: number;
  verdict: string;
  summary: string;
  categoryScores: AtsCategoryScores;
  strengths: AtsStrengthItem[];
  enhancements: AtsEnhancementItem[];
  missingKeywords: string[];
  formattingChecks: AtsFormattingCheck[];
}

export type AtsReport = AtsPreviewReport | AtsFullReport;

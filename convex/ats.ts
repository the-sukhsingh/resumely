import { v } from "convex/values";
import { action } from "./_generated/server";
import { generateObject } from "ai";
import { defaultModel } from "./ai";
import { z } from "zod";

const categoryScoresSchema = z.object({
  formatting: z.number().min(0).max(100).describe("ATS readability, section hierarchy, and layout parsability score"),
  keywords: z.number().min(0).max(100).describe("Relevance and density of role-appropriate technical and domain keywords"),
  impact: z.number().min(0).max(100).describe("Quantified achievements, measurable outcomes, and strong action verbs"),
  clarity: z.number().min(0).max(100).describe("Conciseness, bullet structure, and scanability for recruiters"),
});

const strengthItemSchema = z.object({
  title: z.string().describe("Short headline of what works well (4-8 words)"),
  detail: z.string().describe("Specific explanation referencing actual content or structure from the resume"),
  section: z.string().describe("Resume section this relates to (e.g. Experience, Skills, Summary, Education, Formatting)"),
});

const previewAtsSchema = z.object({
  isValidResume: z
    .boolean()
    .describe(
      "True ONLY if this text represents a genuine candidate resume, CV, or career profile. False for non-resumes like invoices, articles, code, recipes, or random text."
    ),
  rejectionReason: z
    .string()
    .optional()
    .describe("If isValidResume is false, provide a polite, specific explanation of why it cannot be scored as a resume."),
  score: z.number().min(0).max(100).describe("Overall ATS compatibility score from 0 to 100"),
  verdict: z
    .string()
    .describe("Short 2-4 word readiness label such as 'Strong ATS Fit', 'Competitive Resume', or 'Needs Calibration'"),
  summary: z
    .string()
    .describe("2-3 sentence objective assessment highlighting the resume's current ATS standing and strongest assets"),
  categoryScores: categoryScoresSchema,
  strengths: z
    .array(strengthItemSchema)
    .min(3)
    .max(6)
    .describe("Concrete strengths found in the resume — what is already working well"),
});

const enhancementItemSchema = z.object({
  title: z.string().describe("Clear, actionable title of what to change or enhance"),
  section: z.string().describe("Target resume section (e.g. Experience, Summary, Skills, Projects, Formatting)"),
  priority: z.enum(["high", "medium", "low"]).describe("Impact priority of this change for ATS pass-through"),
  issue: z.string().describe("What is currently weak, missing, or hurting ATS parsing/ranking"),
  suggestion: z.string().describe("Specific step-by-step guidance on how to fix or enhance this area"),
  exampleFix: z
    .string()
    .optional()
    .describe("Optional concrete rewrite or example bullet/phrase the candidate can adopt"),
});

const formattingCheckSchema = z.object({
  label: z.string().describe("ATS parsing check name (e.g. 'Standard Section Headings', 'Contact Info Discoverability')"),
  passed: z.boolean().describe("Whether the resume passes this ATS check"),
  note: z.string().describe("Brief explanation of what was detected"),
});

const fullAtsSchema = previewAtsSchema.extend({
  enhancements: z
    .array(enhancementItemSchema)
    .min(3)
    .max(7)
    .describe("Actionable changes, missing elements, and enhancements needed to raise the ATS score"),
  missingKeywords: z
    .array(z.string())
    .max(15)
    .describe("Important ATS keywords, tools, or competencies missing or underrepresented relative to the role/industry"),
  formattingChecks: z
    .array(formattingCheckSchema)
    .min(4)
    .max(6)
    .describe("Structural and ATS parser compatibility checks"),
});

function buildPrompt(resumeText: string, jobDescription: string | undefined, includeEnhancements: boolean): string {
  const trimmedResume = resumeText.trim().slice(0, 24000);
  const trimmedJd = jobDescription?.trim().slice(0, 10000);

  const jdContext = trimmedJd
    ? `\n\nTarget Job Description (score keyword alignment and relevance against this role):\n${trimmedJd}`
    : `\n\nNo target job description was provided — evaluate against general 2026 ATS parsing standards and the candidate's apparent target discipline/seniority.`;

  const scopeInstruction = includeEnhancements
    ? `Provide a complete ATS audit including:
1. Overall ATS score (0-100), verdict, concise summary, and 4 category scores (formatting, keywords, impact, clarity).
2. Strengths: 3-6 specific things already working well in this resume, referencing real details from the text.
3. Enhancements: 3-7 concrete, prioritized improvements telling the candidate exactly what to change, rewrite, quantify, or restructure, with example fixes where helpful.
4. Missing Keywords: key domain/role skills or terms that are missing or underrepresented.
5. Formatting Checks: 4-6 structural ATS checks (contact details, standard section headers, measurable metrics, bullet density, date consistency, etc.).`
    : `Provide ONLY the initial ATS overview:
1. Overall ATS score (0-100), verdict, concise summary, and 4 category scores (formatting, keywords, impact, clarity).
2. Strengths: 3-6 specific things already working well in this resume, referencing real details from the text.
Do NOT include improvement suggestions or rewrite advice in the summary or strengths — keep them strictly focused on overall standing and what is already good.`;

  return `You are an expert Applicant Tracking System (ATS) analyzer and technical recruiter for Resumely.
First, verify whether the input text is a genuine resume, CV, or professional profile. If it is NOT a resume, set isValidResume to false and explain politely in rejectionReason.
If it IS a genuine resume, set isValidResume to true and grade it rigorously and realistically (typical unoptimized resumes score 55-75; truly tailored, metric-rich resumes score 80-95).

${scopeInstruction}${jdContext}

Resume Text:
${trimmedResume}`;
}

export const analyzeResumePreview = action({
  args: {
    resumeText: v.string(),
    jobDescription: v.optional(v.string()),
  },
  handler: async (_ctx, args) => {
    const trimmed = args.resumeText.trim();
    if (trimmed.length < 50) {
      throw new Error(
        "The uploaded resume does not contain enough readable text to analyze. Please upload a PDF with selectable text."
      );
    }

    const { object } = await generateObject({
      model: defaultModel,
      temperature: 0.2,
      schema: previewAtsSchema,
      prompt: buildPrompt(trimmed, args.jobDescription, false),
    });

    if (!object.isValidResume) {
      throw new Error(
        object.rejectionReason ||
          "The uploaded file does not appear to be a valid resume or CV. Please upload a resume detailing your experience, education, and skills."
      );
    }

    return {
      score: object.score,
      verdict: object.verdict,
      summary: object.summary,
      categoryScores: object.categoryScores,
      strengths: object.strengths,
    };
  },
});

export const analyzeResumeFull = action({
  args: {
    resumeText: v.string(),
    jobDescription: v.optional(v.string()),
  },
  handler: async (_ctx, args) => {
    const trimmed = args.resumeText.trim();
    if (trimmed.length < 50) {
      throw new Error(
        "The uploaded resume does not contain enough readable text to analyze. Please upload a PDF with selectable text."
      );
    }

    const { object } = await generateObject({
      model: defaultModel,
      temperature: 0.2,
      schema: fullAtsSchema,
      prompt: buildPrompt(trimmed, args.jobDescription, true),
    });

    if (!object.isValidResume) {
      throw new Error(
        object.rejectionReason ||
          "The uploaded file does not appear to be a valid resume or CV. Please upload a resume detailing your experience, education, and skills."
      );
    }

    return {
      score: object.score,
      verdict: object.verdict,
      summary: object.summary,
      categoryScores: object.categoryScores,
      strengths: object.strengths,
      enhancements: object.enhancements,
      missingKeywords: object.missingKeywords,
      formattingChecks: object.formattingChecks,
    };
  },
});

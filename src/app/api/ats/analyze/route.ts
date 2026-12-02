import { NextRequest, NextResponse } from "next/server";
import pdf from "pdf-parse-new";
import { ConvexHttpClient } from "convex/browser";
import { auth } from "@/auth";
import { api } from "../../../../../convex/_generated/api";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const MAX_FILE_SIZE_BYTES = 10 * 1024 * 1024; // 10MB
const convex = new ConvexHttpClient(process.env.NEXT_PUBLIC_CONVEX_URL!);

async function extractTextFromPdfFile(file: File): Promise<string> {
  if (file.size > MAX_FILE_SIZE_BYTES) {
    throw new Error("PDF file exceeds the 10MB limit. Please upload a smaller resume file.");
  }

  const fileName = file.name.toLowerCase();
  if (!fileName.endsWith(".pdf") && file.type !== "application/pdf") {
    throw new Error("Invalid file format. Only PDF files (.pdf) are supported.");
  }

  const arrayBuffer = await file.arrayBuffer();
  const buffer = Buffer.from(arrayBuffer);

  if (buffer.length < 5 || buffer.toString("utf8", 0, 5) !== "%PDF-") {
    throw new Error("The uploaded file is not a valid PDF document.");
  }

  const data = await pdf(buffer);
  const extractedText = (data.text || "").trim();

  if (extractedText.length < 50) {
    throw new Error(
      "The uploaded PDF does not contain sufficient readable text. Scanned or image-only PDFs cannot be parsed. Please upload a PDF with selectable text."
    );
  }

  return extractedText;
}

export async function POST(req: NextRequest) {
  try {
    const contentType = req.headers.get("content-type") || "";
    let resumeText = "";
    let jobDescription: string | undefined;
    let fileName = "Resume.pdf";

    if (contentType.includes("multipart/form-data")) {
      const formData = await req.formData();
      const file = formData.get("file") as File | null;
      const jdRaw = formData.get("jobDescription");
      const textRaw = formData.get("resumeText");
      const fileNameRaw = formData.get("fileName");

      if (typeof jdRaw === "string" && jdRaw.trim().length > 0) {
        jobDescription = jdRaw.trim();
      }
      if (typeof fileNameRaw === "string" && fileNameRaw.trim().length > 0) {
        fileName = fileNameRaw.trim();
      }

      if (file && file.size > 0) {
        fileName = file.name || fileName;
        resumeText = await extractTextFromPdfFile(file);
      } else if (typeof textRaw === "string") {
        resumeText = textRaw.trim();
      } else {
        return NextResponse.json(
          { error: "Please upload a PDF resume file to analyze." },
          { status: 400 }
        );
      }
    } else {
      const body = await req.json();
      resumeText = typeof body.resumeText === "string" ? body.resumeText.trim() : "";
      jobDescription =
        typeof body.jobDescription === "string" && body.jobDescription.trim().length > 0
          ? body.jobDescription.trim()
          : undefined;
      if (typeof body.fileName === "string" && body.fileName.trim().length > 0) {
        fileName = body.fileName.trim();
      }
    }

    if (resumeText.length < 50) {
      return NextResponse.json(
        { error: "Resume text is too short. Please upload a complete resume PDF." },
        { status: 422 }
      );
    }

    const session = await auth();
    const isAuthenticated = Boolean(session?.user?.email);

    if (!isAuthenticated) {
      // Unauthenticated users ONLY receive score, summary, category scores, and strengths.
      // Enhancements / what-to-change are never fetched from the AI backend until signed in.
      const preview = await convex.action(api.ats.analyzeResumePreview, {
        resumeText,
        jobDescription,
      });

      return NextResponse.json({
        authenticated: false,
        fileName,
        resumeText,
        ...preview,
      });
    }

    const fullReport = await convex.action(api.ats.analyzeResumeFull, {
      resumeText,
      jobDescription,
    });

    return NextResponse.json({
      authenticated: true,
      fileName,
      resumeText,
      ...fullReport,
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Failed to analyze resume for ATS.";
    const status =
      message.includes("not appear to be a valid resume") ||
      message.includes("readable text") ||
      message.includes("Invalid file format") ||
      message.includes("valid PDF") ||
      message.includes("10MB limit")
        ? 422
        : 500;
    return NextResponse.json({ error: message }, { status });
  }
}

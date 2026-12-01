import React from "react";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { Font, renderToBuffer } from "@react-pdf/renderer";
import { registerResumeFonts } from "../../constants/pdf-fonts";
import type { ResumeData, ResumeTemplate } from "../../types/resume";

export interface RenderedPdfResult {
  buffer: Buffer;
  pageCount: number;
  template: string;
}

function findPublicDir(): string | null {
  const candidates = [
    path.resolve(process.cwd(), "public"),
    path.resolve(process.cwd(), "..", "public"),
  ];
  try {
    const thisDir = path.dirname(fileURLToPath(import.meta.url));
    candidates.push(
      path.resolve(thisDir, "..", "..", "public"),
      path.resolve(thisDir, "..", "..", "..", "public")
    );
  } catch {
    // ignore if import.meta.url is unavailable
  }

  for (const dir of candidates) {
    if (fs.existsSync(path.join(dir, "fonts"))) {
      return dir;
    }
  }
  return null;
}

function ensureServerFontsRegistered(): void {
  const publicDir = findPublicDir();
  registerResumeFonts(Font, (src) => {
    if (!src.startsWith("/")) return src;
    if (publicDir) {
      return path.resolve(publicDir, src.slice(1));
    }
    return `https://www.resumely.tech${src}`;
  });
}

/**
 * Count PDF pages by inspecting `/Type /Page` objects (excluding `/Type /Pages`).
 */
export function countPdfPages(pdfBuffer: Buffer): number {
  const text = pdfBuffer.toString("latin1");
  const matches = text.match(/\/Type\s*\/Page(?!s)\b/g);
  if (matches && matches.length > 0) {
    return matches.length;
  }
  const pagesMatch = text.match(/\/Type\s*\/Pages\b[\s\S]*?\/Count\s+(\d+)/);
  return pagesMatch ? parseInt(pagesMatch[1], 10) : 1;
}

export async function renderResumePdfBuffer(
  resumeData: ResumeData,
  theme?: ResumeTemplate | string
): Promise<RenderedPdfResult> {
  ensureServerFontsRegistered();
  const { variantRegistry } = await import(
    "../../components/resume/preview/variants/registry"
  );

  const chosenTheme = theme || resumeData.settings?.layout || "classic";
  const isKnown = chosenTheme in variantRegistry;
  const key = isKnown ? chosenTheme : "classic";
  const Template = isKnown
    ? variantRegistry[chosenTheme as keyof typeof variantRegistry].component
    : variantRegistry.classic.component;

  const element = React.createElement(Template, { data: resumeData });
  const buffer = await renderToBuffer(element as Parameters<typeof renderToBuffer>[0]);
  const pageCount = countPdfPages(buffer);

  return {
    buffer,
    pageCount,
    template: key,
  };
}

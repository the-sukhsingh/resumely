import { ConvexHttpClient } from 'convex/browser';
import { api } from '../../convex/_generated/api';
import { renderResumePdfBuffer } from '@/lib/pdf/render-pdf-buffer';

export async function getPublicResumePdf(id: string): Promise<Response> {
  const headers = { 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff' };
  try {
    const client = new ConvexHttpClient(process.env.NEXT_PUBLIC_CONVEX_URL!);
    const resume = await client.query(api.resumeVersions.getPublicResumeVersion, { resumeId: id });
    if (!resume) return new Response('Resume not found.', { status: 404, headers });

    const { buffer } = await renderResumePdfBuffer(resume);
    const name = resume.personalInfo?.name || resume.name || 'Resume';
    const filename = encodeURIComponent(`${name}.pdf`).replace(/['()*]/g, character => `%${character.charCodeAt(0).toString(16).toUpperCase()}`);
    return new Response(new Uint8Array(buffer), {
      headers: {
        ...headers,
        'Content-Type': 'application/pdf',
        'Content-Disposition': `inline; filename="resume.pdf"; filename*=UTF-8''${filename}`,
        'Content-Length': String(buffer.byteLength),
      },
    });
  } catch (error) {
    console.error('Unable to render public resume PDF:', error);
    return new Response('The resume could not be loaded. Please try again.', { status: 500, headers });
  }
}

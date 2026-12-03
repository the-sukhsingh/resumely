import PublicResumeViewer from '@/components/resume/PublicResumeViewer';
import type { getPublicResume } from '@/server/public-resume';
export default function PublicResumePage({ id, resume }: { id: string; resume: Awaited<ReturnType<typeof getPublicResume>> }) {
  return <PublicResumeViewer resumeId={id} initialResume={resume} />;
}

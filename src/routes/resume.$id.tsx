import { createFileRoute } from '@tanstack/react-router';
import Page from '@/app/resume/[id]/page';

export const Route = createFileRoute('/resume/$id')({
  component: Page,
});

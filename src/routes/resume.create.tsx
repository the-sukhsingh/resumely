import { createFileRoute } from '@tanstack/react-router';
import Page from '@/app/resume/create/page';

export const Route = createFileRoute('/resume/create')({
  component: Page,
});

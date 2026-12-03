import { createFileRoute } from '@tanstack/react-router';
import Page from '@/app/resume/page';

export const Route = createFileRoute('/resume/')({
  component: Page,
});

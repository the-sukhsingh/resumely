import { createFileRoute } from '@tanstack/react-router';
import Page from '@/app/tracker/page';

export const Route = createFileRoute('/tracker')({
  component: Page,
});

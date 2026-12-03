import { createFileRoute } from '@tanstack/react-router';
import Page from '@/app/auth/page';

export const Route = createFileRoute('/auth')({
  component: Page,
});

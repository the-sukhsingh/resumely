import { createFileRoute } from '@tanstack/react-router';
import Page from '@/app/train/page';

export const Route = createFileRoute('/train')({
  component: Page,
});

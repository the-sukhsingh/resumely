import { createFileRoute } from '@tanstack/react-router';
import Page from '@/app/terms/page';
import { termsMetadata as metadata } from '@/lib/page-metadata';
import { metadataHead } from '@/lib/metadata';

export const Route = createFileRoute('/terms')({
  head: () => metadataHead(metadata),
  component: Page,
});

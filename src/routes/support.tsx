import { createFileRoute } from '@tanstack/react-router';
import Page from '@/app/support/page';
import { supportMetadata as metadata } from '@/lib/page-metadata';
import { metadataHead } from '@/lib/metadata';

export const Route = createFileRoute('/support')({
  head: () => metadataHead(metadata),
  component: Page,
});

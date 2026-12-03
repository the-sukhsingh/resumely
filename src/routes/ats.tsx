import { createFileRoute } from '@tanstack/react-router';
import Page from '@/app/ats/page';
import { atsMetadata as metadata } from '@/lib/page-metadata';
import { metadataHead } from '@/lib/metadata';

export const Route = createFileRoute('/ats')({
  head: () => metadataHead(metadata),
  component: Page,
});

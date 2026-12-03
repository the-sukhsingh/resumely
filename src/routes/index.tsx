import { createFileRoute } from '@tanstack/react-router';
import Page from '@/app/page';
import { indexMetadata as metadata } from '@/lib/page-metadata';
import { metadataHead } from '@/lib/metadata';

export const Route = createFileRoute('/')({
  head: () => metadataHead(metadata),
  component: Page,
});

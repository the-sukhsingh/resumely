import { createFileRoute } from '@tanstack/react-router';
import Page from '@/app/privacy/page';
import { privacyMetadata as metadata } from '@/lib/page-metadata';
import { metadataHead } from '@/lib/metadata';

export const Route = createFileRoute('/privacy')({
  head: () => metadataHead(metadata),
  component: Page,
});

import { createFileRoute } from '@tanstack/react-router';
import Page from '@/app/security/page';
import { securityMetadata as metadata } from '@/lib/page-metadata';
import { metadataHead } from '@/lib/metadata';

export const Route = createFileRoute('/security')({
  head: () => metadataHead(metadata),
  component: Page,
});

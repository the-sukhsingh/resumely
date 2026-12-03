import { createFileRoute } from '@tanstack/react-router';
import Page from '@/app/mcp/page';
import { mcpMetadata as metadata } from '@/lib/page-metadata';
import { metadataHead } from '@/lib/metadata';

export const Route = createFileRoute('/mcp')({
  head: () => metadataHead(metadata),
  component: Page,
});

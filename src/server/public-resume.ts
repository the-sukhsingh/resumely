import { createServerFn } from '@tanstack/react-start';

export const getPublicResume = createServerFn({ method: 'GET' })
  .validator((id: string) => { if (typeof id !== 'string' || id.length > 128) throw new Error('Invalid resume'); return id; })
  .handler(async ({ data }) => {
    const { ConvexHttpClient } = await import('convex/browser');
    const { api } = await import('../../convex/_generated/api');
    return new ConvexHttpClient(process.env.NEXT_PUBLIC_CONVEX_URL!).query(api.resumeVersions.getPublicResumeVersion, { resumeId: data });
  });

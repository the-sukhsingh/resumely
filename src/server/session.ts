import { createServerFn } from '@tanstack/react-start';

/** One server request supplies the session and profile before hydration. */
export const getInitialAuth = createServerFn({ method: 'GET' }).handler(async () => {
  const { setResponseHeader } = await import('@tanstack/react-start/server');
  setResponseHeader('Cache-Control', 'private, no-store');
  const { auth } = await import('@/auth');
  const session = await auth();
  if (!session?.user?.email) return { session: null, user: null };
  const { ConvexHttpClient } = await import('convex/browser');
  const { api } = await import('../../convex/_generated/api');
  const client = new ConvexHttpClient(process.env.NEXT_PUBLIC_CONVEX_URL!);
  const user = await client.query(api.users.getUserByEmail, { email: session.user.email });
  if (user) session.user.id = user._id;
  return { session, user: user ? { ...user, picture: user.picture ?? undefined, name: user.name || user.email.split('@')[0] } : null };
});

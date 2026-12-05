import { createServerFn } from '@tanstack/react-start';

export const requestReviewerCode = createServerFn({ method: 'POST' }).handler(async () => {
  const { getRequest } = await import('@tanstack/react-start/server');
  const request = getRequest();
  if (request.headers.get('origin') !== new URL(request.url).origin) throw new Error('Open the sign-in page on Resumely to request a code.');
  const { sendReviewerCode } = await import('@/lib/reviewer-login');
  try { return { ...await sendReviewerCode(), error: null }; }
  catch (error) {
    // Only deliberately user-facing errors cross the server boundary.
    const { OAuthError } = await import('@/lib/oauth/protocol');
    return { challenge: null, error: error instanceof OAuthError ? error.message : 'Unable to send a code. Please wait a minute and try again, or contact support.' };
  }
});

import { createHash, createHmac, randomBytes, randomInt } from 'node:crypto';
import { oauthStore } from './oauth/store';
import { REVIEWER_EMAIL } from './reviewer';

export function reviewerCodeHash(challenge: string, code: string) {
  const secret = process.env.AUTH_SECRET || process.env.NEXTAUTH_SECRET;
  if (!secret || secret.length < 32) throw new Error('Authentication is not configured');
  return createHmac('sha256', secret).update(`resumely-review:${challenge}:${code}`).digest('hex');
}

export async function sendReviewerCode() {
  const apiKey = process.env.RESEND_API_KEY;
  const from = process.env.EMAIL_FROM;
  if (!apiKey || !from) throw new Error('Email sign-in is not configured. Contact support.');
  const challenge = randomBytes(32).toString('hex');
  const code = randomInt(0, 100_000_000).toString().padStart(8, '0');
  await oauthStore('reviewerIssue', { email: REVIEWER_EMAIL, challengeHash: createHash('sha256').update(challenge).digest('hex'), codeHash: reviewerCodeHash(challenge, code) });
  const response = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: { Authorization: `Bearer ${apiKey}`, 'Content-Type': 'application/json', 'Idempotency-Key': `review-login-${challenge}` },
    body: JSON.stringify({ from, to: [REVIEWER_EMAIL], subject: 'Your Resumely sign-in code',
      text: `Your Resumely sign-in code is ${code}.\n\nThis code expires in 10 minutes and works once. Enter it on the Resumely page where you requested it.\n\nIf you did not request this code, you can ignore this email.` }),
    signal: AbortSignal.timeout(15_000),
  });
  // Never log the response body, code, or email provider credentials.
  if (!response.ok) throw new Error('Unable to send the email. Please try again in a minute or contact support.');
  return { challenge };
}

export async function consumeReviewerCode(credentials: Partial<Record<string, unknown>>) {
  if (credentials.email !== REVIEWER_EMAIL || typeof credentials.challenge !== 'string' || !/^[a-f0-9]{64}$/.test(credentials.challenge) || typeof credentials.code !== 'string' || !/^\d{8}$/.test(credentials.code)) return null;
  try {
    const result = await oauthStore('reviewerConsume', { email: REVIEWER_EMAIL,
      challengeHash: createHash('sha256').update(credentials.challenge).digest('hex'), codeHash: reviewerCodeHash(credentials.challenge, credentials.code) });
    if (!('reviewerId' in result)) return null;
    return { id: result.reviewerId, email: result.reviewerEmail, name: result.reviewerName };
  } catch { return null; }
}

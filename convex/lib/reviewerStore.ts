import { z } from 'zod';
import type { MutationCtx } from '../_generated/server';

const email = 'mcp-review@theaicompany.org';
const digest = z.string().regex(/^[a-f0-9]{64}$/);

// Invoked only through the existing server-signed bridge. No public OTP CRUD.
export async function executeReviewerOperation(ctx: MutationCtx, operation: string, input: unknown) {
  const a = z.object({ email: z.literal(email), challengeHash: digest, codeHash: digest }).strict().parse(input);
  const now = Date.now();
  const row = await ctx.db.query('reviewerLogin').withIndex('by_email', q => q.eq('email', email)).unique();
  if (operation === 'reviewerIssue') {
    if (row && (now - row.sentAt < 60_000 || (now - row.windowStart < 3600_000 && row.sendCount >= 5))) {
      return { error: 'temporarily_unavailable', description: 'Please wait before requesting another code. Up to five codes can be sent per hour.' };
    }
    const values = { email, challengeHash: a.challengeHash, codeHash: a.codeHash, sentAt: now, expiresAt: now + 600_000, attempts: 0, consumed: false,
      windowStart: row && now - row.windowStart < 3600_000 ? row.windowStart : now,
      sendCount: row && now - row.windowStart < 3600_000 ? row.sendCount + 1 : 1 };
    if (row) await ctx.db.patch(row._id, values);
    else await ctx.db.insert('reviewerLogin', values);
    return { issued: true };
  }
  if (operation !== 'reviewerConsume') throw new Error('Unknown reviewer operation');
  if (!row || row.challengeHash !== a.challengeHash || row.consumed || row.expiresAt <= now || row.attempts >= 5) {
    return { error: 'access_denied', description: 'The code is invalid or expired. Request a new code.' };
  }
  // Return errors rather than throw so the failed-attempt increment commits.
  await ctx.db.patch(row._id, { attempts: row.attempts + 1 });
  if (row.codeHash !== a.codeHash) return { error: 'access_denied', description: 'The code is invalid or expired. Request a new code.' };
  await ctx.db.patch(row._id, { consumed: true });
  const user = await ctx.db.query('users').withIndex('by_email', q => q.eq('email', email)).unique();
  if (!user) return { error: 'access_denied', description: 'The review account is not ready. Contact support.' };
  return { reviewerId: user._id, reviewerEmail: email, reviewerName: user.name ?? 'Resumely Review' };
}

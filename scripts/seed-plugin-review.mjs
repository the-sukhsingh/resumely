import fs from 'node:fs/promises';
import { ConvexHttpClient } from 'convex/browser';

// Run only after the owner supplies a dedicated account and signs into it once.
// No passwords, tokens, or credentials are accepted or emitted by this script.
const email = process.env.RESUMELY_REVIEW_EMAIL;
if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email === 'sukhaji65@gmail.com') {
  throw new Error('Set RESUMELY_REVIEW_EMAIL to a dedicated review account, not the owner account.');
}
const env = await fs.readFile('.env.local', 'utf8');
const url = process.env.NEXT_PUBLIC_CONVEX_URL || env.match(/^NEXT_PUBLIC_CONVEX_URL=(.+)$/m)?.[1]?.trim();
if (!url) throw new Error('Set NEXT_PUBLIC_CONVEX_URL for the intended deployment.');
const client = new ConvexHttpClient(url);
const user = await client.query('users:getUserByEmail', { email });
if (!user) throw new Error('Sign in to Resumely with the dedicated review account once before seeding.');
const existing = await client.query('masterResumes:getMasterResumeByUser', { userId: user._id });
const jobs = await client.query('jobTracker:getJobApplications', { userId: user._id });
if (existing || jobs.length) throw new Error('The account must be empty. This script refuses to overwrite existing data.');
if ((user.credits ?? 0) < 10) throw new Error('The review account needs at least 10 credits for the tailoring case.');
const fixtures = JSON.parse(await fs.readFile('docs/plugin-review-fixtures.json', 'utf8'));
await client.mutation('masterResumes:createMasterResume', { userId: user._id, ...fixtures.resume });
for (const { deadlineDaysFromSetup, ...job } of fixtures.jobs) {
  const jobDescriptionId = await client.mutation('jobDescriptions:createJobDescription', {
    userId: user._id,
    description: job.description,
    requirements: job.tags.map(tag => `Experience with ${tag}`),
    responsibilities: [job.description],
    extractedSkills: job.tags,
    extractedKeywords: job.tags,
  });
  await client.mutation('jobTracker:createJobApplication', { userId: user._id, ...job, jobDescriptionId, deadline: Date.now() + deadlineDaysFromSetup * 86400000 });
}
console.log('Seeded one synthetic master resume and three fictional job applications. No existing records were changed.');

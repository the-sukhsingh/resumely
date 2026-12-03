import { cronJobs } from "convex/server";
import { internal } from "./_generated/api";

const crons = cronJobs();
crons.interval("Remove expired OAuth credentials", { hours: 1 }, internal.oauth.pruneExpired, {});
export default crons;

export const DEFAULT_CONVEX_SITE_URL = "https://healthy-herring-617.convex.site";

export const CHARACTER_LIMIT = 25_000;

export enum ResponseFormat {
  MARKDOWN = "markdown",
  JSON = "json",
}

export const JOB_STAGES = [
  "saved",
  "applied",
  "interviewing",
  "offered",
  "rejected",
  "archived",
] as const;

export type JobStage = (typeof JOB_STAGES)[number];

/* eslint-disable */
/**
 * Generated `api` utility.
 *
 * THIS CODE IS AUTOMATICALLY GENERATED.
 *
 * To regenerate, run `npx convex dev`.
 * @module
 */

import type * as ai from "../ai.js";
import type * as ats from "../ats.js";
import type * as chatHistory from "../chatHistory.js";
import type * as crons from "../crons.js";
import type * as feedback from "../feedback.js";
import type * as http from "../http.js";
import type * as jobDescriptions from "../jobDescriptions.js";
import type * as jobTracker from "../jobTracker.js";
import type * as lib_oauthAssertion from "../lib/oauthAssertion.js";
import type * as lib_oauthStore from "../lib/oauthStore.js";
import type * as lib_reviewerStore from "../lib/reviewerStore.js";
import type * as masterResumes from "../masterResumes.js";
import type * as mcpTokens from "../mcpTokens.js";
import type * as oauth from "../oauth.js";
import type * as resumeVersions from "../resumeVersions.js";
import type * as users from "../users.js";

import type {
  ApiFromModules,
  FilterApi,
  FunctionReference,
} from "convex/server";

declare const fullApi: ApiFromModules<{
  ai: typeof ai;
  ats: typeof ats;
  chatHistory: typeof chatHistory;
  crons: typeof crons;
  feedback: typeof feedback;
  http: typeof http;
  jobDescriptions: typeof jobDescriptions;
  jobTracker: typeof jobTracker;
  "lib/oauthAssertion": typeof lib_oauthAssertion;
  "lib/oauthStore": typeof lib_oauthStore;
  "lib/reviewerStore": typeof lib_reviewerStore;
  masterResumes: typeof masterResumes;
  mcpTokens: typeof mcpTokens;
  oauth: typeof oauth;
  resumeVersions: typeof resumeVersions;
  users: typeof users;
}>;

/**
 * A utility for referencing Convex functions in your app's public API.
 *
 * Usage:
 * ```js
 * const myFunctionReference = api.myModule.myFunction;
 * ```
 */
export declare const api: FilterApi<
  typeof fullApi,
  FunctionReference<any, "public">
>;

/**
 * A utility for referencing Convex functions in your app's internal API.
 *
 * Usage:
 * ```js
 * const myFunctionReference = internal.myModule.myFunction;
 * ```
 */
export declare const internal: FilterApi<
  typeof fullApi,
  FunctionReference<any, "internal">
>;

export declare const components: {};

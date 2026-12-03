import type { MetadataRoute } from "next";

const SITE_URL = process.env.NEXT_PUBLIC_APP_URL || "https://resumely.tech";

const PRIVATE_DISALLOW = [
  "/api/",
  "/admin",
  "/auth",
  "/resume",
  "/tracker",
  "/train",
  "/r/",
];

const PUBLIC_ALLOW = [
  "/",
  "/ats",
  "/mcp",
  "/privacy",
  "/terms",
  "/security",
  "/support",
  "/llms.txt",
];

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        disallow: PRIVATE_DISALLOW,
      },
      {
        userAgent: [
          "OAI-SearchBot",
          "ChatGPT-User",
          "Claude-User",
          "PerplexityBot",
        ],
        allow: PUBLIC_ALLOW,
        disallow: PRIVATE_DISALLOW,
      },
    ],
    sitemap: `${SITE_URL}/sitemap.xml`,
  };
}

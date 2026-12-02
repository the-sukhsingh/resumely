import type { Metadata } from "next";
import React from "react";

export const metadata: Metadata = {
  title: "MCP Access",
  description:
    "Connect Resumely to Claude Code, Cursor, or any Model Context Protocol (MCP) client to manage resumes and tracked job applications.",
  alternates: {
    canonical: "/mcp",
  },
};

export default function McpLayout({ children }: { children: React.ReactNode }) {
  return children;
}

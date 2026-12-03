import type { Metadata } from "next";
import Link from "next/link";
import Footer from "@/components/homepage/Footer";

export const metadata: Metadata = {
  title: "Support",
  description: "Get help with Resumely resumes, job tracking, credits, and the ChatGPT and Codex plugin.",
  alternates: { canonical: "/support" },
};

export default function SupportPage() {
  return <div className="flex min-h-screen flex-col">
    <main id="main-content" className="mx-auto w-full max-w-3xl px-6 pb-24 pt-28 sm:pt-36">
      <Link href="/" className="text-xs text-muted-foreground underline underline-offset-4">Back to Resumely</Link>
      <h1 className="mt-8 font-serif text-4xl font-normal tracking-tight sm:text-5xl">How can we help?</h1>
      <p className="mt-5 max-w-xl text-base leading-7 text-muted-foreground">Contact Resumely for help with your resumes, job tracker, credits, or the Resumely plugin for ChatGPT and Codex.</p>
      <a href="mailto:sukhaji65@gmail.com" className="mt-8 inline-flex min-h-11 items-center rounded-full bg-primary px-6 text-sm font-medium text-primary-foreground focus-visible:outline-2 focus-visible:outline-offset-2">Email sukhaji65@gmail.com</a>
      <div className="mt-12 space-y-9 border-t border-border pt-9 text-sm leading-6">
        <section><h2 className="text-lg font-medium">Tell us what happened</h2><p className="mt-2 text-muted-foreground">Include the email address you use for Resumely, the feature involved, the time of the issue, and any error message. For credit or purchase questions, include your order reference if available.</p><p className="mt-2 text-muted-foreground">Never send passwords, API keys, OAuth tokens, full payment-card details, or resume information that isn’t needed to explain the issue.</p></section>
        <section><h2 className="text-lg font-medium">Connecting the plugin</h2><p className="mt-2 text-muted-foreground">Start the connection in ChatGPT or Codex, sign in to Resumely with Google, then review and approve access. If tools remain unavailable, refresh or reconnect the connection in your AI client and try a new chat.</p><p className="mt-2 text-muted-foreground">You can revoke access at any time in <Link href="/oauth/connections" className="text-foreground underline underline-offset-4">connected apps</Link>. For clients using personal API keys, manage keys in <Link href="/mcp" className="text-foreground underline underline-offset-4">MCP settings</Link>.</p></section>
        <section><h2 className="text-lg font-medium">Privacy, deletion, and security</h2><p className="mt-2 text-muted-foreground">Use the support email above to request account deletion or help with your data. Read our <Link href="/privacy" className="text-foreground underline underline-offset-4">privacy policy</Link>, <Link href="/terms" className="text-foreground underline underline-offset-4">terms of service</Link>, and <Link href="/security" className="text-foreground underline underline-offset-4">security information</Link>.</p></section>
      </div>
    </main>
    <Footer />
  </div>;
}

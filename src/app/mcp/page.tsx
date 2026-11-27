'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useQuery, useMutation } from 'convex/react';
import { api } from '../../../convex/_generated/api';
import { Id } from '../../../convex/_generated/dataModel';
import { useAuth } from '@/context/AuthContext';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  ArrowLeft,
  Check,
  Copy,
  KeyRound,
  Loader2,
  Plus,
  ShieldCheck,
  Sparkles,
  Terminal,
  Trash2,
} from 'lucide-react';
import { toast } from 'sonner';

const WORKFLOW_PROMPTS = [
  {
    name: 'resumely_apply_from_url',
    description: 'Extract a job from a URL, inspect your master resume, and generate a tailored resume.',
  },
  {
    name: 'resumely_pipeline_review',
    description: 'Audit your stats, upcoming deadlines, and active jobs for a prioritized action plan.',
  },
  {
    name: 'resumely_prepare_interview',
    description: 'Pull the job description and your resume to build a targeted interview prep brief.',
  },
];

export default function McpPage() {
  const { user, isLoading } = useAuth();
  const [keyName, setKeyName] = useState('');
  const [creating, setCreating] = useState(false);
  const [newToken, setNewToken] = useState<string | null>(null);
  const [copiedType, setCopiedType] = useState<'key' | 'prompt' | 'config' | 'cli' | 'url' | null>(null);
  const [revokingId, setRevokingId] = useState<string | null>(null);

  const tokens = useQuery(
    api.mcpTokens.listTokens,
    user ? { userId: user._id } : 'skip'
  );
  const createToken = useMutation(api.mcpTokens.createToken);
  const revokeToken = useMutation(api.mcpTokens.revokeToken);

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[calc(100vh-4rem)] text-muted-foreground text-sm gap-2">
        <Loader2 className="size-4 animate-spin" />
        <span>Loading...</span>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[calc(100vh-4rem)] text-muted-foreground text-sm gap-2">
        <p>Please log in to manage your MCP &amp; API keys.</p>
        <Link href="/" className="text-xs text-foreground underline underline-offset-4 hover:opacity-80">
          Return to home
        </Link>
      </div>
    );
  }

  const origin =
    typeof window !== 'undefined' ? window.location.origin : 'https://beta.resumely.tech';
  const mcpUrl = `${origin}/api/mcp`;

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (creating) return;
    setCreating(true);
    try {
      const result = await createToken({
        userId: user._id,
        name: keyName.trim() || 'Terminal MCP Key',
      });
      setNewToken(result.token);
      setKeyName('');
      toast.success('API key created. Copy it now — it will only be shown once.');
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Failed to create API key');
    } finally {
      setCreating(false);
    }
  };

  const handleRevoke = async (tokenId: Id<'mcpTokens'>) => {
    setRevokingId(tokenId);
    try {
      await revokeToken({ userId: user._id, tokenId });
      toast.success('API key revoked');
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Failed to revoke API key');
    } finally {
      setRevokingId(null);
    }
  };

  const copyText = async (
    text: string,
    type: 'key' | 'prompt' | 'config' | 'cli' | 'url'
  ) => {
    await navigator.clipboard.writeText(text);
    setCopiedType(type);
    setTimeout(() => setCopiedType(null), 2000);
    toast.success('Copied to clipboard');
  };

  const tokenForSnippet = newToken ?? 'rsm_live_YOUR_API_KEY';

  const cliCommand = `claude mcp add --transport http resumely "${mcpUrl}" --header "Authorization: Bearer ${tokenForSnippet}"`;

  const httpConfigSnippet = JSON.stringify(
    {
      mcpServers: {
        resumely: {
          url: mcpUrl,
          headers: {
            Authorization: `Bearer ${tokenForSnippet}`,
          },
        },
      },
    },
    null,
    2
  );

  const agentSetupPrompt = [
    'Configure the Resumely MCP server in my environment so I can manage my jobs and resumes from here.',
    '',
    'Connection details (Streamable HTTP — no local install required):',
    `- Server name: resumely`,
    `- Transport: http`,
    `- URL: ${mcpUrl}`,
    `- Header: Authorization: Bearer ${tokenForSnippet}`,
    '',
    'If you are Claude Code, you can run:',
    cliCommand,
    '',
    'After adding it, verify the connection by calling `resumely_get_dashboard_stats` and show me my job search summary.',
  ].join('\n');

  const activeTokens = (tokens ?? []).filter((t) => !t.revokedAt);
  const revokedTokens = (tokens ?? []).filter((t) => t.revokedAt);

  return (
    <div className="min-h-screen w-full bg-background text-foreground antialiased selection:bg-neutral-200 dark:selection:bg-neutral-800">
      <div className="pointer-events-none fixed inset-0 noise opacity-50 bg-primary/5 dark:opacity-30" />

      <main className="relative z-10 max-w-4xl mx-auto px-6 pt-24 pb-24 space-y-8">
        {/* Header */}
        <div className="space-y-3">
          <Link
            href="/resume"
            className="inline-flex items-center gap-1.5 text-xs text-muted-foreground hover:text-foreground transition-colors"
          >
            <ArrowLeft className="size-3.5" />
            <span>Back to Resumes</span>
          </Link>

          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div className="space-y-1">
              <div className="flex items-center gap-2.5">
                <div className="size-9 rounded-xl bg-primary/10 text-primary flex items-center justify-center">
                  <Terminal className="size-4.5" />
                </div>
                <h1 className="text-2xl font-semibold tracking-tight">
                  MCP &amp; Terminal Access
                </h1>
              </div>
              <p className="text-sm text-muted-foreground">
                Manage your Resumely jobs and resumes directly from Claude Code, Claude Desktop, Cursor, or Antigravity.
              </p>
            </div>

            <div className="inline-flex items-center gap-2 rounded-xl border border-border/60 bg-card/60 px-3 py-2 text-xs self-start">
              <ShieldCheck className="size-4 text-emerald-500 shrink-0" />
              <span className="text-muted-foreground">SHA-256 hashed keys</span>
            </div>
          </div>
        </div>

        {/* Endpoint Banner */}
        <section className="rounded-2xl border border-border/60 bg-card/70 backdrop-blur-sm p-5 space-y-3">
          <div className="flex items-center justify-between gap-2">
            <div>
              <h2 className="text-sm font-medium">Remote Streamable HTTP Endpoint</h2>
              <p className="text-xs text-muted-foreground">
                Zero local installation required — connect any MCP client directly to this URL.
              </p>
            </div>
            <Button
              type="button"
              variant="outline"
              size="sm"
              className="h-8 gap-1.5 text-xs shrink-0"
              onClick={() => copyText(mcpUrl, 'url')}
            >
              {copiedType === 'url' ? <Check className="size-3.5" /> : <Copy className="size-3.5" />}
              <span>{copiedType === 'url' ? 'Copied' : 'Copy URL'}</span>
            </Button>
          </div>
          <code className="block w-full rounded-xl bg-muted/50 border border-border/50 px-3.5 py-2.5 text-xs font-mono break-all">
            {mcpUrl}
          </code>
        </section>

        {/* Generate Key + One-Time Display */}
        <section className="rounded-2xl border border-border/60 bg-card/70 backdrop-blur-sm p-5 space-y-5">
          <div className="space-y-1">
            <h2 className="text-sm font-medium">API Keys</h2>
            <p className="text-xs text-muted-foreground">
              Generate a personal API key to authenticate your terminal agent.
            </p>
          </div>

          <form onSubmit={handleCreate} className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5">
            <Input
              value={keyName}
              onChange={(e) => setKeyName(e.target.value)}
              placeholder="Key name (e.g. MacBook Claude Code)"
              maxLength={64}
              className="h-10 text-sm"
            />
            <Button type="submit" disabled={creating} className="h-10 shrink-0 gap-1.5 px-4">
              {creating ? <Loader2 className="size-4 animate-spin" /> : <Plus className="size-4" />}
              <span>Generate Key</span>
            </Button>
          </form>

          {/* One-time token reveal */}
          {newToken && (
            <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/5 p-4 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs font-semibold text-emerald-600 dark:text-emerald-400">
                  Save your new API key now — it will only be shown once
                </span>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  className="h-8 px-3 text-xs gap-1.5"
                  onClick={() => copyText(newToken, 'key')}
                >
                  {copiedType === 'key' ? <Check className="size-3.5" /> : <Copy className="size-3.5" />}
                  <span>{copiedType === 'key' ? 'Copied' : 'Copy Key'}</span>
                </Button>
              </div>

              <code className="block w-full rounded-lg bg-background/90 border border-border/60 px-3 py-2.5 text-xs font-mono break-all select-all">
                {newToken}
              </code>

              {/* One-click Agent Setup Prompt */}
              <div className="rounded-xl bg-background/80 border border-border/60 p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="space-y-0.5">
                  <div className="text-xs font-medium flex items-center gap-1.5">
                    <Sparkles className="size-3.5 text-primary shrink-0" />
                    <span>Let your AI agent set it up automatically</span>
                  </div>
                  <p className="text-xs text-muted-foreground">
                    Copy this prompt and paste it into Claude Code, Cursor, or Antigravity.
                  </p>
                </div>
                <Button
                  type="button"
                  size="sm"
                  className="h-8 px-3 text-xs shrink-0 gap-1.5 self-start sm:self-center"
                  onClick={() => copyText(agentSetupPrompt, 'prompt')}
                >
                  {copiedType === 'prompt' ? <Check className="size-3.5" /> : <Copy className="size-3.5" />}
                  <span>{copiedType === 'prompt' ? 'Copied Prompt' : 'Copy Agent Prompt'}</span>
                </Button>
              </div>
            </div>
          )}

          {/* Active Keys List */}
          <div className="space-y-2.5">
            <h3 className="text-[11px] font-mono uppercase tracking-wider text-muted-foreground">
              Active Keys ({activeTokens.length})
            </h3>

            {tokens === undefined ? (
              <div className="flex items-center justify-center py-8 text-muted-foreground text-xs gap-2">
                <Loader2 className="size-4 animate-spin" />
                <span>Loading keys...</span>
              </div>
            ) : activeTokens.length === 0 ? (
              <div className="rounded-xl border border-dashed border-border/60 p-6 text-center text-xs text-muted-foreground">
                No active API keys yet. Generate one above to connect your terminal agent.
              </div>
            ) : (
              <div className="divide-y divide-border/50 rounded-xl border border-border/60 overflow-hidden">
                {activeTokens.map((t) => (
                  <div
                    key={t._id}
                    className="flex items-center justify-between gap-3 bg-muted/15 px-4 py-3"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="size-8 rounded-lg bg-primary/10 text-primary flex items-center justify-center shrink-0">
                        <KeyRound className="size-4" />
                      </div>
                      <div className="min-w-0">
                        <div className="text-sm font-medium truncate">{t.name}</div>
                        <div className="text-xs font-mono text-muted-foreground flex flex-wrap items-center gap-x-2 gap-y-0.5">
                          <span>{t.tokenPrefix}</span>
                          <span>•</span>
                          <span>Created {new Date(t.createdAt).toLocaleDateString()}</span>
                          <span>•</span>
                          <span>
                            {t.lastUsedAt
                              ? `Last used ${new Date(t.lastUsedAt).toLocaleDateString()}`
                              : 'Never used'}
                          </span>
                        </div>
                      </div>
                    </div>

                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      disabled={revokingId === t._id}
                      onClick={() => handleRevoke(t._id)}
                      className="h-8 px-2.5 text-xs text-muted-foreground hover:text-destructive hover:bg-destructive/10 shrink-0"
                    >
                      {revokingId === t._id ? (
                        <Loader2 className="size-3.5 animate-spin" />
                      ) : (
                        <Trash2 className="size-3.5" />
                      )}
                      <span className="ml-1.5">Revoke</span>
                    </Button>
                  </div>
                ))}
              </div>
            )}
          </div>

          {revokedTokens.length > 0 && (
            <div className="space-y-2 pt-1">
              <h3 className="text-[11px] font-mono uppercase tracking-wider text-muted-foreground/60">
                Revoked ({revokedTokens.length})
              </h3>
              <div className="space-y-1">
                {revokedTokens.slice(0, 5).map((t) => (
                  <div
                    key={t._id}
                    className="flex items-center justify-between rounded-lg border border-border/40 px-3.5 py-2 text-xs text-muted-foreground/60"
                  >
                    <span className="truncate">{t.name}</span>
                    <span className="font-mono">{t.tokenPrefix}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </section>

        {/* Manual Setup Snippets */}
        <section className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <div className="rounded-2xl border border-border/60 bg-card/70 backdrop-blur-sm p-5 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-sm font-medium">Claude Code CLI</h2>
              <Button
                type="button"
                variant="ghost"
                size="sm"
                className="h-7 px-2 text-xs gap-1"
                onClick={() => copyText(cliCommand, 'cli')}
              >
                {copiedType === 'cli' ? <Check className="size-3" /> : <Copy className="size-3" />}
                <span>{copiedType === 'cli' ? 'Copied' : 'Copy'}</span>
              </Button>
            </div>
            <pre className="rounded-xl bg-muted/50 border border-border/50 p-3 text-[11px] font-mono overflow-x-auto leading-relaxed whitespace-pre-wrap break-all">
              {cliCommand}
            </pre>
          </div>

          <div className="rounded-2xl border border-border/60 bg-card/70 backdrop-blur-sm p-5 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-sm font-medium">Cursor / Claude Desktop JSON</h2>
              <Button
                type="button"
                variant="ghost"
                size="sm"
                className="h-7 px-2 text-xs gap-1"
                onClick={() => copyText(httpConfigSnippet, 'config')}
              >
                {copiedType === 'config' ? <Check className="size-3" /> : <Copy className="size-3" />}
                <span>{copiedType === 'config' ? 'Copied' : 'Copy'}</span>
              </Button>
            </div>
            <pre className="rounded-xl bg-muted/50 border border-border/50 p-3 text-[11px] font-mono overflow-x-auto leading-relaxed">
              {httpConfigSnippet}
            </pre>
          </div>
        </section>

        {/* Built-in Autonomous Prompts */}
        <section className="rounded-2xl border border-border/60 bg-card/70 backdrop-blur-sm p-5 space-y-3">
          <div>
            <h2 className="text-sm font-medium">Built-in Autonomous Workflow Prompts</h2>
            <p className="text-xs text-muted-foreground">
              Once connected, invoke these slash prompts in your MCP client to run multi-step workflows automatically.
            </p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            {WORKFLOW_PROMPTS.map((p) => (
              <div
                key={p.name}
                className="rounded-xl border border-border/50 bg-muted/25 p-3.5 space-y-1.5"
              >
                <code className="text-xs font-mono font-semibold text-primary block">
                  /{p.name}
                </code>
                <p className="text-xs text-muted-foreground leading-relaxed">
                  {p.description}
                </p>
              </div>
            ))}
          </div>
        </section>
      </main>
    </div>
  );
}

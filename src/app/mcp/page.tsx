'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useQuery, useMutation } from 'convex/react';
import { api } from '../../../convex/_generated/api';
import { Id } from '../../../convex/_generated/dataModel';
import { useAuth } from '@/context/AuthContext';
import { PaymentStatusDialog } from '@/components/resume/PaymentStatusDialog';
import Feedback from '@/components/custom/feedback';
import ColoredButton from '@/components/custom/colored-button';
import { Skeleton } from '@/components/ui/skeleton';
import { cn } from '@/lib/utils';
import {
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
    description:
      'Extract a job posting from a URL, inspect your master resume, and generate a tailored resume version.',
  },
  {
    name: 'resumely_pipeline_review',
    description:
      'Audit your dashboard stats, upcoming deadlines, and active jobs for a prioritized action checklist.',
  },
  {
    name: 'resumely_prepare_interview',
    description:
      'Pull the job description and your linked or master resume to build a targeted interview prep brief.',
  },
];

export default function McpPage() {
  const { user, isLoading } = useAuth();
  const [keyName, setKeyName] = useState('');
  const [creating, setCreating] = useState(false);
  const [newToken, setNewToken] = useState<string | null>(null);
  const [copiedType, setCopiedType] = useState<
    'key' | 'prompt' | 'config' | 'cli' | 'url' | null
  >(null);
  const [revokingId, setRevokingId] = useState<string | null>(null);

  const tokens = useQuery(
    api.mcpTokens.listTokens,
    user ? { userId: user._id } : 'skip'
  );
  const createToken = useMutation(api.mcpTokens.createToken);
  const revokeToken = useMutation(api.mcpTokens.revokeToken);

  if (!user && !isLoading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[calc(100vh-4rem)] text-muted-foreground text-sm gap-2">
        <p>Please log in to manage your MCP &amp; API keys.</p>
        <Link
          href="/"
          className="text-xs text-foreground underline underline-offset-4 hover:opacity-80"
        >
          Return to home
        </Link>
      </div>
    );
  }

  const origin =
    typeof window !== 'undefined'
      ? window.location.origin
      : 'https://beta.resumely.tech';
  const mcpUrl = `${origin}/api/mcp`;

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || creating) return;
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
    if (!user) return;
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
    '- Server name: resumely',
    '- Transport: http',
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
      <PaymentStatusDialog />

      {/* Subtle, soft ambient background matching /resume and /tracker */}
      <div className="pointer-events-none fixed inset-0 noise opacity-50 bg-primary/5 dark:opacity-30" />

      <main className="relative z-10 max-w-5xl mx-auto px-6 pt-20 pb-24 space-y-7">
        <Feedback />

        {isLoading || tokens === undefined ? (
          <div className="w-full space-y-6">
            <div className="p-6 rounded-[30px] border border-border/60 bg-card/40 backdrop-blur-xl flex flex-col sm:flex-row gap-4 justify-between">
              <div className="space-y-2">
                <Skeleton className="h-6 w-48 rounded-lg" />
                <Skeleton className="h-4 w-72 rounded-md" />
              </div>
              <div className="flex items-center gap-2.5">
                <Skeleton className="h-10 w-52 rounded-full" />
                <Skeleton className="h-10 w-32 rounded-full" />
              </div>
            </div>
            <div className="rounded-3xl border border-border/60 bg-card/40 backdrop-blur-xl p-6 space-y-3">
              <Skeleton className="h-5 w-36 rounded-md" />
              <Skeleton className="h-14 w-full rounded-2xl" />
              <Skeleton className="h-14 w-full rounded-2xl" />
            </div>
          </div>
        ) : (
          <div className="w-full space-y-8">
            {/* ─── Hero Anchor Card (matches /resume & /tracker header) ─── */}
            <section className="group relative rounded-[30px] bg-linear-to-b from-card/90 to-card/40 dark:from-card/40 dark:to-card/10 p-5 sm:p-6 transition-all duration-200 shadow-xs overflow-hidden outline-2 outline-white dark:outline-black">
              <div className="absolute inset-0 blur-2xl pointer-events-none">
                <span className="size-100 rounded-full bg-violet-200/50 dark:bg-violet-400/20 inline-flex absolute -left-5 -translate-y-1/2" />
                <span className="size-100 rounded-full bg-emerald-200/50 dark:bg-emerald-400/10 inline-flex absolute -right-5 -translate-y-1/3" />
              </div>

              <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-5 relative z-10">
                <div className="space-y-2">
                  <div>
                    <div className="flex items-center gap-2">
                      <h1 className="text-base sm:text-lg font-semibold tracking-tight text-foreground">
                        MCP &amp; Terminal Access
                      </h1>
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-medium text-emerald-600 dark:text-emerald-400 bg-emerald-500/10">
                        <ShieldCheck className="size-3" />
                        <span>SHA-256 Auth</span>
                      </span>
                    </div>
                    <p className="text-xs text-muted-foreground mt-0.5">
                      Manage your Resumely jobs and resumes directly from Claude Code, Cursor, or any MCP client over HTTP
                    </p>
                  </div>

                  {/* Structured Stat Chips */}
                  <div className="flex flex-wrap items-center gap-3 pt-0.5 text-[11px] font-medium text-foreground/90">
                    <span className="inline-flex items-center gap-1">
                      <strong className="text-foreground font-semibold">{activeTokens.length}</strong>
                      <span className="text-muted-foreground">active keys</span>
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <strong className="text-foreground font-semibold">19</strong>
                      <span className="text-muted-foreground">tools</span>
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <strong className="text-foreground font-semibold">3</strong>
                      <span className="text-muted-foreground">workflow prompts</span>
                    </span>
                  </div>
                </div>

                {/* Generate Key Form */}
                <form
                  onSubmit={handleCreate}
                  className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 shrink-0"
                >
                  <input
                    type="text"
                    value={keyName}
                    onChange={(e) => setKeyName(e.target.value)}
                    placeholder="Key name (e.g. Claude Code)"
                    maxLength={64}
                    className="w-full sm:w-56 text-xs px-4 py-2.5 rounded-full bg-card/80 border border-border/70 focus:outline-none focus:ring-1 focus:ring-foreground/25 focus:border-foreground/30 text-foreground placeholder:text-muted-foreground/60 transition-colors shadow-2xs"
                  />
                  <ColoredButton
                    type="submit"
                    color="amber"
                    disabled={creating}
                    className="px-5 rounded-full active:scale-[0.97] shrink-0"
                    size="lg"
                  >
                    {creating ? (
                      <Loader2 className="size-3.5 animate-spin mr-1.5" />
                    ) : (
                      <Plus className="size-3.5 mr-1.5" />
                    )}
                    <span>Generate Key</span>
                  </ColoredButton>
                </form>
              </div>
            </section>

            {/* ─── One-Time Key Reveal Banner ─── */}
            {newToken && (
              <section className="rounded-3xl border border-emerald-500/30 bg-emerald-500/5 backdrop-blur-xl p-5 sm:p-6 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="space-y-0.5">
                    <h2 className="text-sm font-semibold text-emerald-600 dark:text-emerald-400">
                      Save your new API key now — it will only be shown once
                    </h2>
                    <p className="text-xs text-muted-foreground">
                      Copy the key or paste the self-configuring agent prompt into your terminal.
                    </p>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => copyText(newToken, 'key')}
                      className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-medium bg-card border border-border/70 hover:bg-muted/60 transition-colors cursor-pointer"
                    >
                      {copiedType === 'key' ? (
                        <Check className="size-3.5 text-emerald-500" />
                      ) : (
                        <Copy className="size-3.5" />
                      )}
                      <span>{copiedType === 'key' ? 'Copied Key' : 'Copy Key'}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setNewToken(null)}
                      className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-medium bg-foreground text-background hover:opacity-90 active:scale-[0.97] transition-all cursor-pointer"
                    >
                      <Check className="size-3.5" />
                      <span>Done</span>
                    </button>
                  </div>
                </div>

                <code className="block w-full rounded-2xl bg-background/90 border border-border/60 px-4 py-3 text-xs font-mono break-all select-all">
                  {newToken}
                </code>

                <div className="rounded-2xl bg-card/80 border border-border/60 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="space-y-0.5">
                    <div className="text-xs font-semibold flex items-center gap-1.5">
                      <Sparkles className="size-3.5 text-amber-500 shrink-0" />
                      <span>Let your AI agent set it up automatically</span>
                    </div>
                    <p className="text-xs text-muted-foreground">
                      Copy this prompt and paste it into Claude Code, Cursor, or Antigravity.
                    </p>
                  </div>
                  <ColoredButton
                    type="button"
                    color="blue"
                    size="sm"
                    onClick={() => copyText(agentSetupPrompt, 'prompt')}
                    className="rounded-full px-4 shrink-0 self-start sm:self-center"
                  >
                    {copiedType === 'prompt' ? (
                      <Check className="size-3.5 mr-1.5" />
                    ) : (
                      <Copy className="size-3.5 mr-1.5" />
                    )}
                    <span>{copiedType === 'prompt' ? 'Copied Prompt' : 'Copy Agent Prompt'}</span>
                  </ColoredButton>
                </div>
              </section>
            )}

            {/* ─── Active Keys Section ─── */}
            <section className="space-y-3.5">
              <div className="flex items-center justify-between px-1">
                <h3 className="text-sm font-semibold tracking-tight text-foreground">
                  API Keys
                </h3>
                <span className="text-xs text-muted-foreground">
                  {activeTokens.length} active
                </span>
              </div>

              <div className="rounded-3xl border border-border/60 bg-card/40 backdrop-blur-xl overflow-hidden">
                {activeTokens.length === 0 ? (
                  <div className="p-8 text-center space-y-1.5">
                    <div className="size-10 rounded-2xl bg-muted/60 text-muted-foreground flex items-center justify-center mx-auto mb-2">
                      <Terminal className="size-4.5" />
                    </div>
                    <p className="text-sm font-medium text-foreground">No active API keys yet</p>
                    <p className="text-xs text-muted-foreground">
                      Enter a key name above and click Generate Key to connect your terminal agent.
                    </p>
                  </div>
                ) : (
                  <div className="divide-y divide-border/40">
                    {activeTokens.map((t) => (
                      <div
                        key={t._id}
                        className="flex items-center justify-between gap-4 px-5 py-3.5 hover:bg-muted/20 transition-colors"
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <div className="size-9 rounded-2xl bg-primary/10 text-primary flex items-center justify-center shrink-0">
                            <KeyRound className="size-4" />
                          </div>
                          <div className="min-w-0">
                            <div className="text-sm font-medium truncate">{t.name}</div>
                            <div className="text-[11px] font-mono text-muted-foreground flex flex-wrap items-center gap-x-2 gap-y-0.5">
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

                        <button
                          type="button"
                          disabled={revokingId === t._id}
                          onClick={() => handleRevoke(t._id)}
                          className={cn(
                            'inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium text-muted-foreground hover:text-destructive hover:bg-destructive/10 transition-colors cursor-pointer shrink-0'
                          )}
                        >
                          {revokingId === t._id ? (
                            <Loader2 className="size-3.5 animate-spin" />
                          ) : (
                            <Trash2 className="size-3.5" />
                          )}
                          <span>Revoke</span>
                        </button>
                      </div>
                    ))}
                  </div>
                )}

                {revokedTokens.length > 0 && (
                  <div className="border-t border-border/40 bg-muted/15 px-5 py-3 space-y-1.5">
                    <div className="text-[10px] font-mono uppercase tracking-wider text-muted-foreground/60">
                      Revoked ({revokedTokens.length})
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {revokedTokens.slice(0, 6).map((t) => (
                        <span
                          key={t._id}
                          className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full border border-border/40 bg-background/50 text-[11px] text-muted-foreground/60"
                        >
                          <span>{t.name}</span>
                          <span className="font-mono text-[10px]">{t.tokenPrefix}</span>
                        </span>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </section>

            {/* ─── Quick Connect Section ─── */}
            <section className="space-y-3.5">
              <div className="flex items-center justify-between px-1">
                <h3 className="text-sm font-semibold tracking-tight text-foreground">
                  Quick Connect (Zero Install)
                </h3>
                <button
                  type="button"
                  onClick={() => copyText(mcpUrl, 'url')}
                  className="inline-flex items-center gap-1.5 text-xs text-muted-foreground hover:text-foreground transition-colors cursor-pointer"
                >
                  {copiedType === 'url' ? (
                    <Check className="size-3 text-emerald-500" />
                  ) : (
                    <Copy className="size-3" />
                  )}
                  <span className="font-mono">{mcpUrl}</span>
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="rounded-3xl border border-border/60 bg-card/40 backdrop-blur-xl p-5 space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-semibold">Claude Code CLI</span>
                    <button
                      type="button"
                      onClick={() => copyText(cliCommand, 'cli')}
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-medium bg-muted/60 hover:bg-muted transition-colors cursor-pointer"
                    >
                      {copiedType === 'cli' ? <Check className="size-3" /> : <Copy className="size-3" />}
                      <span>{copiedType === 'cli' ? 'Copied' : 'Copy'}</span>
                    </button>
                  </div>
                  <pre className="rounded-2xl bg-muted/40 border border-border/50 p-3.5 text-[11px] font-mono overflow-x-auto leading-relaxed whitespace-pre-wrap break-all">
                    {cliCommand}
                  </pre>
                </div>

                <div className="rounded-3xl border border-border/60 bg-card/40 backdrop-blur-xl p-5 space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-semibold">Cursor / Claude Desktop JSON</span>
                    <button
                      type="button"
                      onClick={() => copyText(httpConfigSnippet, 'config')}
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-medium bg-muted/60 hover:bg-muted transition-colors cursor-pointer"
                    >
                      {copiedType === 'config' ? <Check className="size-3" /> : <Copy className="size-3" />}
                      <span>{copiedType === 'config' ? 'Copied' : 'Copy'}</span>
                    </button>
                  </div>
                  <pre className="rounded-2xl bg-muted/40 border border-border/50 p-3.5 text-[11px] font-mono overflow-x-auto leading-relaxed">
                    {httpConfigSnippet}
                  </pre>
                </div>
              </div>
            </section>

            {/* ─── Autonomous Workflow Prompts ─── */}
            <section className="space-y-3.5">
              <div className="px-1">
                <h3 className="text-sm font-semibold tracking-tight text-foreground">
                  Autonomous Workflow Prompts
                </h3>
                <p className="text-xs text-muted-foreground mt-0.5">
                  Invoke these built-in slash prompts in your MCP client to run multi-step workflows automatically.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                {WORKFLOW_PROMPTS.map((p) => (
                  <div
                    key={p.name}
                    className="rounded-3xl border border-border/60 bg-card/40 backdrop-blur-xl p-5 space-y-2"
                  >
                    <code className="inline-block px-2.5 py-1 rounded-full bg-primary/10 text-primary text-[11px] font-mono font-semibold">
                      /{p.name}
                    </code>
                    <p className="text-xs text-muted-foreground leading-relaxed">
                      {p.description}
                    </p>
                  </div>
                ))}
              </div>
            </section>
          </div>
        )}
      </main>
    </div>
  );
}

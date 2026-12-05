'use client';

import React, { useEffect, useState } from 'react';
import Link from "@/components/navigation/Link";
import { signIn } from '@/lib/auth-client';
import { createKey, listKeys, revokeKey } from './actions';
import { Id } from '../../../convex/_generated/dataModel';
import { useAuth } from '@/context/AuthContext';
import { PaymentStatusDialog } from '@/components/resume/PaymentStatusDialog';
import Feedback from '@/components/custom/feedback';
import ColoredButton from '@/components/custom/colored-button';
import AnimatedSwitcher from '@/components/custom/animated-switcher';
import { DeleteConfirmPopover } from '@/components/ui/delete-confirm-popover';
import { TrashDuo } from '@/components/icons';
import { Skeleton } from '@/components/ui/skeleton';
import { formatDistanceToNow } from 'date-fns';
import {
  Check,
  Copy,
  Loader2,
  Plus,
} from 'lucide-react';
import { toast } from 'sonner';

type ConnectTab = 'cli' | 'json' | 'prompt';

export default function McpPage() {
  const { user, isLoading } = useAuth();
  const [keyName, setKeyName] = useState('');
  const [creating, setCreating] = useState(false);
  const [newToken, setNewToken] = useState<string | null>(null);
  const [connectTab, setConnectTab] = useState<ConnectTab>('cli');
  const [copiedType, setCopiedType] = useState<'key' | 'snippet' | null>(null);
  const [revokingId, setRevokingId] = useState<string | null>(null);
  const [origin, setOrigin] = useState('https://resumely.tech');

  useEffect(() => { setOrigin(window.location.origin); }, []);

  const [tokens, setTokens] = useState<Awaited<ReturnType<typeof listKeys>>>();
  const [keysLoading, setKeysLoading] = useState(true);
  const [keysError, setKeysError] = useState(false);
  const signedInUserId = user?._id;
  useEffect(() => {
    if (!signedInUserId) return;
    let active = true;
    setKeysLoading(true);
    setKeysError(false);
    listKeys()
      .then(keys => { if (active) setTokens(keys); })
      .catch(() => { if (active) setKeysError(true); })
      .finally(() => { if (active) setKeysLoading(false); });
    return () => { active = false; };
  }, [signedInUserId]);

  if (!user && !isLoading) {
    return (
      <div className="min-h-screen w-full bg-background text-foreground antialiased">
        <div className="pointer-events-none fixed inset-0 opacity-50 bg-primary/5 dark:opacity-30" />
        <main
          id="main-content"
          className="relative z-10 flex flex-col items-center justify-center min-h-[calc(100vh-4rem)] px-6 text-center"
        >
          <div className="w-full max-w-sm rounded-3xl border border-border/60 bg-card/50 backdrop-blur-xl p-6 space-y-4 shadow-xs">
            <div className="space-y-1">
              <h1 className="text-base font-semibold tracking-tight">MCP Access</h1>
              <p className="text-xs text-muted-foreground leading-relaxed">
                Sign in to generate an API key and connect Resumely to your AI client.
              </p>
            </div>
            <ColoredButton
              type="button"
              color="neutral"
              size="lg"
              onClick={() => signIn('google', { redirectTo: '/mcp' })}
              className="w-full rounded-full cursor-pointer"
            >
              Continue with Google
            </ColoredButton>
          </div>
        </main>
      </div>
    );
  }

  const mcpUrl = `${origin}/api/mcp`;

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || creating) return;
    setCreating(true);
    try {
      const result = await createKey({ data: keyName.trim() || 'MCP Key' });
      setNewToken(result.token);
      setTokens(await listKeys());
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
      await revokeKey({ data: tokenId });
      setTokens(await listKeys());
      toast.success('API key revoked');
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Failed to revoke API key');
    } finally {
      setRevokingId(null);
    }
  };

  const copyText = async (text: string, type: 'key' | 'snippet') => {
    await navigator.clipboard.writeText(text);
    setCopiedType(type);
    setTimeout(() => setCopiedType((cur) => (cur === type ? null : cur)), 2000);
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
    'Add the Resumely MCP server:',
    `- Transport: http`,
    `- URL: ${mcpUrl}`,
    `- Header: Authorization: Bearer ${tokenForSnippet}`,
    '',
    'Verify by calling `resumely_get_dashboard_stats`.',
  ].join('\n');

  const activeSnippet =
    connectTab === 'cli'
      ? cliCommand
      : connectTab === 'json'
        ? httpConfigSnippet
        : agentSetupPrompt;

  const activeTokens = (tokens ?? []).filter((t) => !t.revokedAt);

  return (
    <div className="min-h-screen w-full bg-background text-foreground antialiased selection:bg-neutral-200 dark:selection:bg-neutral-800">
      <PaymentStatusDialog />

      {/* Subtle ambient background */}
      <div className="pointer-events-none fixed inset-0 opacity-50 bg-primary/5 dark:opacity-30" />

      <main id="main-content" className="relative z-10 max-w-5xl mx-auto px-6 pt-20 pb-24 space-y-7">
        <Feedback />

        <div className="w-full space-y-6">
            {/* ─── Header + Create Key ─── */}
            <section className="relative rounded-[30px] bg-linear-to-b from-card/90 to-card/40 dark:from-card/40 dark:to-card/10 p-5 sm:p-6 shadow-xs overflow-hidden outline-2 outline-white dark:outline-black">
              <div className="absolute inset-0 blur-2xl pointer-events-none">
                <span className="size-100 rounded-full bg-violet-200/40 dark:bg-violet-400/15 inline-flex absolute -left-5 -translate-y-1/2" />
                <span className="size-100 rounded-full bg-emerald-200/40 dark:bg-emerald-400/10 inline-flex absolute -right-5 -translate-y-1/3" />
              </div>

              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 relative z-10">
                <div>
                  <h1 className="text-base sm:text-lg font-semibold tracking-tight text-foreground">
                    MCP Access
                  </h1>
                  <p className="text-xs text-muted-foreground mt-0.5">
                    Connect Resumely to Claude Code, Cursor, or any MCP client.
                  </p>
                </div>

                {isLoading ? (
                  <div role="status" aria-label="Loading key controls" className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 shrink-0">
                    <Skeleton className="h-10 w-full sm:w-52 rounded-full" />
                    <Skeleton className="h-10 w-28 rounded-full" />
                  </div>
                ) : <form
                  onSubmit={handleCreate}
                  className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 shrink-0"
                >
                  <input
                    type="text"
                    value={keyName}
                    onChange={(e) => setKeyName(e.target.value)}
                    placeholder="Key name (e.g. Cursor)"
                    maxLength={64}
                    className="w-full sm:w-52 text-xs px-4 py-2.5 rounded-full bg-card/80 border border-border/70 focus:outline-none focus:ring-1 focus:ring-foreground/25 focus:border-foreground/30 text-foreground placeholder:text-muted-foreground/60 transition-colors"
                  />
                  <ColoredButton
                    type="submit"
                    color="neutral"
                    disabled={creating}
                    size="lg"
                    className="px-4 rounded-full active:scale-[0.97] shrink-0"
                  >
                    {creating ? (
                      <Loader2 className="size-3.5 animate-spin mr-1.5" />
                    ) : (
                      <Plus className="size-3.5 mr-1.5" />
                    )}
                    <span>New Key</span>
                  </ColoredButton>
                </form>}
              </div>
            </section>

            {/* ─── One-Time Key Reveal ─── */}
            {newToken && (
              <section className="rounded-3xl border border-emerald-500/30 bg-emerald-500/5 backdrop-blur-xl p-5 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="text-xs font-semibold text-emerald-600 dark:text-emerald-400">
                    Copy your new key now — it won&apos;t be shown again
                  </p>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => copyText(newToken, 'key')}
                      className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium bg-card border border-border/70 hover:bg-muted/60 transition-colors cursor-pointer"
                    >
                      {copiedType === 'key' ? (
                        <Check className="size-3 text-emerald-500" />
                      ) : (
                        <Copy className="size-3" />
                      )}
                      <span>{copiedType === 'key' ? 'Copied' : 'Copy Key'}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setNewToken(null)}
                      className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-medium bg-foreground text-background hover:opacity-90 transition-opacity cursor-pointer"
                    >
                      <span>Done</span>
                    </button>
                  </div>
                </div>

                <code className="block w-full rounded-2xl bg-background/90 border border-border/60 px-3.5 py-2.5 text-xs font-mono break-all select-all">
                  {newToken}
                </code>
              </section>
            )}

              {/* ─── Single Tabbed Connect Card ─── */}
              <section className="space-y-2.5">
                <div className="flex flex-wrap items-center justify-between gap-2 px-1">
                  <h2 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                    Connect
                  </h2>
                  <Link
                    href="/oauth/connections"
                    className="ml-auto text-xs text-muted-foreground underline underline-offset-4 hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-4"
                  >
                    Manage connected apps
                  </Link>
                </div>

                <div className="rounded-3xl border border-border/60 bg-card/40 backdrop-blur-xl p-4 sm:p-5 space-y-3.5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <AnimatedSwitcher<ConnectTab>
                      size="sm"
                      value={connectTab}
                      onChange={setConnectTab}
                      items={[
                        { value: 'cli', label: 'Claude Code' },
                        { value: 'json', label: 'JSON Config' },
                        { value: 'prompt', label: 'Agent Prompt', },
                      ]}
                    />

                    <button
                      type="button"
                      onClick={() => copyText(activeSnippet, 'snippet')}
                      className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium bg-muted/60 hover:bg-muted transition-colors cursor-pointer"
                    >
                      {copiedType === 'snippet' ? (
                        <Check className="size-3 text-emerald-500" />
                      ) : (
                        <Copy className="size-3" />
                      )}
                      <span>{copiedType === 'snippet' ? 'Copied' : 'Copy'}</span>
                    </button>
                  </div>

                  <pre className="rounded-2xl bg-background/70 border border-border/50 p-4 text-[11px] font-mono overflow-x-auto leading-relaxed whitespace-pre-wrap break-all">
                    {activeSnippet}
                  </pre>
                </div>
              </section>

            {/* ─── Active API Keys Table (matches /resume & /tracker) ─── */}
            <section className="space-y-3">
              <div className="flex items-center justify-between px-1">
                <h2 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                  API Keys
                </h2>
                <span className="text-xs text-muted-foreground">
                  {isLoading || keysLoading || keysError ? '—' : `${activeTokens.length} active`}
                </span>
              </div>

              <div className="rounded-2xl border border-border/70 bg-card/50 backdrop-blur-xs shadow-xs overflow-hidden">
                {/* Desktop Table Header */}
                <div className="hidden md:grid grid-cols-12 gap-4 px-5 py-2.5 border-b border-border/60 bg-muted/20 text-[11px] font-medium text-muted-foreground">
                  <div className="col-span-5">Name</div>
                  <div className="col-span-3">Created</div>
                  <div className="col-span-3">Last Used</div>
                  <div className="col-span-1 text-right">Actions</div>
                </div>

                {/* Table Body */}
                <div className="divide-y divide-border/40" aria-busy={isLoading || keysLoading}>
                  {isLoading || keysLoading ? (
                    <div role="status" aria-label="Loading API keys">
                      {[0, 1, 2].map(row => (
                        <div key={row} aria-hidden="true" className="grid grid-cols-12 items-center gap-4 px-4 sm:px-5 py-3">
                          <div className="col-span-10 md:col-span-5 space-y-2 md:space-y-0">
                            <Skeleton className="h-4 w-28" />
                            <Skeleton className="h-3 w-36 md:hidden" />
                          </div>
                          <Skeleton className="hidden md:block col-span-3 h-3 w-24" />
                          <Skeleton className="hidden md:block col-span-3 h-3 w-20" />
                          <Skeleton className="col-span-2 md:col-span-1 size-8 rounded-lg justify-self-end" />
                        </div>
                      ))}
                    </div>
                  ) : keysError ? (
                    <p role="alert" className="px-5 py-8 text-center text-sm text-muted-foreground">Could not load API keys. Reload the page to try again.</p>
                  ) : activeTokens.length === 0 ? (
                    <div className="py-12 px-4 text-center space-y-1">
                      <p className="text-sm font-medium text-foreground">No active API keys yet</p>
                      <p className="text-xs text-muted-foreground">
                        Create a key above to connect your MCP client.
                      </p>
                    </div>
                  ) : (
                    activeTokens.map((t) => (
                      <div
                        key={t._id}
                        className="group relative px-4 sm:px-5 py-3 hover:bg-muted/35 transition-colors duration-150"
                      >
                        {/* Mobile Layout (< md) */}
                        <div className="flex md:hidden items-center justify-between gap-3">
                          <div className="flex items-center gap-3 min-w-0">

                            <div className="min-w-0">
                              <div className="text-sm font-medium text-foreground truncate">
                                {t.name}
                              </div>
                              <div className="text-[11px] text-muted-foreground">
                                {t.lastUsedAt
                                  ? `Used ${formatDistanceToNow(t.lastUsedAt, { addSuffix: true })}`
                                  : `Created ${formatDistanceToNow(t.createdAt, { addSuffix: true })}`}
                              </div>
                            </div>
                          </div>

                          <DeleteConfirmPopover
                            title="Revoke API key?"
                            description={
                              <>
                                Clients using <strong className="text-foreground">{t.name}</strong> will immediately lose access.
                              </>
                            }
                            confirmText="Revoke Key"
                            pendingText="Revoking…"
                            isDeleting={revokingId === t._id}
                            onConfirm={() => handleRevoke(t._id)}
                            side="top"
                            align="end"
                          >
                            <ColoredButton
                              type="button"
                              color="rose"
                              size="icon"
                              disabled={revokingId === t._id}
                              aria-label={`Revoke key ${t.name}`}
                              title="Revoke key"
                            >
                              <TrashDuo className="size-4" />
                            </ColoredButton>
                          </DeleteConfirmPopover>
                        </div>

                        {/* Desktop Table Row (>= md) */}
                        <div className="hidden md:grid grid-cols-12 gap-4 items-center">
                          <div className="col-span-5 flex items-center gap-3 min-w-0">
                            <span className="text-sm font-medium text-foreground truncate tracking-tight">
                              {t.name}
                            </span>
                          </div>

                          <div className="col-span-3 text-xs text-muted-foreground truncate">
                            {formatDistanceToNow(t.createdAt, { addSuffix: true })}
                          </div>

                          <div className="col-span-3 text-xs text-muted-foreground truncate">
                            {t.lastUsedAt
                              ? formatDistanceToNow(t.lastUsedAt, { addSuffix: true })
                              : 'Never'}
                          </div>

                          <div className="col-span-1 flex items-center justify-end">
                            <DeleteConfirmPopover
                              title="Revoke API key?"
                              description={
                                <>
                                  Clients using <strong className="text-foreground">{t.name}</strong> will immediately lose access.
                                </>
                              }
                              confirmText="Revoke Key"
                              pendingText="Revoking…"
                              isDeleting={revokingId === t._id}
                              onConfirm={() => handleRevoke(t._id)}
                              side="top"
                              align="end"
                            >
                              <ColoredButton
                                type="button"
                                color="rose"
                                size="icon"
                                disabled={revokingId === t._id}
                                aria-label={`Revoke key ${t.name}`}
                                title="Revoke key"
                              >
                                <TrashDuo className="size-4" />
                              </ColoredButton>
                            </DeleteConfirmPopover>
                          </div>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>
            </section>

         
        </div>
      </main>
    </div>
  );
}

'use client';

import React, { useState } from 'react';
import { useQuery, useMutation } from 'convex/react';
import { api } from '../../../convex/_generated/api';
import { Id } from '../../../convex/_generated/dataModel';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Check, Copy, KeyRound, Loader2, Plus, Terminal, Trash2 } from 'lucide-react';
import { toast } from 'sonner';

interface Props {
  userId: Id<'users'>;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export default function McpTokensDialog({ userId, open, onOpenChange }: Props) {
  const [keyName, setKeyName] = useState('');
  const [creating, setCreating] = useState(false);
  const [newToken, setNewToken] = useState<string | null>(null);
  const [copiedKey, setCopiedKey] = useState(false);
  const [copiedConfig, setCopiedConfig] = useState(false);
  const [revokingId, setRevokingId] = useState<string | null>(null);

  const tokens = useQuery(api.mcpTokens.listTokens, open ? { userId } : 'skip');
  const createToken = useMutation(api.mcpTokens.createToken);
  const revokeToken = useMutation(api.mcpTokens.revokeToken);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (creating) return;
    setCreating(true);
    try {
      const result = await createToken({
        userId,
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
      await revokeToken({ userId, tokenId });
      toast.success('API key revoked');
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Failed to revoke API key');
    } finally {
      setRevokingId(null);
    }
  };

  const copyText = async (text: string, type: 'key' | 'config') => {
    await navigator.clipboard.writeText(text);
    if (type === 'key') {
      setCopiedKey(true);
      setTimeout(() => setCopiedKey(false), 2000);
    } else {
      setCopiedConfig(true);
      setTimeout(() => setCopiedConfig(false), 2000);
    }
    toast.success('Copied to clipboard');
  };

  const snippetConfig = JSON.stringify(
    {
      mcpServers: {
        resumely: {
          command: 'npx',
          args: ['-y', 'resumely-mcp-server'],
          env: {
            RESUMELY_API_KEY: newToken ?? 'rsm_live_YOUR_API_KEY',
          },
        },
      },
    },
    null,
    2
  );

  const activeTokens = (tokens ?? []).filter((t) => !t.revokedAt);
  const revokedTokens = (tokens ?? []).filter((t) => t.revokedAt);

  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        if (!next) setNewToken(null);
        onOpenChange(next);
      }}
    >
      <DialogContent className="sm:max-w-lg max-h-[85vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-base">
            <Terminal className="size-4 text-primary" />
            <span>Terminal &amp; MCP API Keys</span>
          </DialogTitle>
          <DialogDescription className="text-xs">
            Connect Claude Code, Claude Desktop, or Cursor to manage your Resumely jobs and resumes from your terminal.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-5 pt-1">
          {/* Create new key */}
          <form onSubmit={handleCreate} className="flex items-center gap-2">
            <Input
              value={keyName}
              onChange={(e) => setKeyName(e.target.value)}
              placeholder="Key name (e.g. MacBook Claude Code)"
              maxLength={64}
              className="h-9 text-xs"
            />
            <Button type="submit" size="sm" disabled={creating} className="h-9 shrink-0 gap-1.5">
              {creating ? <Loader2 className="size-3.5 animate-spin" /> : <Plus className="size-3.5" />}
              <span>Generate Key</span>
            </Button>
          </form>

          {/* One-time token display */}
          {newToken && (
            <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/5 p-3.5 space-y-3">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-semibold text-emerald-600 dark:text-emerald-400">
                  Save your new API key — it won&apos;t be shown again
                </span>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  className="h-7 px-2 text-[11px] gap-1"
                  onClick={() => copyText(newToken, 'key')}
                >
                  {copiedKey ? <Check className="size-3" /> : <Copy className="size-3" />}
                  <span>{copiedKey ? 'Copied' : 'Copy Key'}</span>
                </Button>
              </div>
              <code className="block w-full rounded-lg bg-background/90 border border-border/60 px-2.5 py-2 text-[11px] font-mono break-all select-all">
                {newToken}
              </code>

              <div className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-medium text-muted-foreground">
                    MCP Client Config (Claude / Cursor)
                  </span>
                  <button
                    type="button"
                    onClick={() => copyText(snippetConfig, 'config')}
                    className="inline-flex items-center gap-1 text-[11px] text-primary hover:underline cursor-pointer"
                  >
                    {copiedConfig ? <Check className="size-3" /> : <Copy className="size-3" />}
                    <span>{copiedConfig ? 'Copied' : 'Copy JSON'}</span>
                  </button>
                </div>
                <pre className="rounded-lg bg-background/90 border border-border/60 p-2.5 text-[10px] font-mono overflow-x-auto leading-relaxed">
                  {snippetConfig}
                </pre>
              </div>
            </div>
          )}

          {/* Active Keys */}
          <div className="space-y-2">
            <h4 className="text-[11px] font-mono uppercase tracking-wider text-muted-foreground">
              Active Keys ({activeTokens.length})
            </h4>

            {tokens === undefined ? (
              <div className="flex items-center justify-center py-6 text-muted-foreground text-xs gap-2">
                <Loader2 className="size-3.5 animate-spin" />
                <span>Loading keys...</span>
              </div>
            ) : activeTokens.length === 0 ? (
              <div className="rounded-xl border border-dashed border-border/60 p-4 text-center text-xs text-muted-foreground">
                No active API keys yet. Generate one above to connect your terminal agent.
              </div>
            ) : (
              <div className="space-y-1.5">
                {activeTokens.map((t) => (
                  <div
                    key={t._id}
                    className="flex items-center justify-between gap-3 rounded-xl border border-border/60 bg-muted/20 px-3 py-2.5"
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <div className="size-7 rounded-lg bg-primary/10 text-primary flex items-center justify-center shrink-0">
                        <KeyRound className="size-3.5" />
                      </div>
                      <div className="min-w-0">
                        <div className="text-xs font-medium truncate">{t.name}</div>
                        <div className="text-[10px] font-mono text-muted-foreground flex items-center gap-2">
                          <span>{t.tokenPrefix}</span>
                          <span>•</span>
                          <span>
                            {t.lastUsedAt
                              ? `Used ${new Date(t.lastUsedAt).toLocaleDateString()}`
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
                      className="h-7 px-2 text-xs text-muted-foreground hover:text-destructive hover:bg-destructive/10 shrink-0"
                    >
                      {revokingId === t._id ? (
                        <Loader2 className="size-3.5 animate-spin" />
                      ) : (
                        <Trash2 className="size-3.5" />
                      )}
                      <span className="ml-1">Revoke</span>
                    </Button>
                  </div>
                ))}
              </div>
            )}
          </div>

          {revokedTokens.length > 0 && (
            <div className="space-y-1.5 pt-1">
              <h4 className="text-[11px] font-mono uppercase tracking-wider text-muted-foreground/60">
                Revoked ({revokedTokens.length})
              </h4>
              <div className="space-y-1">
                {revokedTokens.slice(0, 3).map((t) => (
                  <div
                    key={t._id}
                    className="flex items-center justify-between rounded-lg border border-border/40 px-3 py-1.5 text-[11px] text-muted-foreground/60"
                  >
                    <span className="truncate">{t.name}</span>
                    <span className="font-mono">{t.tokenPrefix}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}

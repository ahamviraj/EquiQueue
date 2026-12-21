'use client';

import React, { useEffect, useRef, useState } from 'react';
import { AlertTriangle, MessageSquare, Send, Sparkles } from 'lucide-react';
import type { ChatMessage, TeamMember } from '@/types/workload';

export interface RoomChatProps {
  messages: ChatMessage[];
  activeMember: TeamMember;
  onSendMessage: (text: string) => void;
}

function formatMessageTime(timestamp: string): string {
  try {
    const date = new Date(timestamp);
    if (Number.isNaN(date.getTime())) {
      return '';
    }
    return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  } catch {
    return '';
  }
}

export default function RoomChat({
  messages,
  activeMember,
  onSendMessage,
}: RoomChatProps) {
  const [draft, setDraft] = useState<string>('');
  const feedEndRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    feedEndRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }, [messages.length]);

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    const trimmed = draft.trim();
    if (!trimmed) {
      return;
    }
    onSendMessage(trimmed);
    setDraft('');
  };

  return (
    <section
      aria-label="Room chat and AI alerts"
      className="bg-[var(--card)] rounded-3xl border border-[var(--border-hairline)] shadow-sm p-5"
    >
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-[var(--border-hairline)]">
        <div className="flex items-center gap-2">
          <MessageSquare className="w-4 h-4 text-[var(--accent-soft-fg)]" />
          <h3 className="font-display text-base font-bold tracking-tight text-[var(--fg)]">
            Room Chat &amp; AI Alerts
          </h3>
          <span className="text-xs font-semibold tabular-nums px-2 py-0.5 rounded-full bg-[var(--sunken)] text-[var(--muted)]">
            {messages.length}
          </span>
        </div>

        <span className="text-xs text-[var(--muted)]">
          Posting as <span className="font-semibold text-[var(--fg)]">{activeMember.name}</span>
        </span>
      </div>

      {/* Scrollable Feed */}
      <div className="mt-3 max-h-64 overflow-y-auto space-y-2.5 pr-1">
        {messages.length === 0 ? (
          <div className="rounded-xl border border-dashed border-[var(--border-hairline)] bg-[var(--sunken)]/70 px-4 py-6 text-center text-sm text-[var(--muted)]">
            No messages yet. Share a quick update or trigger a fairness rebalance.
          </div>
        ) : (
          messages.map((msg) => {
            const timeLabel = formatMessageTime(msg.timestamp);

            if (msg.type === 'ai_alert') {
              return (
                <div
                  key={msg.id}
                  className="animate-slide-up rounded-xl border bg-rose-500/15 border-rose-500/30 text-[var(--fg)] px-3.5 py-2.5"
                >
                  <div className="flex items-center justify-between gap-2 mb-1">
                    <div className="flex items-center gap-1.5">
                      <span className="inline-flex items-center gap-1 text-[11px] font-semibold px-2 py-0.5 rounded-full bg-rose-500/15 text-[var(--status-rose)] border border-rose-500/30">
                        <AlertTriangle className="w-3 h-3" />
                        AI Alert
                      </span>
                      <span className="text-xs font-semibold text-[var(--status-rose)]">
                        {msg.senderName}
                      </span>
                    </div>
                    {timeLabel && (
                      <span className="text-[11px] tabular-nums text-[var(--status-rose)]/80">
                        {timeLabel}
                      </span>
                    )}
                  </div>
                  <p className="text-sm leading-relaxed">{msg.text}</p>
                </div>
              );
            }

            if (msg.type === 'rebalance_notice') {
              return (
                <div
                  key={msg.id}
                  className="animate-slide-up rounded-xl border bg-[var(--accent-soft)]/70 border-[var(--accent)]/25 text-[var(--fg)] px-3.5 py-2.5"
                >
                  <div className="flex items-center justify-between gap-2 mb-1">
                    <div className="flex items-center gap-1.5">
                      <span className="inline-flex items-center gap-1 text-[11px] font-semibold px-2 py-0.5 rounded-full bg-emerald-500/15 text-[var(--status-emerald)] border border-emerald-500/30">
                        <Sparkles className="w-3 h-3 text-[var(--status-emerald)]" />
                        AI Coach
                      </span>
                      <span className="text-xs font-semibold text-[var(--fg)]">
                        {msg.senderName}
                      </span>
                    </div>
                    {timeLabel && (
                      <span className="text-[11px] tabular-nums text-[var(--muted)]">
                        {timeLabel}
                      </span>
                    )}
                  </div>
                  <p className="text-sm leading-relaxed">{msg.text}</p>
                </div>
              );
            }

            return (
              <div
                key={msg.id}
                className="animate-slide-up rounded-xl border bg-[var(--sunken)] border-[var(--border-hairline)] text-[var(--fg)] px-3.5 py-2.5"
              >
                <div className="flex items-center justify-between gap-2 mb-1">
                  <span className="text-xs font-semibold text-[var(--fg)]">
                    {msg.senderName}
                  </span>
                  {timeLabel && (
                    <span className="text-[11px] tabular-nums text-[var(--muted)]">
                      {timeLabel}
                    </span>
                  )}
                </div>
                <p className="text-sm leading-relaxed">{msg.text}</p>
              </div>
            );
          })
        )}
        <div ref={feedEndRef} />
      </div>

      {/* Inline Message Form */}
      <form onSubmit={handleSubmit} className="mt-3 pt-3 border-t border-[var(--border-hairline)] flex items-center gap-2">
        <label htmlFor="room-chat-input" className="sr-only">
          Message team room
        </label>
        <input
          id="room-chat-input"
          type="text"
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          placeholder={`Message room as ${activeMember.name}...`}
          className="flex-1 min-h-[40px] rounded-xl border border-[var(--border-hairline)] bg-[var(--sunken)] px-3.5 py-2 text-sm text-[var(--fg)] placeholder:text-[var(--muted)] focus:bg-[var(--card)] focus:outline-none focus:ring-2 focus:ring-[var(--accent)]/40"
        />
        <button
          type="submit"
          disabled={!draft.trim()}
          className="inline-flex items-center justify-center gap-1.5 min-h-[40px] px-4 py-2 text-sm font-semibold rounded-xl bg-[var(--btn)] hover:bg-[var(--btn)] text-white disabled:opacity-45 disabled:cursor-not-allowed transition-colors"
        >
          <Send className="w-3.5 h-3.5" />
          Send
        </button>
      </form>
    </section>
  );
}

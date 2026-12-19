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
      className="bg-white rounded-2xl border border-slate-200 shadow-sm p-5"
    >
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-100">
        <div className="flex items-center gap-2">
          <MessageSquare className="w-4 h-4 text-indigo-600" />
          <h3 className="text-base font-bold tracking-tight text-slate-900">
            Room Chat &amp; AI Alerts
          </h3>
          <span className="text-xs font-semibold tabular-nums px-2 py-0.5 rounded-full bg-slate-100 text-slate-600">
            {messages.length}
          </span>
        </div>

        <span className="text-xs text-slate-500">
          Posting as <span className="font-semibold text-slate-700">{activeMember.name}</span>
        </span>
      </div>

      {/* Scrollable Feed */}
      <div className="mt-3 max-h-64 overflow-y-auto space-y-2.5 pr-1">
        {messages.length === 0 ? (
          <div className="rounded-xl border border-dashed border-slate-200 bg-slate-50/70 px-4 py-6 text-center text-sm text-slate-500">
            No messages yet. Share a quick update or trigger a fairness rebalance.
          </div>
        ) : (
          messages.map((msg) => {
            const timeLabel = formatMessageTime(msg.timestamp);

            if (msg.type === 'ai_alert') {
              return (
                <div
                  key={msg.id}
                  className="rounded-xl border bg-rose-50 border-rose-200 text-rose-900 px-3.5 py-2.5"
                >
                  <div className="flex items-center justify-between gap-2 mb-1">
                    <div className="flex items-center gap-1.5">
                      <span className="inline-flex items-center gap-1 text-[11px] font-semibold px-2 py-0.5 rounded-full bg-rose-100 text-rose-800 border border-rose-200">
                        <AlertTriangle className="w-3 h-3" />
                        AI Alert
                      </span>
                      <span className="text-xs font-semibold text-rose-900">
                        {msg.senderName}
                      </span>
                    </div>
                    {timeLabel && (
                      <span className="text-[11px] tabular-nums text-rose-700/80">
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
                  className="rounded-xl border bg-indigo-50 border-indigo-200 text-indigo-950 px-3.5 py-2.5"
                >
                  <div className="flex items-center justify-between gap-2 mb-1">
                    <div className="flex items-center gap-1.5">
                      <span className="inline-flex items-center gap-1 text-[11px] font-semibold px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-800 border border-emerald-200">
                        <Sparkles className="w-3 h-3 text-indigo-600" />
                        AI Coach
                      </span>
                      <span className="text-xs font-semibold text-indigo-950">
                        {msg.senderName}
                      </span>
                    </div>
                    {timeLabel && (
                      <span className="text-[11px] tabular-nums text-indigo-700/80">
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
                className="rounded-xl border bg-slate-50 border-slate-200 text-slate-800 px-3.5 py-2.5"
              >
                <div className="flex items-center justify-between gap-2 mb-1">
                  <span className="text-xs font-semibold text-slate-900">
                    {msg.senderName}
                  </span>
                  {timeLabel && (
                    <span className="text-[11px] tabular-nums text-slate-500">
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
      <form onSubmit={handleSubmit} className="mt-3 pt-3 border-t border-slate-100 flex items-center gap-2">
        <label htmlFor="room-chat-input" className="sr-only">
          Message team room
        </label>
        <input
          id="room-chat-input"
          type="text"
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          placeholder={`Message room as ${activeMember.name}...`}
          className="flex-1 min-h-[40px] rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500"
        />
        <button
          type="submit"
          disabled={!draft.trim()}
          className="inline-flex items-center justify-center gap-1.5 min-h-[40px] px-4 py-2 text-sm font-semibold rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white disabled:opacity-45 disabled:cursor-not-allowed transition-colors"
        >
          <Send className="w-3.5 h-3.5" />
          Send
        </button>
      </form>
    </section>
  );
}

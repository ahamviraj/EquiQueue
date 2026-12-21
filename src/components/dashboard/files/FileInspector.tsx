'use client';

import { useEffect, useRef, useState } from 'react';
import { Check, CheckCircle2, Clock, Copy, FileCode2, FileSpreadsheet, FileText, FolderOpen, HardDrive, Palette, Presentation, RefreshCw, User } from 'lucide-react';
import { SYNC_META, type ProjectFile } from '@/lib/projects-data';
import { KIND_LABEL, type ExplorerFile } from '@/lib/explorer-data';

const KIND_ICON: Record<ProjectFile['kind'], typeof FileText> = {
  doc: FileText,
  sheet: FileSpreadsheet,
  design: Palette,
  code: FileCode2,
  slides: Presentation,
};

interface FileInspectorProps {
  file: ExplorerFile | null;
  onMarkSynced: (fileId: string) => void;
}

export function FileInspector({ file, onMarkSynced }: FileInspectorProps) {
  const [copied, setCopied] = useState(false);
  const copyTimerRef = useRef<number | null>(null);

  useEffect(() => {
    setCopied(false);
  }, [file?.id]);

  useEffect(() => {
    return () => {
      if (copyTimerRef.current !== null) {
        window.clearTimeout(copyTimerRef.current);
      }
    };
  }, []);

  if (!file) {
    return (
      <aside className="flex min-h-[320px] flex-col items-center justify-center rounded-3xl border border-[var(--border-hairline)] bg-[var(--card)] p-6 text-center">
        <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[var(--sunken,var(--card-2))] text-[var(--muted)]">
          <FolderOpen className="h-6 w-6" aria-hidden="true" />
        </span>
        <p className="mt-3 font-display text-sm font-bold text-[var(--fg)]">No file selected</p>
        <p className="mt-1 text-xs text-[var(--muted)]">
          Click any file in the list to inspect its simulated server metadata and preview its content.
        </p>
      </aside>
    );
  }

  const Icon = KIND_ICON[file.kind];
  const syncMeta = SYNC_META[file.status];

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(file.content);
      setCopied(true);
      if (copyTimerRef.current !== null) {
        window.clearTimeout(copyTimerRef.current);
      }
      copyTimerRef.current = window.setTimeout(() => {
        copyTimerRef.current = null;
        setCopied(false);
      }, 1800);
    } catch {
      setCopied(false);
    }
  };

  return (
    <aside
      aria-label="File preview and metadata inspector"
      className="flex flex-col rounded-3xl border border-[var(--border-hairline)] bg-[var(--card)] p-5"
    >
      <div className="flex items-start gap-3">
        <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-[var(--brand-lime-soft)] text-[var(--brand-lime-deep)]">
          <Icon className="h-5 w-5" aria-hidden="true" />
        </span>
        <div className="min-w-0 flex-1">
          <h2 className="truncate font-display text-base font-extrabold tracking-[-0.02em] text-[var(--fg)]">
            {file.name}
          </h2>
          <p className="truncate font-mono text-xs text-[var(--muted)]">{file.path}</p>
        </div>
      </div>

      <div className="mt-4 flex flex-wrap items-center gap-2">
        <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-bold ${syncMeta.cls}`}>
          {file.status === 'syncing' ? (
            <RefreshCw className="h-3 w-3 animate-spin" aria-hidden="true" />
          ) : (
            <span className="h-1.5 w-1.5 rounded-full bg-current" aria-hidden="true" />
          )}
          {syncMeta.label}
        </span>
        <span className="rounded-full border border-[var(--border-hairline)] bg-[var(--sunken,var(--card-2))] px-2.5 py-1 text-[11px] font-semibold text-[var(--fg)]">
          {KIND_LABEL[file.kind]}
        </span>
      </div>

      <dl className="mt-4 grid grid-cols-2 gap-2.5 rounded-2xl border border-[var(--border-hairline)] bg-[var(--sunken,var(--card-2))] p-3 text-xs">
        <div className="min-w-0">
          <dt className="flex items-center gap-1 text-[var(--muted)]">
            <User className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            Owner
          </dt>
          <dd className="mt-0.5 truncate font-semibold text-[var(--fg)]">{file.owner}</dd>
        </div>
        <div className="min-w-0">
          <dt className="flex items-center gap-1 text-[var(--muted)]">
            <HardDrive className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            Size
          </dt>
          <dd className="mt-0.5 truncate font-semibold tabular-nums text-[var(--fg)]">{file.size}</dd>
        </div>
        <div className="col-span-2 min-w-0">
          <dt className="flex items-center gap-1 text-[var(--muted)]">
            <Clock className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            Last modified
          </dt>
          <dd className="mt-0.5 truncate font-semibold text-[var(--fg)]">{file.modified}</dd>
        </div>
      </dl>

      <div className="mt-4 flex-1">
        <div className="mb-1.5 flex items-center justify-between">
          <span className="text-[11px] font-bold uppercase tracking-wider text-[var(--muted)]">
            Simulated File Preview
          </span>
          <span className="text-[11px] text-[var(--muted)]">Read-only demo</span>
        </div>
        <pre className="max-h-72 overflow-auto rounded-2xl border border-[var(--border-hairline)] bg-[var(--sunken,var(--card-2))] p-3.5 font-mono text-xs leading-relaxed text-[var(--fg)] whitespace-pre-wrap break-words">
          {file.content}
        </pre>
      </div>

      <div className="mt-4 flex flex-wrap gap-2">
        <button
          type="button"
          onClick={handleCopy}
          className="inline-flex min-h-[40px] flex-1 items-center justify-center gap-1.5 rounded-full border border-[var(--border-hairline)] bg-[var(--sunken,var(--card-2))] px-4 text-xs font-bold text-[var(--fg)] transition hover:border-[var(--fg)]/30"
        >
          {copied ? <Check className="h-3.5 w-3.5 text-emerald-500" aria-hidden="true" /> : <Copy className="h-3.5 w-3.5" aria-hidden="true" />}
          {copied ? 'Copied!' : 'Copy Content'}
        </button>
        <button
          type="button"
          onClick={() => onMarkSynced(file.id)}
          disabled={file.status === 'synced'}
          className="inline-flex min-h-[40px] flex-1 items-center justify-center gap-1.5 rounded-full bg-[var(--btn)] px-4 text-xs font-bold text-white transition hover:bg-[var(--btn-hover)] disabled:opacity-45"
        >
          <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
          {file.status === 'synced' ? 'Synced' : 'Mark Synced'}
        </button>
      </div>
    </aside>
  );
}

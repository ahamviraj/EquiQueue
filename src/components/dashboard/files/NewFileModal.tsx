'use client';

import { useEffect, useRef, useState, type FormEvent } from 'react';
import { FilePlus2, X } from 'lucide-react';
import type { ProjectFile } from '@/lib/projects-data';
import { EXPLORER_FOLDERS, getDefaultFileContent, type ExplorerFile, type ExplorerFolder } from '@/lib/explorer-data';

interface NewFileModalProps {
  open: boolean;
  projects: { id: string; name: string }[];
  defaultProjectId: string;
  defaultFolder: ExplorerFolder;
  ownerName: string;
  existingFiles?: ExplorerFile[];
  onClose: () => void;
  onCreate: (file: ExplorerFile) => void;
}

const KINDS: { value: ProjectFile['kind']; label: string }[] = [
  { value: 'doc', label: 'Doc (.md / .docx)' },
  { value: 'code', label: 'Code (.ts / .json)' },
  { value: 'design', label: 'Design (.fig / tokens)' },
  { value: 'sheet', label: 'Sheet (.csv / .xlsx)' },
  { value: 'slides', label: 'Slides (.pptx)' },
];

export function NewFileModal({
  open,
  projects,
  defaultProjectId,
  defaultFolder,
  ownerName,
  existingFiles = [],
  onClose,
  onCreate,
}: NewFileModalProps) {
  const [name, setName] = useState('');
  const [projectId, setProjectId] = useState(defaultProjectId);
  const [folder, setFolder] = useState<ExplorerFolder>(defaultFolder);
  const [kind, setKind] = useState<ProjectFile['kind']>('doc');
  const [content, setContent] = useState('');
  const [error, setError] = useState('');
  const nameInputRef = useRef<HTMLInputElement | null>(null);
  const previousFocusRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    if (!open) return;
    setProjectId(defaultProjectId);
    setFolder(defaultFolder);
    setError('');
  }, [open, defaultProjectId, defaultFolder]);

  useEffect(() => {
    if (!open) return;
    previousFocusRef.current = document.activeElement as HTMLElement | null;
    const focusId = window.requestAnimationFrame(() => {
      nameInputRef.current?.focus();
    });
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.cancelAnimationFrame(focusId);
      window.removeEventListener('keydown', onKeyDown);
      previousFocusRef.current?.focus();
    };
  }, [open, onClose]);

  if (!open) return null;

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const trimmed = name.trim();
    if (!trimmed) {
      setError('Enter a filename (e.g. sprint-notes.md)');
      return;
    }
    if (trimmed.includes('/') || trimmed.includes('\\') || trimmed.includes('..')) {
      setError('Filename cannot contain "/", "\\", or "..".');
      return;
    }
    const isDuplicate = existingFiles.some(
      (f) => f.projectId === projectId && f.folder === folder && f.name.toLowerCase() === trimmed.toLowerCase()
    );
    if (isDuplicate) {
      setError(`"${trimmed}" already exists in /${folder} for this project.`);
      return;
    }
    const project = projects.find((p) => p.id === projectId) ?? projects[0];
    const finalContent = content.trim() || getDefaultFileContent(trimmed, kind, project.name);
    const bytes = Math.max(1024, new Blob([finalContent]).size);
    const sizeLabel = bytes >= 1024 * 1024 ? `${(bytes / (1024 * 1024)).toFixed(1)} MB` : `${Math.max(1, Math.round(bytes / 1024))} KB`;

    onCreate({
      id: `sim-${Date.now()}`,
      projectId: project.id,
      projectName: project.name,
      folder,
      name: trimmed,
      path: `/${project.name}/${folder}/${trimmed}`,
      kind,
      size: sizeLabel,
      sizeBytes: bytes,
      modified: 'Just now',
      modifiedMinutesAgo: 0,
      status: 'pending',
      owner: ownerName || 'You',
      content: finalContent,
    });
    setName('');
    setContent('');
    setError('');
    onClose();
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="new-file-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      className="fixed inset-0 z-[90] flex items-center justify-center bg-black/60 p-4 backdrop-blur-xs"
    >
      <div className="w-full max-w-md rounded-3xl border border-[var(--border-hairline)] bg-[var(--card)] p-5 shadow-2xl">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[var(--brand-lime-soft)] text-[var(--brand-lime-deep)]">
              <FilePlus2 className="h-4 w-4" aria-hidden="true" />
            </span>
            <h2 id="new-file-title" className="font-display text-lg font-extrabold tracking-[-0.02em] text-[var(--fg)]">
              New Simulated File
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="flex h-9 w-9 items-center justify-center rounded-full border border-[var(--border-hairline)] text-[var(--muted)] hover:text-[var(--fg)]"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-4 space-y-3.5">
          <div>
            <label htmlFor="nf-name" className="block text-xs font-bold text-[var(--fg)]">
              File name
            </label>
            <input
              ref={nameInputRef}
              id="nf-name"
              type="text"
              value={name}
              onChange={(e) => {
                setName(e.target.value);
                if (error) setError('');
              }}
              placeholder="e.g. sprint-retro.md"
              className="mt-1 w-full rounded-xl border border-[var(--border-hairline)] bg-[var(--sunken,var(--card-2))] px-3.5 py-2.5 text-sm text-[var(--fg)] placeholder:text-[var(--muted)] focus:outline-none focus:ring-2 focus:ring-[var(--brand-lime)]"
            />
            {error ? <p className="mt-1 text-xs font-semibold text-rose-500">{error}</p> : null}
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label htmlFor="nf-project" className="block text-xs font-bold text-[var(--fg)]">
                Project
              </label>
              <select
                id="nf-project"
                value={projectId}
                onChange={(e) => setProjectId(e.target.value)}
                className="mt-1 w-full rounded-xl border border-[var(--border-hairline)] bg-[var(--sunken,var(--card-2))] px-3 py-2.5 text-sm text-[var(--fg)] focus:outline-none focus:ring-2 focus:ring-[var(--brand-lime)]"
              >
                {projects.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label htmlFor="nf-folder" className="block text-xs font-bold text-[var(--fg)]">
                Folder
              </label>
              <select
                id="nf-folder"
                value={folder}
                onChange={(e) => setFolder(e.target.value as ExplorerFolder)}
                className="mt-1 w-full rounded-xl border border-[var(--border-hairline)] bg-[var(--sunken,var(--card-2))] px-3 py-2.5 text-sm text-[var(--fg)] focus:outline-none focus:ring-2 focus:ring-[var(--brand-lime)]"
              >
                {EXPLORER_FOLDERS.map((f) => (
                  <option key={f.id} value={f.id}>
                    {f.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label htmlFor="nf-kind" className="block text-xs font-bold text-[var(--fg)]">
              File kind
            </label>
            <select
              id="nf-kind"
              value={kind}
              onChange={(e) => setKind(e.target.value as ProjectFile['kind'])}
              className="mt-1 w-full rounded-xl border border-[var(--border-hairline)] bg-[var(--sunken,var(--card-2))] px-3 py-2.5 text-sm text-[var(--fg)] focus:outline-none focus:ring-2 focus:ring-[var(--brand-lime)]"
            >
              {KINDS.map((k) => (
                <option key={k.value} value={k.value}>
                  {k.label}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="nf-content" className="block text-xs font-bold text-[var(--fg)]">
              Initial content (optional)
            </label>
            <textarea
              id="nf-content"
              rows={4}
              value={content}
              onChange={(e) => setContent(e.target.value)}
              placeholder="Leave blank to auto-generate realistic template content..."
              className="mt-1 w-full rounded-xl border border-[var(--border-hairline)] bg-[var(--sunken,var(--card-2))] px-3.5 py-2.5 font-mono text-xs text-[var(--fg)] placeholder:text-[var(--muted)] focus:outline-none focus:ring-2 focus:ring-[var(--brand-lime)]"
            />
          </div>

          <div className="flex items-center justify-end gap-2 pt-1">
            <button
              type="button"
              onClick={onClose}
              className="min-h-[40px] rounded-full border border-[var(--border-hairline)] px-4 text-xs font-bold text-[var(--muted)] hover:text-[var(--fg)]"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="min-h-[40px] rounded-full bg-[var(--btn)] px-5 text-xs font-bold text-white hover:bg-[var(--btn-hover)]"
            >
              Create File
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

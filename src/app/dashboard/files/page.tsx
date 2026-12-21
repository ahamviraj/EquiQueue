'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import {
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  FileCode2,
  FilePlus2,
  FileSpreadsheet,
  FileText,
  Folder,
  FolderOpen,
  LayoutGrid,
  List,
  Palette,
  Presentation,
  RefreshCw,
  Search,
  Server,
} from 'lucide-react';
import { PageTitle } from '@/components/dashboard/parts';
import { FileInspector } from '@/components/dashboard/files/FileInspector';
import { NewFileModal } from '@/components/dashboard/files/NewFileModal';
import {
  buildInitialExplorerFiles,
  EXPLORER_FOLDERS,
  KIND_LABEL,
  sortExplorerFiles,
  type ExplorerFile,
  type ExplorerFolder,
  type SortField,
} from '@/lib/explorer-data';
import { PROJECTS, SYNC_META, type ProjectFile } from '@/lib/projects-data';
import { useRoom } from '@/lib/useRoom';

const KIND_ICON: Record<ProjectFile['kind'], typeof FileText> = {
  doc: FileText,
  sheet: FileSpreadsheet,
  design: Palette,
  code: FileCode2,
  slides: Presentation,
};

const KIND_FILTERS: ('all' | ProjectFile['kind'])[] = ['all', 'doc', 'code', 'design', 'sheet', 'slides'];
const EXPLORER_FILES_KEY = 'equiqueue-explorer-files';

function readStoredExplorerFiles(): ExplorerFile[] | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = window.localStorage.getItem(EXPLORER_FILES_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as ExplorerFile[]) : null;
  } catch {
    return null;
  }
}

function writeStoredExplorerFiles(files: ExplorerFile[]) {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(EXPLORER_FILES_KEY, JSON.stringify(files));
  } catch {
    /* ignore storage quota / restricted mode */
  }
}

export default function FilesPage() {
  const { room, activeMember } = useRoom();
  const liveTitle = room?.projectTitle?.split(/[:\u2014]|\s+-\s+/)[0].trim();

  const [files, setFiles] = useState<ExplorerFile[]>(() => buildInitialExplorerFiles());
  const hydratedRef = useRef(false);
  const syncTimerRef = useRef<number | null>(null);
  const [selectedProjectId, setSelectedProjectId] = useState<string | null>(null);
  const [selectedFolder, setSelectedFolder] = useState<ExplorerFolder | null>(null);
  const [expandedProjects, setExpandedProjects] = useState<Record<string, boolean>>({
    campuspulse: true,
    greenlab: false,
    debatehub: false,
    foodshare: false,
  });
  const [search, setSearch] = useState('');
  const [kindFilter, setKindFilter] = useState<'all' | ProjectFile['kind']>('all');
  const [sortBy, setSortBy] = useState<SortField>('modified');
  const [viewMode, setViewMode] = useState<'list' | 'grid'>('list');
  const [selectedFileId, setSelectedFileId] = useState<string>('f1');
  const [newModalOpen, setNewModalOpen] = useState(false);
  const [syncingAll, setSyncingAll] = useState(false);
  const [syncMessage, setSyncMessage] = useState('');

  // Hydrate persisted explorer files on mount and clean up sync timer on unmount
  useEffect(() => {
    const stored = readStoredExplorerFiles();
    if (stored && stored.length > 0) {
      setFiles(stored);
    }
    return () => {
      if (syncTimerRef.current !== null) {
        window.clearTimeout(syncTimerRef.current);
      }
    };
  }, []);

  // Persist explorer files to localStorage (skip initial mount commit so stored files aren't overwritten)
  useEffect(() => {
    if (!hydratedRef.current) {
      hydratedRef.current = true;
      return;
    }
    writeStoredExplorerFiles(files);
  }, [files]);

  // Keep live project name synchronized with active room title
  useEffect(() => {
    if (!liveTitle) return;
    setFiles((prev) =>
      prev.map((f) =>
        f.projectId === 'campuspulse'
          ? { ...f, projectName: liveTitle, path: `/${liveTitle}/${f.folder}/${f.name}` }
          : f
      )
    );
  }, [liveTitle]);

  const projectsList = useMemo(
    () =>
      PROJECTS.map((p) => ({
        id: p.id,
        name: p.live && liveTitle ? liveTitle : p.name,
        color: p.color,
      })),
    [liveTitle]
  );

  const filteredFiles = useMemo(() => {
    const q = search.trim().toLowerCase();
    const list = files.filter((f) => {
      if (selectedProjectId && f.projectId !== selectedProjectId) return false;
      if (selectedFolder && f.folder !== selectedFolder) return false;
      if (kindFilter !== 'all' && f.kind !== kindFilter) return false;
      if (q && !f.name.toLowerCase().includes(q) && !f.path.toLowerCase().includes(q) && !f.owner.toLowerCase().includes(q)) {
        return false;
      }
      return true;
    });
    return sortExplorerFiles(list, sortBy);
  }, [files, selectedProjectId, selectedFolder, kindFilter, search, sortBy]);

  const selectedFile = useMemo(
    () => files.find((f) => f.id === selectedFileId) ?? filteredFiles[0] ?? null,
    [files, selectedFileId, filteredFiles]
  );

  const pendingOrSyncingCount = useMemo(
    () => files.filter((f) => f.status === 'pending' || f.status === 'syncing').length,
    [files]
  );

  const activeProjectObj = projectsList.find((p) => p.id === selectedProjectId) ?? null;

  const toggleProjectExpand = (projectId: string) => {
    setExpandedProjects((prev) => ({ ...prev, [projectId]: !prev[projectId] }));
  };

  const handleSelectProject = (projectId: string) => {
    setSelectedProjectId(projectId);
    setSelectedFolder(null);
    setExpandedProjects((prev) => ({ ...prev, [projectId]: true }));
  };

  const handleSelectFolder = (projectId: string, folder: ExplorerFolder) => {
    setSelectedProjectId(projectId);
    setSelectedFolder(folder);
    setExpandedProjects((prev) => ({ ...prev, [projectId]: true }));
  };

  const handleMarkSynced = (fileId: string) => {
    setFiles((prev) =>
      prev.map((f) => (f.id === fileId ? { ...f, status: 'synced', modified: 'Just now', modifiedMinutesAgo: 0 } : f))
    );
    setSyncMessage('File marked as synced (simulated).');
  };

  const handleSyncAll = () => {
    if (syncingAll || pendingOrSyncingCount === 0) return;
    setSyncingAll(true);
    setSyncMessage('');
    setFiles((prev) =>
      prev.map((f) => (f.status === 'pending' ? { ...f, status: 'syncing' } : f))
    );
    syncTimerRef.current = window.setTimeout(() => {
      syncTimerRef.current = null;
      setFiles((prev) =>
        prev.map((f) =>
          f.status === 'pending' || f.status === 'syncing'
            ? { ...f, status: 'synced', modified: 'Just now', modifiedMinutesAgo: 0 }
            : f
        )
      );
      setSyncingAll(false);
      setSyncMessage('Pending & syncing files are now synced (simulated).');
    }, 900);
  };

  const handleCreateFile = (created: ExplorerFile) => {
    setFiles((prev) => [created, ...prev]);
    setSelectedProjectId(created.projectId);
    setSelectedFolder(created.folder);
    setExpandedProjects((prev) => ({ ...prev, [created.projectId]: true }));
    setSelectedFileId(created.id);
    setSyncMessage(`Created ${created.name} in /${created.folder} (pending sync).`);
  };

  return (
    <div className="min-w-0 space-y-5">
      <PageTitle
        title="Project File Explorer"
        sub="Simulated workspace storage — local demo data"
        right={
          <span className="inline-flex items-center gap-1.5 rounded-full border border-[var(--border-hairline)] bg-[var(--card)] px-3 py-1.5 text-xs font-semibold text-[var(--muted)]">
            <Server className="h-3.5 w-3.5 text-[var(--brand-lime-deep)]" aria-hidden="true" />
            Simulated workspace storage · {files.length} files
          </span>
        }
      />

      {/* Top Explorer Toolbar */}
      <section
        aria-label="Explorer toolbar"
        className="space-y-3 rounded-3xl border border-[var(--border-hairline)] bg-[var(--card)] p-4"
      >
        {/* Row 1: Breadcrumb + Actions */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <nav aria-label="Breadcrumb" className="flex min-w-0 flex-wrap items-center gap-1 text-xs font-semibold">
            <button
              type="button"
              onClick={() => {
                setSelectedProjectId(null);
                setSelectedFolder(null);
              }}
              className={`rounded-lg px-2 py-1 transition ${
                !selectedProjectId ? 'bg-[var(--brand-lime-soft)] font-bold text-[var(--brand-lime-deep)]' : 'text-[var(--muted)] hover:text-[var(--fg)]'
              }`}
            >
              Workspace
            </button>
            {activeProjectObj ? (
              <>
                <span className="text-[var(--muted)]">/</span>
                <button
                  type="button"
                  onClick={() => setSelectedFolder(null)}
                  className={`truncate rounded-lg px-2 py-1 transition ${
                    !selectedFolder ? 'bg-[var(--brand-lime-soft)] font-bold text-[var(--brand-lime-deep)]' : 'text-[var(--muted)] hover:text-[var(--fg)]'
                  }`}
                >
                  {activeProjectObj.name}
                </button>
              </>
            ) : null}
            {selectedFolder ? (
              <>
                <span className="text-[var(--muted)]">/</span>
                <span className="rounded-lg bg-[var(--brand-lime-soft)] px-2 py-1 font-bold text-[var(--brand-lime-deep)]">
                  {selectedFolder}
                </span>
              </>
            ) : null}
          </nav>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setNewModalOpen(true)}
              className="inline-flex min-h-[38px] items-center gap-1.5 rounded-full border border-[var(--border-hairline)] bg-[var(--sunken,var(--card-2))] px-3.5 text-xs font-bold text-[var(--fg)] transition hover:border-[var(--fg)]/30"
            >
              <FilePlus2 className="h-3.5 w-3.5" aria-hidden="true" />
              + New File
            </button>
            <button
              type="button"
              onClick={handleSyncAll}
              disabled={syncingAll || pendingOrSyncingCount === 0}
              className="inline-flex min-h-[38px] items-center gap-1.5 rounded-full bg-[var(--btn)] px-4 text-xs font-bold text-white transition hover:bg-[var(--btn-hover)] disabled:opacity-45"
            >
              <RefreshCw className={`h-3.5 w-3.5 ${syncingAll ? 'animate-spin' : ''}`} aria-hidden="true" />
              {syncingAll ? 'Syncing…' : pendingOrSyncingCount > 0 ? `Sync All (${pendingOrSyncingCount})` : 'All Synced'}
            </button>
          </div>
        </div>

        {/* Row 2: Search, Kind Pills, Sort & View Toggle */}
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <div className="relative min-w-0 max-w-md flex-1">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--muted)]" aria-hidden="true" />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search filename, path, or owner…"
              aria-label="Search files"
              className="w-full rounded-full border border-[var(--border-hairline)] bg-[var(--sunken,var(--card-2))] py-2 pl-9 pr-4 text-xs text-[var(--fg)] placeholder:text-[var(--muted)] focus:outline-none focus:ring-2 focus:ring-[var(--brand-lime)]"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div role="group" aria-label="Filter by file kind" className="flex flex-wrap items-center gap-1">
              {KIND_FILTERS.map((kind) => {
                const active = kindFilter === kind;
                return (
                  <button
                    key={kind}
                    type="button"
                    onClick={() => setKindFilter(kind)}
                    className={`rounded-full px-3 py-1.5 text-[11px] font-bold transition ${
                      active
                        ? 'bg-[var(--brand-lime-soft)] text-[var(--brand-lime-deep)]'
                        : 'border border-[var(--border-hairline)] bg-[var(--sunken,var(--card-2))] text-[var(--muted)] hover:text-[var(--fg)]'
                    }`}
                  >
                    {kind === 'all' ? 'All' : KIND_LABEL[kind]}
                  </button>
                );
              })}
            </div>

            <div className="flex items-center gap-2">
              <label htmlFor="sort-files" className="sr-only">
                Sort files
              </label>
              <select
                id="sort-files"
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as SortField)}
                className="rounded-full border border-[var(--border-hairline)] bg-[var(--sunken,var(--card-2))] px-3 py-1.5 text-xs font-semibold text-[var(--fg)] focus:outline-none focus:ring-2 focus:ring-[var(--brand-lime)]"
              >
                <option value="modified">Sort: Modified</option>
                <option value="name">Sort: Name</option>
                <option value="size">Sort: Size</option>
              </select>

              <div className="inline-flex rounded-full border border-[var(--border-hairline)] bg-[var(--sunken,var(--card-2))] p-0.5">
                <button
                  type="button"
                  onClick={() => setViewMode('list')}
                  aria-label="List view"
                  aria-pressed={viewMode === 'list'}
                  className={`rounded-full p-1.5 transition ${
                    viewMode === 'list' ? 'bg-[var(--card)] text-[var(--fg)] shadow-xs' : 'text-[var(--muted)] hover:text-[var(--fg)]'
                  }`}
                >
                  <List className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={() => setViewMode('grid')}
                  aria-label="Grid view"
                  aria-pressed={viewMode === 'grid'}
                  className={`rounded-full p-1.5 transition ${
                    viewMode === 'grid' ? 'bg-[var(--card)] text-[var(--fg)] shadow-xs' : 'text-[var(--muted)] hover:text-[var(--fg)]'
                  }`}
                >
                  <LayoutGrid className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              </div>
            </div>
          </div>
        </div>

        {syncMessage ? (
          <p role="status" className="flex items-center gap-1.5 text-xs font-semibold text-emerald-500">
            <CheckCircle2 className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            {syncMessage}
          </p>
        ) : null}
      </section>

      {/* Main 3-Pane Explorer */}
      <div className="grid min-w-0 gap-5 lg:grid-cols-[240px_minmax(0,1fr)_340px]">
        {/* Left Folder Tree */}
        <aside
          aria-label="Workspace folder tree"
          className="min-w-0 rounded-3xl border border-[var(--border-hairline)] bg-[var(--card)] p-4"
        >
          <button
            type="button"
            onClick={() => {
              setSelectedProjectId(null);
              setSelectedFolder(null);
            }}
            className={`flex w-full items-center justify-between gap-2 rounded-2xl px-3 py-2 text-left text-xs font-bold transition ${
              !selectedProjectId
                ? 'bg-[var(--brand-lime-soft)] text-[var(--brand-lime-deep)]'
                : 'text-[var(--fg)] hover:bg-[var(--sunken,var(--card-2))]'
            }`}
          >
            <span className="flex items-center gap-2 truncate">
              <FolderOpen className="h-4 w-4 shrink-0" aria-hidden="true" />
              Workspace Root
            </span>
            <span className="tabular-nums text-[11px] opacity-80">{files.length}</span>
          </button>

          <ul className="mt-2 space-y-1">
            {projectsList.map((project) => {
              const projectFiles = files.filter((f) => f.projectId === project.id);
              const isExpanded = !!expandedProjects[project.id];
              const isProjectSelected = selectedProjectId === project.id && !selectedFolder;

              return (
                <li key={project.id} className="min-w-0">
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => toggleProjectExpand(project.id)}
                      aria-label={`${isExpanded ? 'Collapse' : 'Expand'} ${project.name}`}
                      className="flex h-7 w-6 shrink-0 items-center justify-center rounded-lg text-[var(--muted)] hover:text-[var(--fg)]"
                    >
                      {isExpanded ? <ChevronDown className="h-3.5 w-3.5" /> : <ChevronRight className="h-3.5 w-3.5" />}
                    </button>
                    <button
                      type="button"
                      onClick={() => handleSelectProject(project.id)}
                      className={`flex min-w-0 flex-1 items-center justify-between gap-2 rounded-xl px-2.5 py-1.5 text-left text-xs font-semibold transition ${
                        isProjectSelected
                          ? 'bg-[var(--brand-lime-soft)] font-bold text-[var(--brand-lime-deep)]'
                          : 'text-[var(--fg)] hover:bg-[var(--sunken,var(--card-2))]'
                      }`}
                    >
                      <span className="flex min-w-0 items-center gap-2">
                        <span className="h-2 w-2 shrink-0 rounded-full" style={{ background: project.color }} aria-hidden="true" />
                        <span className="truncate">{project.name}</span>
                      </span>
                      <span className="shrink-0 tabular-nums text-[11px] text-[var(--muted)]">{projectFiles.length}</span>
                    </button>
                  </div>

                  {isExpanded ? (
                    <ul className="ml-6 mt-1 space-y-0.5 border-l border-[var(--border-hairline)] pl-2.5">
                      {EXPLORER_FOLDERS.map((folder) => {
                        const count = projectFiles.filter((f) => f.folder === folder.id).length;
                        const active = selectedProjectId === project.id && selectedFolder === folder.id;
                        return (
                          <li key={folder.id}>
                            <button
                              type="button"
                              onClick={() => handleSelectFolder(project.id, folder.id)}
                              className={`flex w-full items-center justify-between gap-2 rounded-xl px-2.5 py-1.5 text-left text-xs transition ${
                                active
                                  ? 'bg-[var(--brand-lime-soft)] font-bold text-[var(--brand-lime-deep)]'
                                  : 'text-[var(--muted)] hover:bg-[var(--sunken,var(--card-2))] hover:text-[var(--fg)]'
                              }`}
                            >
                              <span className="flex items-center gap-1.5 truncate font-mono">
                                <Folder className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                                {folder.label}
                              </span>
                              <span className="tabular-nums text-[11px]">{count}</span>
                            </button>
                          </li>
                        );
                      })}
                    </ul>
                  ) : null}
                </li>
              );
            })}
          </ul>
        </aside>

        {/* Main File List / Grid */}
        <section
          aria-label="Files list"
          className="min-w-0 rounded-3xl border border-[var(--border-hairline)] bg-[var(--card)] p-4"
        >
          <div className="mb-3 flex items-center justify-between gap-2">
            <p className="text-xs font-bold text-[var(--muted)]">
              Showing <span className="tabular-nums text-[var(--fg)]">{filteredFiles.length}</span> file
              {filteredFiles.length === 1 ? '' : 's'}
            </p>
            {(selectedProjectId || selectedFolder || kindFilter !== 'all' || search) ? (
              <button
                type="button"
                onClick={() => {
                  setSelectedProjectId(null);
                  setSelectedFolder(null);
                  setKindFilter('all');
                  setSearch('');
                }}
                className="text-xs font-bold text-[var(--brand-lime-deep)] hover:underline"
              >
                Reset filters
              </button>
            ) : null}
          </div>

          {filteredFiles.length === 0 ? (
            <div className="flex min-h-[260px] flex-col items-center justify-center rounded-2xl border border-dashed border-[var(--border-hairline)] p-6 text-center">
              <p className="font-display text-sm font-bold text-[var(--fg)]">No matching files</p>
              <p className="mt-1 text-xs text-[var(--muted)]">Try clearing your search or selecting another folder.</p>
            </div>
          ) : viewMode === 'list' ? (
            <ul className="divide-y divide-[var(--border-hairline)]">
              {filteredFiles.map((file) => {
                const Icon = KIND_ICON[file.kind];
                const meta = SYNC_META[file.status];
                const isSelected = selectedFile?.id === file.id;

                return (
                  <li key={file.id}>
                    <button
                      type="button"
                      onClick={() => setSelectedFileId(file.id)}
                      className={`flex w-full items-center gap-3 rounded-2xl px-3 py-3 text-left transition ${
                        isSelected
                          ? 'bg-[var(--brand-lime-soft)]/60 ring-1 ring-[var(--brand-lime-deep)]/40'
                          : 'hover:bg-[var(--sunken,var(--card-2))]'
                      }`}
                    >
                      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[var(--sunken,var(--card-2))] text-[var(--brand-lime-deep)]">
                        <Icon className="h-5 w-5" aria-hidden="true" />
                      </span>
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-bold text-[var(--fg)]">{file.name}</p>
                        <p className="truncate font-mono text-[11px] text-[var(--muted)]">
                          {file.path} · {file.owner}
                        </p>
                        <p className="mt-0.5 text-[11px] text-[var(--muted)] sm:hidden">
                          {file.size} · {file.modified}
                        </p>
                      </div>
                      <div className="hidden shrink-0 text-right sm:block">
                        <p className="text-xs font-semibold tabular-nums text-[var(--fg)]">{file.size}</p>
                        <p className="text-[11px] text-[var(--muted)]">{file.modified}</p>
                      </div>
                      <span className={`inline-flex shrink-0 items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-bold ${meta.cls}`}>
                        {file.status === 'syncing' ? (
                          <RefreshCw className="h-3 w-3 animate-spin" aria-hidden="true" />
                        ) : (
                          <span className="h-1.5 w-1.5 rounded-full bg-current" aria-hidden="true" />
                        )}
                        {meta.label}
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>
          ) : (
            <div className="grid gap-3 sm:grid-cols-2">
              {filteredFiles.map((file) => {
                const Icon = KIND_ICON[file.kind];
                const meta = SYNC_META[file.status];
                const isSelected = selectedFile?.id === file.id;

                return (
                  <button
                    key={file.id}
                    type="button"
                    onClick={() => setSelectedFileId(file.id)}
                    className={`flex min-w-0 flex-col justify-between rounded-2xl border p-4 text-left transition ${
                      isSelected
                        ? 'border-[var(--brand-lime-deep)]/50 bg-[var(--brand-lime-soft)]/50'
                        : 'border-[var(--border-hairline)] bg-[var(--sunken,var(--card-2))] hover:border-[var(--fg)]/25'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[var(--card)] text-[var(--brand-lime-deep)]">
                        <Icon className="h-5 w-5" aria-hidden="true" />
                      </span>
                      <span className={`inline-flex shrink-0 items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-bold ${meta.cls}`}>
                        {meta.label}
                      </span>
                    </div>
                    <div className="mt-3 min-w-0">
                      <p className="truncate text-sm font-bold text-[var(--fg)]">{file.name}</p>
                      <p className="truncate font-mono text-[11px] text-[var(--muted)]">{file.path}</p>
                    </div>
                    <div className="mt-3 flex items-center justify-between gap-2 text-[11px] text-[var(--muted)]">
                      <span className="truncate">{file.owner}</span>
                      <span className="shrink-0 tabular-nums">
                        {file.size} · {file.modified}
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </section>

        {/* Right File Inspector / Preview Panel */}
        <FileInspector file={selectedFile} onMarkSynced={handleMarkSynced} />
      </div>

      <NewFileModal
        open={newModalOpen}
        projects={projectsList}
        defaultProjectId={selectedProjectId ?? projectsList[0].id}
        defaultFolder={selectedFolder ?? 'docs'}
        ownerName={activeMember?.name ?? 'You'}
        existingFiles={files}
        onClose={() => setNewModalOpen(false)}
        onCreate={handleCreateFile}
      />
    </div>
  );
}

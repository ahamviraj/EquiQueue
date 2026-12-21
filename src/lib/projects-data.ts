/** Sample project data for the dashboard. Fictional demo content. */
export type SyncStatus = 'synced' | 'syncing' | 'pending' | 'conflict' | 'offline';

export interface ProjectFile { id: string; name: string; kind: 'doc' | 'sheet' | 'design' | 'code' | 'slides'; size: string; modified: string; status: SyncStatus; }
export interface Project { id: string; name: string; summary: string; color: string; due: string; progress: number; members: number; live?: boolean; files: ProjectFile[]; defaultNotes: string; }

export const PROJECTS: Project[] = [
  {
    id: 'campuspulse', name: 'CampusPulse', summary: 'Study space & lab finder for student groups', color: '#6366F1', due: '2026-12-23', progress: 0, members: 4, live: true,
    files: [
      { id: 'f1', name: 'Project-Charter.docx', kind: 'doc', size: '84 KB', modified: '2 h ago', status: 'synced' },
      { id: 'f2', name: 'Wireframes-v3.fig', kind: 'design', size: '6.2 MB', modified: '35 min ago', status: 'syncing' },
      { id: 'f3', name: 'Room-Availability.xlsx', kind: 'sheet', size: '212 KB', modified: 'Yesterday', status: 'conflict' },
      { id: 'f4', name: 'Pitch-Deck.pptx', kind: 'slides', size: '12.4 MB', modified: '3 days ago', status: 'pending' },
    ],
    defaultNotes: 'Demo goals\n- Ship the room card filter UI\n- Keyboard-navigable map pins\n- Accessibility pass before Friday\n\nOpen question: should seat availability refresh every 30s or 60s?',
  },
  {
    id: 'greenlab', name: 'GreenLab Report', summary: 'Chemistry lab write-up with shared data tables', color: '#10B981', due: '2027-01-08', progress: 46, members: 3,
    files: [
      { id: 'g1', name: 'Lab-Data.xlsx', kind: 'sheet', size: '540 KB', modified: '1 h ago', status: 'synced' },
      { id: 'g2', name: 'Report-Draft.docx', kind: 'doc', size: '1.1 MB', modified: '5 h ago', status: 'synced' },
      { id: 'g3', name: 'Graphs.zip', kind: 'design', size: '9.8 MB', modified: 'Yesterday', status: 'offline' },
    ],
    defaultNotes: 'Collect titration runs 4–6.\nAsk the teacher about error-bar format.',
  },
  {
    id: 'debatehub', name: 'DebateHub', summary: 'Argument map tool for the school debate club', color: '#F59E0B', due: '2027-01-15', progress: 22, members: 5,
    files: [
      { id: 'd1', name: 'Argument-Map.fig', kind: 'design', size: '3.4 MB', modified: '4 days ago', status: 'synced' },
      { id: 'd2', name: 'api-spec.md', kind: 'code', size: '18 KB', modified: '2 days ago', status: 'pending' },
    ],
    defaultNotes: 'Need 3 volunteers for user testing.',
  },
  {
    id: 'foodshare', name: 'FoodShare', summary: 'Community fridge map and pickup scheduler', color: '#F43F5E', due: '2027-02-02', progress: 8, members: 4,
    files: [{ id: 'h1', name: 'Research-Notes.docx', kind: 'doc', size: '64 KB', modified: '1 week ago', status: 'synced' }],
    defaultNotes: '',
  },
];

export const SYNC_META: Record<SyncStatus, { label: string; cls: string }> = {
  synced: { label: 'Synced', cls: 'bg-emerald-500/15 text-[var(--status-emerald)]' },
  syncing: { label: 'Syncing…', cls: 'bg-[var(--brand-lime-soft)] text-[var(--brand-lime-deep)]' },
  pending: { label: 'Pending', cls: 'bg-amber-500/15 text-[var(--status-amber)]' },
  conflict: { label: 'Conflict', cls: 'bg-rose-500/15 text-[var(--status-rose)]' },
  offline: { label: 'Offline', cls: 'bg-slate-500/20 text-[var(--status-neutral)]' },
};

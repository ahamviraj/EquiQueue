import { PROJECTS, type ProjectFile } from '@/lib/projects-data';

export type ExplorerFolder = 'docs' | 'src' | 'design' | 'data';

export interface ExplorerFile extends ProjectFile {
  projectId: string;
  projectName: string;
  folder: ExplorerFolder;
  path: string;
  owner: string;
  sizeBytes: number;
  modifiedMinutesAgo: number;
  content: string;
}

export const EXPLORER_FOLDERS: { id: ExplorerFolder; label: string }[] = [
  { id: 'docs', label: '/docs' },
  { id: 'src', label: '/src' },
  { id: 'design', label: '/design' },
  { id: 'data', label: '/data' },
];

export const FOLDER_FOR_KIND: Record<ProjectFile['kind'], ExplorerFolder> = {
  doc: 'docs',
  slides: 'docs',
  code: 'src',
  design: 'design',
  sheet: 'data',
};

export function parseSizeBytes(size: string): number {
  const match = size.trim().match(/^([\d.]+)\s*(B|KB|MB|GB)$/i);
  if (!match) return 0;
  const val = parseFloat(match[1]);
  const unit = match[2].toUpperCase();
  if (unit === 'GB') return Math.round(val * 1024 * 1024 * 1024);
  if (unit === 'MB') return Math.round(val * 1024 * 1024);
  if (unit === 'KB') return Math.round(val * 1024);
  return Math.round(val);
}

export function parseModifiedMinutes(modified: string): number {
  const m = modified.toLowerCase();
  if (m.includes('just now')) return 0;
  const parsed = parseInt(m, 10);
  const num = Number.isNaN(parsed) ? 1 : parsed;
  if (m.includes('min')) return num;
  if (/\bh(r|ours?)?\s+ago\b/.test(m)) return num * 60;
  if (m.includes('yesterday')) return 24 * 60;
  if (m.includes('day')) return num * 24 * 60;
  if (m.includes('week')) return num * 7 * 24 * 60;
  return 9999;
}

const SIMULATED_CONTENT: Record<string, { owner: string; content: string }> = {
  f1: {
    owner: 'Maya Lin',
    content: `# CampusPulse — Project Charter

## 1. Mission
Help student project teams find quiet study rooms, open lab benches, and accessible group tables in under 15 seconds.

## 2. Scope & Milestones
- Week 1: Room availability feed & capacity badges
- Week 2: Keyboard-navigable campus floorplan pins
- Week 3: WCAG AA contrast & screen-reader pass

## 3. Team Norms
- Focus Mode: 1 active task per member
- Async standup check-in before 10:00 AM`,
  },
  f2: {
    owner: 'Leo Vance',
    content: `// Wireframes-v3.fig — Design Spec Notes
Frame: CampusPulse / Dashboard / RoomFinder (1440x900)
Grid: 12-col, 24px gutter, 16px mobile margin

Components:
1. LiveCapacityPill: Emerald (<75%), Amber (75-95%), Rose (>95%)
2. FloorplanPin: 44x44px hit target, focus-visible 2px lime ring
3. QuickFilterBar: Building | Quiet Zone | Outlets | Whiteboard

Open review comment (@Samira):
"Check contrast on secondary room metadata in dark mode."`,
  },
  f3: {
    owner: 'Samira Patel',
    content: `building,room,seats_total,seats_free,noise_level,has_whiteboard,updated_at
Engineering Hall,E-204,12,5,Quiet,true,2026-12-21T04:45:00Z
Science Commons,S-112,8,2,Moderate,true,2026-12-21T04:42:00Z
Library North,LN-3B,6,0,Silent,false,2026-12-21T04:40:00Z
Student Union,SU-108,16,9,Collaborative,true,2026-12-21T04:48:00Z`,
  },
  f4: {
    owner: 'Noah Kim',
    content: `# CampusPulse — Pitch Deck Outline (10 Slides)

Slide 1: Title — CampusPulse: Stop wandering, start studying
Slide 2: Problem — 22 mins wasted per group finding an open room
Slide 3: Solution — Live occupancy + accessibility-first floorplans
Slide 4: Live Demo — 60-second room filter & booking flow
Slide 5: Fairness Engine — EquiQueue workload split across 4 students
Slide 6: Impact — 40% faster study session kickoff in pilot`,
  },
  g1: {
    owner: 'Elena Rostova',
    content: `run_id,sample_ml,titrant_ml,ph_endpoint,temp_c,status
RUN-01,25.0,14.2,7.02,21.4,verified
RUN-02,25.0,14.4,7.05,21.5,verified
RUN-03,25.0,14.1,6.98,21.4,verified
RUN-04,25.0,14.3,7.01,21.6,pending_review`,
  },
  g2: {
    owner: 'Marcus Chen',
    content: `# GreenLab Report — Titration Analysis Draft

## Abstract
Standardized NaOH titration against 0.100 M potassium hydrogen phthalate yielded a mean equivalence volume of 14.25 mL (SD = 0.13 mL, n = 4).

## Next Steps
- Insert error-bar scatter plot from /design/Graphs.zip
- Verify sig-fig rounding in Table 2 before Friday submission`,
  },
  g3: {
    owner: 'Elena Rostova',
    content: `[Archive Manifest: Graphs.zip]
- fig1_titration_curve.svg (412 KB)
- fig2_ph_derivative.svg (388 KB)
- fig3_error_bars_ci95.png (2.1 MB)
- style_tokens.json (4 KB)

Note: Offline bundle — sync to upload latest SVG exports.`,
  },
  d1: {
    owner: 'Tariq Al-Mansoor',
    content: `// Argument-Map.fig — Node & Edge Schema
Canvas: DebateHub / Affirmative vs Rebuttal Tree
Node types:
- Claim (border: #D4F25A)
- Evidence (border: #10B981)
- Counter-Argument (border: #F43F5E)

Interaction: Double-click canvas to spawn Claim; drag port to link rebuttal.`,
  },
  d2: {
    owner: 'Priya Nair',
    content: `# DebateHub API Specification (v0.4)

GET /api/rooms/:id/arguments
Response 200:
{
  "roomId": "debate-402",
  "nodes": [
    { "id": "n1", "type": "claim", "text": "Open-source AI lowers barriers", "votes": 14 }
  ]
}

POST /api/rooms/:id/arguments
Body: { "parentId": "n1", "type": "rebuttal", "text": "..." }`,
  },
  h1: {
    owner: 'Jordan Lee',
    content: `# FoodShare — Community Fridge Field Notes

## Observations
- Peak drop-off window: 17:30–19:00 on Tue/Thu
- Most needed items: fresh produce, oat milk, sealed grab-and-go meals
- Volunteer pickup reminders should fire 45 mins before closing`,
  },
};

const EXTRA_EXPLORER_FILES: Omit<ExplorerFile, 'path' | 'sizeBytes' | 'modifiedMinutesAgo'>[] = [
  {
    id: 'cp-src-1',
    projectId: 'campuspulse',
    projectName: 'CampusPulse',
    folder: 'src',
    name: 'roomAvailability.ts',
    kind: 'code',
    size: '14 KB',
    modified: '18 min ago',
    status: 'synced',
    owner: 'Samira Patel',
    content: `export interface RoomSlot {
  id: string;
  building: string;
  seatsFree: number;
  seatsTotal: number;
  quietZone: boolean;
}

export function occupancyRatio(slot: RoomSlot): number {
  if (slot.seatsTotal <= 0) return 1;
  return (slot.seatsTotal - slot.seatsFree) / slot.seatsTotal;
}`,
  },
  {
    id: 'cp-src-2',
    projectId: 'campuspulse',
    projectName: 'CampusPulse',
    folder: 'src',
    name: 'schema.json',
    kind: 'code',
    size: '6 KB',
    modified: '4 h ago',
    status: 'pending',
    owner: 'Noah Kim',
    content: `{
  "$schema": "https://json-schema.org/draft/2020-12/schema",
  "title": "CampusPulseRoom",
  "type": "object",
  "required": ["id", "building", "seatsFree", "seatsTotal"],
  "properties": {
    "id": { "type": "string" },
    "building": { "type": "string" },
    "seatsFree": { "type": "integer", "minimum": 0 },
    "seatsTotal": { "type": "integer", "minimum": 1 }
  }
}`,
  },
  {
    id: 'gl-src-1',
    projectId: 'greenlab',
    projectName: 'GreenLab Report',
    folder: 'src',
    name: 'molarityCalc.py',
    kind: 'code',
    size: '9 KB',
    modified: '3 h ago',
    status: 'synced',
    owner: 'Marcus Chen',
    content: `def calculate_molarity(volume_naoh_ml: float, mass_khp_g: float) -> float:
    """Compute NaOH molarity from standardized KHP titration."""
    molar_mass_khp = 204.22
    moles_khp = mass_khp_g / molar_mass_khp
    volume_l = volume_naoh_ml / 1000.0
    return round(moles_khp / volume_l, 4)`,
  },
  {
    id: 'dh-data-1',
    projectId: 'debatehub',
    projectName: 'DebateHub',
    folder: 'data',
    name: 'pilot-feedback.csv',
    kind: 'sheet',
    size: '42 KB',
    modified: '1 day ago',
    status: 'synced',
    owner: 'Tariq Al-Mansoor',
    content: `tester_id,role,time_to_first_node_sec,clarity_score
T-01,Debate Captain,19,5
T-02,Novice Speaker,28,4
T-03,Judge,22,5`,
  },
  {
    id: 'fs-design-1',
    projectId: 'foodshare',
    projectName: 'FoodShare',
    folder: 'design',
    name: 'Fridge-Map-Tokens.json',
    kind: 'design',
    size: '12 KB',
    modified: '2 days ago',
    status: 'pending',
    owner: 'Jordan Lee',
    content: `{
  "pinAvailable": "#10B981",
  "pinLowStock": "#F59E0B",
  "pinNeedsPickup": "#F43F5E",
  "cardRadius": "24px"
}`,
  },
  {
    id: 'fs-src-1',
    projectId: 'foodshare',
    projectName: 'FoodShare',
    folder: 'src',
    name: 'pickupScheduler.ts',
    kind: 'code',
    size: '11 KB',
    modified: '5 days ago',
    status: 'synced',
    owner: 'Jordan Lee',
    content: `export function nextPickupWindow(hour: number): string {
  if (hour < 17) return 'Today 17:30 – 19:00';
  return 'Tomorrow 12:00 – 13:30';
}`,
  },
];

export function buildInitialExplorerFiles(liveProjectTitle?: string): ExplorerFile[] {
  const liveCleanTitle = liveProjectTitle?.split(/[:\u2014-]/)[0].trim();

  const fromProjects: ExplorerFile[] = PROJECTS.flatMap((project) => {
    const projectName = project.live && liveCleanTitle ? liveCleanTitle : project.name;
    return project.files.map((file) => {
      const folder = FOLDER_FOR_KIND[file.kind];
      const meta = SIMULATED_CONTENT[file.id] ?? {
        owner: 'Team Member',
        content: `Simulated preview for ${file.name} in ${projectName}.`,
      };
      return {
        ...file,
        projectId: project.id,
        projectName,
        folder,
        path: `/${projectName}/${folder}/${file.name}`,
        owner: meta.owner,
        sizeBytes: parseSizeBytes(file.size),
        modifiedMinutesAgo: parseModifiedMinutes(file.modified),
        content: meta.content,
      };
    });
  });

  const extras: ExplorerFile[] = EXTRA_EXPLORER_FILES.map((item) => {
    const projectName =
      item.projectId === 'campuspulse' && liveCleanTitle ? liveCleanTitle : item.projectName;
    return {
      ...item,
      projectName,
      path: `/${projectName}/${item.folder}/${item.name}`,
      sizeBytes: parseSizeBytes(item.size),
      modifiedMinutesAgo: parseModifiedMinutes(item.modified),
    };
  });

  return [...fromProjects, ...extras];
}

export function getDefaultFileContent(name: string, kind: ProjectFile['kind'], projectName: string): string {
  if (kind === 'code') {
    return `// ${name} — ${projectName}\nexport function initModule() {\n  return { status: 'ready', workspace: '${projectName}' };\n}`;
  }
  if (kind === 'sheet') {
    return `item,owner,status,hours\nTask Alpha,Maya Lin,active,2.5\nTask Beta,Samira Patel,pending,1.5`;
  }
  if (kind === 'design') {
    return `// ${name} — Design Notes\nProject: ${projectName}\nViewport: 1440x900 & 390x844\nTokens: --card, --fg, --brand-lime`;
  }
  if (kind === 'slides') {
    return `# ${name}\n\nSlide 1: ${projectName} Overview\nSlide 2: Problem & User Need\nSlide 3: Live Demo Walkthrough`;
  }
  return `# ${name.replace(/\.[^.]+$/, '')}\n\nWorkspace: ${projectName}\nCreated in simulated workspace storage.`;
}

export type SortField = 'name' | 'modified' | 'size';

export function sortExplorerFiles(files: ExplorerFile[], sortBy: SortField): ExplorerFile[] {
  return [...files].sort((a, b) => {
    if (sortBy === 'name') return a.name.localeCompare(b.name);
    if (sortBy === 'size') return b.sizeBytes - a.sizeBytes;
    return a.modifiedMinutesAgo - b.modifiedMinutesAgo;
  });
}

export const KIND_LABEL: Record<ProjectFile['kind'], string> = {
  doc: 'Doc',
  code: 'Code',
  design: 'Design',
  sheet: 'Sheet',
  slides: 'Slides',
};

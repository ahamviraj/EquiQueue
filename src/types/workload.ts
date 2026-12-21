export type TaskStatus = 'todo' | 'in_progress' | 'blocked' | 'pending_review' | 'done';

export type Complexity = 'low' | 'medium' | 'high';

export interface TeamMember {
  id: string;
  name: string;
  role: 'leader' | 'member';
  designation: string;
  weeklyFreeHours: number;
  busyDays: string[];
  score: number;
  avatarColor?: string;
  checkedIn?: boolean;
  lastCheckIn?: string;
}

export interface TaskItem {
  id: string;
  title: string;
  description: string;
  estimatedHours: number;
  complexity: Complexity;
  requiredSkill?: string;
  dueDate: string;
  assigneeId: string;
  status: TaskStatus;
  blockedReason?: string;
  locked?: boolean;
  deferred?: boolean;
  points?: number;
}

export interface RebalanceMove {
  taskId: string;
  taskTitle: string;
  estimatedHours: number;
  fromId: string;
  fromName: string;
  toId: string;
  toName: string;
}

export interface RebalanceProposal {
  id: string;
  reason: string;
  moves: RebalanceMove[];
  fairnessBefore: number;
  fairnessAfter: number;
  createdAt: string;
}

export interface ChatMessage {
  id: string;
  senderId: string;
  senderName: string;
  text: string;
  type: 'user' | 'ai_alert' | 'rebalance_notice';
  timestamp: string;
}

export interface RoomState {
  roomCode: string;
  projectTitle: string;
  projectBrief: string;
  beginDate: string;
  deadline: string;
  members: TeamMember[];
  tasks: TaskItem[];
  activeProposal: RebalanceProposal | null;
  messages: ChatMessage[];
  updatedAt: string;
}

export interface MemberUtilization {
  memberId: string;
  name: string;
  designation: string;
  assignedHours: number;
  weeklyFreeHours: number;
  utilization: number;
  isOverloaded: boolean;
  isApproachingCapacity: boolean;
}

export interface FairnessSummary {
  fairnessScore: number;
  avgUtilization: number;
  maxUtilization: number;
  overloadedCount: number;
  members: MemberUtilization[];
}

export interface ScopeShieldReport {
  totalAssignedHours: number;
  totalFreeHours: number;
  isOverScope: boolean;
  deficitHours: number;
  suggestedTrims: TaskItem[];
}

export interface ContributionReceiptRow {
  memberId: string;
  name: string;
  designation: string;
  verifiedHours: number;
  tasksDone: number;
  tasksPending: number;
  score: number;
}

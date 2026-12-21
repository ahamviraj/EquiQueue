import type {
  ContributionReceiptRow,
  FairnessSummary,
  MemberUtilization,
  RebalanceMove,
  RebalanceProposal,
  ScopeShieldReport,
  TaskItem,
  TeamMember,
} from '@/types/workload';

const ACTIVE_EXCLUDED_STATUSES = new Set(['done', 'pending_review']);
const APPROACHING_CAPACITY_THRESHOLD = 0.8;
const OVERLOAD_THRESHOLD = 1.0;

function roundToTwo(value: number): number {
  return Math.round(value * 100) / 100;
}

function safeHours(value: number): number {
  return Number.isFinite(value) && value > 0 ? value : 0;
}

function isTaskActive(task: TaskItem): boolean {
  return !ACTIVE_EXCLUDED_STATUSES.has(task.status);
}

function isTaskMovable(task: TaskItem): boolean {
  return isTaskActive(task) && !task.locked;
}

function hasSkillMatch(member: TeamMember, task: TaskItem): boolean {
  if (!task.requiredSkill) {
    return false;
  }
  return member.designation.toLowerCase().includes(task.requiredSkill.toLowerCase());
}

/**
 * Calculates utilization metrics for a single team member based on their
 * remaining active tasks (excluding 'done' and 'pending_review').
 */
export function calculateMemberUtilization(
  member: TeamMember,
  tasks: TaskItem[]
): MemberUtilization {
  const assignedHours = roundToTwo(
    tasks
      .filter((task) => task.assigneeId === member.id && isTaskActive(task))
      .reduce((sum, task) => sum + safeHours(task.estimatedHours), 0)
  );

  const freeHours = safeHours(member.weeklyFreeHours);
  let utilization = 0;
  let isOverloaded = false;

  if (freeHours <= 0) {
    if (assignedHours > 0) {
      utilization = Number((1 + assignedHours).toFixed(2));
      isOverloaded = true;
    } else {
      utilization = 0;
      isOverloaded = false;
    }
  } else {
    utilization = Number((assignedHours / freeHours).toFixed(2));
    isOverloaded = utilization > OVERLOAD_THRESHOLD;
  }

  const isApproachingCapacity = !isOverloaded && utilization >= APPROACHING_CAPACITY_THRESHOLD;

  return {
    memberId: member.id,
    name: member.name,
    designation: member.designation,
    assignedHours,
    weeklyFreeHours: freeHours,
    utilization,
    isOverloaded,
    isApproachingCapacity,
  };
}

/**
 * Computes team-wide fairness score and utilization summary.
 * Fairness = (Avg(U_i) / max(U_i)) * 100, clamped to [0, 100].
 */
export function calculateFairnessSummary(
  members: TeamMember[],
  tasks: TaskItem[]
): FairnessSummary {
  if (members.length === 0) {
    return {
      fairnessScore: 100,
      avgUtilization: 0,
      maxUtilization: 0,
      overloadedCount: 0,
      members: [],
    };
  }

  const memberUtilizations = members.map((member) =>
    calculateMemberUtilization(member, tasks)
  );

  const totalUtilization = memberUtilizations.reduce(
    (sum, item) => sum + item.utilization,
    0
  );
  const rawAvg = totalUtilization / memberUtilizations.length;
  const avgUtilization = roundToTwo(rawAvg);
  const maxUtilization = roundToTwo(
    Math.max(...memberUtilizations.map((item) => item.utilization))
  );
  const overloadedCount = memberUtilizations.filter((item) => item.isOverloaded).length;

  const fairnessScore =
    maxUtilization === 0
      ? 100
      : Math.round(Math.min(100, Math.max(0, (rawAvg / maxUtilization) * 100)));

  return {
    fairnessScore,
    avgUtilization,
    maxUtilization,
    overloadedCount,
    members: memberUtilizations,
  };
}

function simulateTaskMove(
  tasks: TaskItem[],
  taskId: string,
  newAssigneeId: string
): TaskItem[] {
  return tasks.map((task) => {
    if (task.id !== taskId) {
      return task;
    }
    return {
      ...task,
      assigneeId: newAssigneeId,
      ...(task.status === 'blocked' ? { status: 'todo' as const, blockedReason: undefined } : {}),
    };
  });
}

function findBestRecipient(
  members: TeamMember[],
  tasks: TaskItem[],
  task: TaskItem,
  excludeMemberId: string
): TeamMember | null {
  const candidates = members.filter((member) => member.id !== excludeMemberId);
  if (candidates.length === 0) {
    return null;
  }

  const scored = candidates.map((candidate) => {
    const simulatedTasks = simulateTaskMove(tasks, task.id, candidate.id);
    const utilization = calculateMemberUtilization(candidate, simulatedTasks).utilization;
    return {
      member: candidate,
      utilization,
      skillMatch: hasSkillMatch(candidate, task),
    };
  });

  scored.sort((a, b) => {
    const utilDiff = a.utilization - b.utilization;
    if (Math.abs(utilDiff) <= 0.05 && a.skillMatch !== b.skillMatch) {
      return a.skillMatch ? -1 : 1;
    }
    if (utilDiff !== 0) {
      return utilDiff;
    }
    return safeHours(b.member.weeklyFreeHours) - safeHours(a.member.weeklyFreeHours);
  });

  return scored[0]?.member ?? null;
}

/**
 * Generates a human-in-the-loop rebalance proposal without mutating inputs.
 * Only movable tasks (not done, not pending_review, not locked) are considered.
 */
export function generateRebalanceProposal(
  members: TeamMember[],
  tasks: TaskItem[],
  blockedTaskId?: string,
  reason?: string
): RebalanceProposal | null {
  if (members.length < 2) {
    return null;
  }

  const movableTasks = tasks.filter(isTaskMovable);
  if (movableTasks.length === 0) {
    return null;
  }

  let workingTasks: TaskItem[] = tasks.map((task) => ({ ...task }));
  const fairnessBefore = calculateFairnessSummary(members, workingTasks).fairnessScore;
  const memberById = new Map(members.map((member) => [member.id, member]));
  const moves: RebalanceMove[] = [];
  const movedTaskIds = new Set<string>();

  if (blockedTaskId) {
    const blockedTask = workingTasks.find(
      (task) => task.id === blockedTaskId && isTaskMovable(task)
    );
    if (blockedTask) {
      const recipient = findBestRecipient(
        members,
        workingTasks,
        blockedTask,
        blockedTask.assigneeId
      );
      if (recipient) {
        const fromMember = memberById.get(blockedTask.assigneeId);
        moves.push({
          taskId: blockedTask.id,
          taskTitle: blockedTask.title,
          estimatedHours: blockedTask.estimatedHours,
          fromId: blockedTask.assigneeId,
          fromName: fromMember?.name ?? blockedTask.assigneeId,
          toId: recipient.id,
          toName: recipient.name,
        });
        movedTaskIds.add(blockedTask.id);
        workingTasks = simulateTaskMove(workingTasks, blockedTask.id, recipient.id);
      }
    }
  }

  const maxIterations = movableTasks.length * 2;
  for (let step = 0; step < maxIterations; step += 1) {
    const currentSummary = calculateFairnessSummary(members, workingTasks);
    const sortedDonors = [...currentSummary.members].sort(
      (a, b) => b.utilization - a.utilization
    );

    let bestMove: {
      task: TaskItem;
      recipient: TeamMember;
      nextTasks: TaskItem[];
      nextSummary: FairnessSummary;
    } | null = null;

    for (const donorUtil of sortedDonors) {
      if (donorUtil.utilization <= currentSummary.avgUtilization && !donorUtil.isOverloaded) {
        continue;
      }

      const donorTasks = workingTasks.filter(
        (task) =>
          task.assigneeId === donorUtil.memberId &&
          isTaskMovable(task) &&
          !movedTaskIds.has(task.id)
      );

      for (const task of donorTasks) {
        const recipient = findBestRecipient(members, workingTasks, task, donorUtil.memberId);
        if (!recipient) {
          continue;
        }

        const nextTasks = simulateTaskMove(workingTasks, task.id, recipient.id);
        const nextSummary = calculateFairnessSummary(members, nextTasks);

        const improvesScore = nextSummary.fairnessScore > currentSummary.fairnessScore;
        const relievesOverload =
          nextSummary.fairnessScore === currentSummary.fairnessScore &&
          donorUtil.isOverloaded &&
          nextSummary.maxUtilization < currentSummary.maxUtilization;

        if (!improvesScore && !relievesOverload) {
          continue;
        }

        if (
          !bestMove ||
          nextSummary.fairnessScore > bestMove.nextSummary.fairnessScore ||
          (nextSummary.fairnessScore === bestMove.nextSummary.fairnessScore &&
            nextSummary.maxUtilization < bestMove.nextSummary.maxUtilization)
        ) {
          bestMove = {
            task,
            recipient,
            nextTasks,
            nextSummary,
          };
        }
      }

      if (bestMove) {
        break;
      }
    }

    if (!bestMove) {
      break;
    }

    const fromMember = memberById.get(bestMove.task.assigneeId);
    moves.push({
      taskId: bestMove.task.id,
      taskTitle: bestMove.task.title,
      estimatedHours: bestMove.task.estimatedHours,
      fromId: bestMove.task.assigneeId,
      fromName: fromMember?.name ?? bestMove.task.assigneeId,
      toId: bestMove.recipient.id,
      toName: bestMove.recipient.name,
    });
    movedTaskIds.add(bestMove.task.id);
    workingTasks = bestMove.nextTasks;
  }

  if (moves.length === 0) {
    return null;
  }

  const fairnessAfter = calculateFairnessSummary(members, workingTasks).fairnessScore;
  if (!blockedTaskId && fairnessAfter <= fairnessBefore) {
    return null;
  }

  const defaultReason = blockedTaskId
    ? `Reassigned blocked task and rebalanced remaining workload (${fairnessBefore}% → ${fairnessAfter}% fairness).`
    : `Relieved overloaded team capacity and improved team fairness from ${fairnessBefore}% to ${fairnessAfter}%.`;

  return {
    id: `prop-${Date.now()}`,
    reason: reason ?? defaultReason,
    moves,
    fairnessBefore,
    fairnessAfter,
    createdAt: new Date().toISOString(),
  };
}

/**
 * Immutably applies an approved RebalanceProposal to a task list.
 */
export function applyRebalanceProposal(
  tasks: TaskItem[],
  proposal: RebalanceProposal
): TaskItem[] {
  const moveTargets = new Map(
    proposal.moves.map((move) => [move.taskId, move.toId])
  );

  return tasks.map((task) => {
    const nextAssigneeId = moveTargets.get(task.id);
    if (!nextAssigneeId) {
      return task;
    }

    return {
      ...task,
      assigneeId: nextAssigneeId,
      ...(task.status === 'blocked'
        ? { status: 'todo' as const, blockedReason: undefined }
        : {}),
    };
  });
}

/**
 * Simulates a team member becoming unavailable by reassigning ONLY their active
 * unlocked tasks ('done', 'pending_review', and locked tasks are never moved)
 * to remaining members using lowest-utilization matching.
 */
export function simulateMemberUnavailable(
  members: TeamMember[],
  tasks: TaskItem[],
  unavailableMemberId: string
): RebalanceProposal | null {
  if (members.length < 2) {
    return null;
  }

  const unavailableMember = members.find((member) => member.id === unavailableMemberId);
  if (!unavailableMember) {
    return null;
  }

  const remainingMembers = members.filter((member) => member.id !== unavailableMemberId);
  if (remainingMembers.length === 0) {
    return null;
  }

  const tasksToMove = tasks
    .filter((task) => task.assigneeId === unavailableMemberId && isTaskMovable(task))
    .sort((a, b) => b.estimatedHours - a.estimatedHours);

  if (tasksToMove.length === 0) {
    return null;
  }

  let workingTasks: TaskItem[] = tasks.map((task) => ({ ...task }));
  const fairnessBefore = calculateFairnessSummary(members, workingTasks).fairnessScore;
  const moves: RebalanceMove[] = [];

  for (const task of tasksToMove) {
    const recipient = findBestRecipient(members, workingTasks, task, unavailableMemberId);
    if (!recipient) {
      continue;
    }

    moves.push({
      taskId: task.id,
      taskTitle: task.title,
      estimatedHours: task.estimatedHours,
      fromId: unavailableMember.id,
      fromName: unavailableMember.name,
      toId: recipient.id,
      toName: recipient.name,
    });
    workingTasks = simulateTaskMove(workingTasks, task.id, recipient.id);
  }

  if (moves.length === 0) {
    return null;
  }

  const fairnessAfter = calculateFairnessSummary(remainingMembers, workingTasks).fairnessScore;

  return {
    id: `prop-unavail-${Date.now()}`,
    reason: `Simulated ${unavailableMember.name} unavailable: reassigned ${moves.length} active task${moves.length === 1 ? '' : 's'} to remaining teammates (${fairnessBefore}% → ${fairnessAfter}% fairness).`,
    moves,
    fairnessBefore,
    fairnessAfter,
    createdAt: new Date().toISOString(),
  };
}

/**
 * Checks whether active remaining task hours exceed total team weekly free hours.
 * When over scope, returns the hour deficit and active low-complexity tasks sorted by hours.
 */
export function checkScopeShield(
  members: TeamMember[],
  tasks: TaskItem[]
): ScopeShieldReport {
  const activeTasks = tasks.filter(isTaskActive);
  const totalAssignedHours = roundToTwo(
    activeTasks.reduce((sum, task) => sum + safeHours(task.estimatedHours), 0)
  );
  const totalFreeHours = roundToTwo(
    members.reduce((sum, member) => sum + safeHours(member.weeklyFreeHours), 0)
  );
  const isOverScope = totalAssignedHours > totalFreeHours;
  const deficitHours = isOverScope ? roundToTwo(totalAssignedHours - totalFreeHours) : 0;

  const suggestedTrims = isOverScope
    ? activeTasks
        .filter((task) => task.complexity === 'low')
        .sort((a, b) => a.estimatedHours - b.estimatedHours)
    : [];

  return {
    totalAssignedHours,
    totalFreeHours,
    isOverScope,
    deficitHours,
    suggestedTrims,
  };
}

/**
 * Builds a per-member contribution receipt summarizing verified hours on 'done' tasks,
 * completed vs. pending task counts, and current member score.
 */
export function buildContributionReceipt(
  members: TeamMember[],
  tasks: TaskItem[]
): ContributionReceiptRow[] {
  return members.map((member) => {
    const memberTasks = tasks.filter(
      (task) => task.assigneeId === member.id && task.deferred !== true
    );
    const doneTasks = memberTasks.filter((task) => task.status === 'done');
    const verifiedHours = roundToTwo(
      doneTasks.reduce((sum, task) => sum + safeHours(task.estimatedHours), 0)
    );

    return {
      memberId: member.id,
      name: member.name,
      designation: member.designation,
      verifiedHours,
      tasksDone: doneTasks.length,
      tasksPending: memberTasks.length - doneTasks.length,
      score: member.score,
    };
  });
}

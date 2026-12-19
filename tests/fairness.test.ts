import { describe, it } from 'node:test';
import assert from 'node:assert/strict';

import {
  applyRebalanceProposal,
  calculateFairnessSummary,
  calculateMemberUtilization,
  generateRebalanceProposal,
} from '../src/lib/fairness.ts';
import { createDemoRoomState } from '../src/lib/demo-data.ts';
import type { TaskItem, TeamMember } from '../src/types/workload.ts';

function makeMember(overrides: Partial<TeamMember> = {}): TeamMember {
  return {
    id: 'm-1',
    name: 'Member One',
    role: 'member',
    designation: 'Generalist',
    weeklyFreeHours: 10,
    busyDays: [],
    score: 0,
    ...overrides,
  };
}

function makeTask(overrides: Partial<TaskItem> = {}): TaskItem {
  return {
    id: 't-1',
    title: 'Sample Task',
    description: 'Sample description',
    estimatedHours: 2,
    complexity: 'medium',
    dueDate: '2026-12-22',
    assigneeId: 'm-1',
    status: 'todo',
    ...overrides,
  };
}

describe('EquiTask Fairness Engine', () => {
  it('demo room baseline: 4 members, initial fairness 66, 1 overloaded, rebalance raises fairnessAfter to 95 with 0 overloaded', () => {
    const room = createDemoRoomState();

    assert.equal(room.members.length, 4);

    const initialSummary = calculateFairnessSummary(room.members, room.tasks);
    assert.equal(initialSummary.fairnessScore, 66);
    assert.equal(initialSummary.overloadedCount, 1);

    const proposal = generateRebalanceProposal(room.members, room.tasks);
    assert.ok(proposal, 'Expected a rebalance proposal for the demo room');
    assert.equal(proposal.fairnessBefore, 66);
    assert.equal(proposal.fairnessAfter, 95);
    assert.ok(proposal.moves.length > 0, 'Expected at least one move in the proposal');

    const updatedTasks = applyRebalanceProposal(room.tasks, proposal);
    const afterSummary = calculateFairnessSummary(room.members, updatedTasks);
    assert.equal(afterSummary.fairnessScore, 95);
    assert.equal(afterSummary.overloadedCount, 0);
  });

  it('edge case: weeklyFreeHours = 0 with assignedHours > 0 returns finite utilization and isOverloaded = true', () => {
    const member = makeMember({ id: 'm-zero', weeklyFreeHours: 0 });
    const tasks = [makeTask({ id: 't-1', assigneeId: 'm-zero', estimatedHours: 3, status: 'todo' })];

    const util = calculateMemberUtilization(member, tasks);
    assert.equal(Number.isFinite(util.utilization), true);
    assert.equal(Number.isNaN(util.utilization), false);
    assert.ok(util.utilization > 1);
    assert.equal(util.assignedHours, 3);
    assert.equal(util.isOverloaded, true);
  });

  it('edge case: weeklyFreeHours = 0 with assignedHours === 0 returns utilization = 0 and isOverloaded = false', () => {
    const member = makeMember({ id: 'm-zero-idle', weeklyFreeHours: 0 });
    const tasks = [
      makeTask({ id: 't-done', assigneeId: 'm-zero-idle', estimatedHours: 4, status: 'done' }),
      makeTask({
        id: 't-review',
        assigneeId: 'm-zero-idle',
        estimatedHours: 2,
        status: 'pending_review',
      }),
    ];

    const util = calculateMemberUtilization(member, tasks);
    assert.equal(util.assignedHours, 0);
    assert.equal(util.utilization, 0);
    assert.equal(util.isOverloaded, false);
    assert.equal(util.isApproachingCapacity, false);
  });

  it('edge case: empty members array returns fairnessScore = 100 and overloadedCount = 0', () => {
    const tasks = [makeTask({ id: 't-1', assigneeId: 'm-1', estimatedHours: 5 })];
    const summary = calculateFairnessSummary([], tasks);

    assert.equal(summary.fairnessScore, 100);
    assert.equal(summary.overloadedCount, 0);
    assert.equal(summary.avgUtilization, 0);
    assert.equal(summary.maxUtilization, 0);
    assert.deepEqual(summary.members, []);
  });

  it('edge case: empty tasks array returns fairnessScore = 100 and overloadedCount = 0', () => {
    const members = [
      makeMember({ id: 'm-1', weeklyFreeHours: 8 }),
      makeMember({ id: 'm-2', weeklyFreeHours: 6 }),
    ];
    const summary = calculateFairnessSummary(members, []);

    assert.equal(summary.fairnessScore, 100);
    assert.equal(summary.overloadedCount, 0);
    assert.equal(summary.avgUtilization, 0);
    assert.equal(summary.maxUtilization, 0);
    assert.equal(summary.members.length, 2);
  });

  it('invariant: done, pending_review, and locked tasks are NEVER moved by generateRebalanceProposal', () => {
    const members = [
      makeMember({ id: 'm-heavy', name: 'Heavy', weeklyFreeHours: 4 }),
      makeMember({ id: 'm-light', name: 'Light', weeklyFreeHours: 10 }),
    ];

    const tasks: TaskItem[] = [
      makeTask({
        id: 't-done',
        title: 'Done Task',
        assigneeId: 'm-heavy',
        estimatedHours: 4,
        status: 'done',
      }),
      makeTask({
        id: 't-review',
        title: 'Pending Review Task',
        assigneeId: 'm-heavy',
        estimatedHours: 4,
        status: 'pending_review',
      }),
      makeTask({
        id: 't-locked',
        title: 'Locked Task',
        assigneeId: 'm-heavy',
        estimatedHours: 4,
        status: 'in_progress',
        locked: true,
      }),
      makeTask({
        id: 't-movable',
        title: 'Movable Task',
        assigneeId: 'm-heavy',
        estimatedHours: 3,
        status: 'todo',
      }),
    ];

    const proposal = generateRebalanceProposal(members, tasks);
    assert.ok(proposal, 'Expected proposal to move the movable task');

    const movedIds = new Set(proposal.moves.map((move) => move.taskId));
    assert.equal(movedIds.has('t-done'), false);
    assert.equal(movedIds.has('t-review'), false);
    assert.equal(movedIds.has('t-locked'), false);
    assert.equal(movedIds.has('t-movable'), true);

    // If ONLY done, pending_review, and locked tasks exist, no proposal should be generated.
    const unmovableOnly = tasks.filter((task) => task.id !== 't-movable');
    const noProposal = generateRebalanceProposal(members, unmovableOnly);
    assert.equal(noProposal, null);
  });

  it('blocker swap: passing blockedTaskId moves it to another member, sets status to todo, clears blockedReason, and does not mutate input tasks', () => {
    const members = [
      makeMember({ id: 'm-1', name: 'Alice', weeklyFreeHours: 10 }),
      makeMember({ id: 'm-2', name: 'Bob', weeklyFreeHours: 10 }),
    ];

    const originalTasks: TaskItem[] = [
      makeTask({
        id: 't-blocked',
        title: 'Blocked Task',
        assigneeId: 'm-1',
        estimatedHours: 3,
        status: 'blocked',
        blockedReason: 'Waiting on credentials',
      }),
      makeTask({
        id: 't-other',
        title: 'Other Task',
        assigneeId: 'm-2',
        estimatedHours: 2,
        status: 'in_progress',
      }),
    ];

    const snapshot = structuredClone(originalTasks);

    const proposal = generateRebalanceProposal(members, originalTasks, 't-blocked');
    assert.ok(proposal, 'Expected proposal when blockedTaskId is provided');

    const blockedMove = proposal.moves.find((move) => move.taskId === 't-blocked');
    assert.ok(blockedMove, 'Expected blocked task to be included in proposal moves');
    assert.equal(blockedMove.fromId, 'm-1');
    assert.notEqual(blockedMove.toId, 'm-1');

    const updatedTasks = applyRebalanceProposal(originalTasks, proposal);

    // Input array and its task objects must remain completely unmutated
    assert.deepEqual(originalTasks, snapshot);

    const updatedBlocked = updatedTasks.find((task) => task.id === 't-blocked');
    assert.ok(updatedBlocked);
    assert.equal(updatedBlocked.assigneeId, blockedMove.toId);
    assert.equal(updatedBlocked.status, 'todo');
    assert.equal(updatedBlocked.blockedReason, undefined);
  });
});

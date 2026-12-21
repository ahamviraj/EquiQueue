import { describe, it } from 'node:test';
import assert from 'node:assert/strict';

import {
  applyRebalanceProposal,
  buildContributionReceipt,
  calculateFairnessSummary,
  calculateMemberUtilization,
  checkScopeShield,
  generateRebalanceProposal,
  simulateMemberUnavailable,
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

describe('EquiQueue Fairness Engine', () => {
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

  it('simulateMemberUnavailable: reassigns only active unlocked tasks via lowest-utilization matching without mutating inputs', () => {
    const members = [
      makeMember({ id: 'm-out', name: 'Absent', weeklyFreeHours: 10 }),
      makeMember({ id: 'm-busy', name: 'Busy', weeklyFreeHours: 10 }),
      makeMember({ id: 'm-free', name: 'Free', weeklyFreeHours: 10 }),
    ];

    const originalTasks: TaskItem[] = [
      makeTask({
        id: 't-done',
        title: 'Done Task',
        assigneeId: 'm-out',
        estimatedHours: 4,
        status: 'done',
      }),
      makeTask({
        id: 't-review',
        title: 'Review Task',
        assigneeId: 'm-out',
        estimatedHours: 3,
        status: 'pending_review',
      }),
      makeTask({
        id: 't-locked',
        title: 'Locked Task',
        assigneeId: 'm-out',
        estimatedHours: 2,
        status: 'in_progress',
        locked: true,
      }),
      makeTask({
        id: 't-active-1',
        title: 'Active 1',
        assigneeId: 'm-out',
        estimatedHours: 4,
        status: 'todo',
      }),
      makeTask({
        id: 't-active-2',
        title: 'Active 2',
        assigneeId: 'm-out',
        estimatedHours: 2,
        status: 'blocked',
        blockedReason: 'Sick day',
      }),
      makeTask({
        id: 't-busy-existing',
        title: 'Busy Existing',
        assigneeId: 'm-busy',
        estimatedHours: 6,
        status: 'in_progress',
      }),
    ];

    const snapshot = structuredClone(originalTasks);
    const proposal = simulateMemberUnavailable(members, originalTasks, 'm-out');

    assert.deepEqual(originalTasks, snapshot);
    assert.ok(proposal, 'Expected proposal for unavailable member');
    assert.equal(proposal.moves.length, 2);
    assert.ok(proposal.reason.includes('Absent'));
    assert.equal(typeof proposal.fairnessBefore, 'number');
    assert.equal(typeof proposal.fairnessAfter, 'number');

    const movedIds = new Set(proposal.moves.map((m) => m.taskId));
    assert.equal(movedIds.has('t-done'), false);
    assert.equal(movedIds.has('t-review'), false);
    assert.equal(movedIds.has('t-locked'), false);
    assert.equal(movedIds.has('t-active-1'), true);
    assert.equal(movedIds.has('t-active-2'), true);

    // m-free started at 0h/10h (0.0) while m-busy started at 6h/10h (0.6),
    // so both t-active-1 (4h -> 0.4) and t-active-2 (2h -> 0.6) should land on m-free.
    const move1 = proposal.moves.find((m) => m.taskId === 't-active-1');
    const move2 = proposal.moves.find((m) => m.taskId === 't-active-2');
    assert.equal(move1?.toId, 'm-free');
    assert.equal(move2?.toId, 'm-free');

    // Edge cases: unknown member, single member, or no movable tasks return null
    assert.equal(simulateMemberUnavailable(members, originalTasks, 'm-unknown'), null);
    assert.equal(simulateMemberUnavailable([members[0]], originalTasks, 'm-out'), null);
    const onlyUnmovable = originalTasks.filter(
      (t) => t.id !== 't-active-1' && t.id !== 't-active-2'
    );
    assert.equal(simulateMemberUnavailable(members, onlyUnmovable, 'm-out'), null);
  });

  it('checkScopeShield: detects under-scope vs over-scope and returns active low-complexity suggestedTrims sorted by hours', () => {
    const members = [
      makeMember({ id: 'm-1', weeklyFreeHours: 6 }),
      makeMember({ id: 'm-2', weeklyFreeHours: 6 }),
    ];

    const underScopeTasks: TaskItem[] = [
      makeTask({ id: 't-1', estimatedHours: 5, complexity: 'low', status: 'todo' }),
      makeTask({ id: 't-2', estimatedHours: 4, complexity: 'high', status: 'in_progress' }),
      makeTask({ id: 't-done', estimatedHours: 10, complexity: 'low', status: 'done' }),
    ];

    const okReport = checkScopeShield(members, underScopeTasks);
    assert.equal(okReport.totalAssignedHours, 9);
    assert.equal(okReport.totalFreeHours, 12);
    assert.equal(okReport.isOverScope, false);
    assert.equal(okReport.deficitHours, 0);
    assert.deepEqual(okReport.suggestedTrims, []);

    const overScopeTasks: TaskItem[] = [
      makeTask({ id: 't-high', estimatedHours: 8, complexity: 'high', status: 'todo' }),
      makeTask({ id: 't-low-big', estimatedHours: 5, complexity: 'low', status: 'in_progress' }),
      makeTask({ id: 't-low-small', estimatedHours: 2, complexity: 'low', status: 'todo' }),
      makeTask({ id: 't-low-mid', estimatedHours: 3, complexity: 'low', status: 'blocked' }),
      makeTask({ id: 't-low-done', estimatedHours: 1, complexity: 'low', status: 'done' }),
      makeTask({ id: 't-low-review', estimatedHours: 1, complexity: 'low', status: 'pending_review' }),
    ];

    const overReport = checkScopeShield(members, overScopeTasks);
    assert.equal(overReport.totalAssignedHours, 18);
    assert.equal(overReport.totalFreeHours, 12);
    assert.equal(overReport.isOverScope, true);
    assert.equal(overReport.deficitHours, 6);
    assert.deepEqual(
      overReport.suggestedTrims.map((t) => t.id),
      ['t-low-small', 't-low-mid', 't-low-big']
    );
  });

  it('buildContributionReceipt: summarizes verifiedHours on done tasks, tasksDone, tasksPending, and score per member', () => {
    const members = [
      makeMember({ id: 'm-1', name: 'Alice', designation: 'Frontend', score: 120 }),
      makeMember({ id: 'm-2', name: 'Bob', designation: 'Backend', score: 45 }),
    ];

    const tasks: TaskItem[] = [
      makeTask({ id: 't-1', assigneeId: 'm-1', estimatedHours: 3.5, status: 'done' }),
      makeTask({ id: 't-2', assigneeId: 'm-1', estimatedHours: 2.5, status: 'done' }),
      makeTask({ id: 't-3', assigneeId: 'm-1', estimatedHours: 4, status: 'pending_review' }),
      makeTask({ id: 't-4', assigneeId: 'm-1', estimatedHours: 2, status: 'in_progress' }),
      makeTask({ id: 't-deferred', assigneeId: 'm-1', estimatedHours: 0, status: 'done', deferred: true }),
      makeTask({ id: 't-5', assigneeId: 'm-2', estimatedHours: 5, status: 'todo' }),
    ];

    const receipt = buildContributionReceipt(members, tasks);
    assert.equal(receipt.length, 2);

    assert.deepEqual(receipt[0], {
      memberId: 'm-1',
      name: 'Alice',
      designation: 'Frontend',
      verifiedHours: 6,
      tasksDone: 2,
      tasksPending: 2,
      score: 120,
    });

    assert.deepEqual(receipt[1], {
      memberId: 'm-2',
      name: 'Bob',
      designation: 'Backend',
      verifiedHours: 0,
      tasksDone: 0,
      tasksPending: 1,
      score: 45,
    });
  });

  it('guards NaN and Infinity in estimatedHours and weeklyFreeHours without propagating into utilization or fairnessScore', () => {
    const members = [
      makeMember({ id: 'm-nan', name: 'NaN Free', weeklyFreeHours: Number.NaN }),
      makeMember({ id: 'm-inf', name: 'Inf Free', weeklyFreeHours: Number.POSITIVE_INFINITY }),
      makeMember({ id: 'm-ok', name: 'Valid', weeklyFreeHours: 10 }),
    ];

    const tasks: TaskItem[] = [
      makeTask({ id: 't-nan', assigneeId: 'm-ok', estimatedHours: Number.NaN, status: 'todo' }),
      makeTask({ id: 't-inf', assigneeId: 'm-ok', estimatedHours: Number.POSITIVE_INFINITY, status: 'in_progress' }),
      makeTask({ id: 't-valid', assigneeId: 'm-ok', estimatedHours: 5, status: 'todo' }),
      makeTask({ id: 't-done-nan', assigneeId: 'm-nan', estimatedHours: Number.NaN, status: 'done' }),
    ];

    const summary = calculateFairnessSummary(members, tasks);
    assert.equal(Number.isFinite(summary.fairnessScore), true);
    assert.equal(Number.isFinite(summary.avgUtilization), true);
    assert.equal(Number.isFinite(summary.maxUtilization), true);

    const okUtil = summary.members.find((m) => m.memberId === 'm-ok');
    assert.equal(okUtil?.assignedHours, 5);
    assert.equal(okUtil?.utilization, 0.5);

    const nanUtil = summary.members.find((m) => m.memberId === 'm-nan');
    assert.equal(nanUtil?.weeklyFreeHours, 0);
    assert.equal(nanUtil?.utilization, 0);

    const scope = checkScopeShield(members, tasks);
    assert.equal(Number.isFinite(scope.totalAssignedHours), true);
    assert.equal(Number.isFinite(scope.totalFreeHours), true);
    assert.equal(scope.totalAssignedHours, 5);
    assert.equal(scope.totalFreeHours, 10);

    const receipt = buildContributionReceipt(members, tasks);
    assert.equal(receipt[0]?.verifiedHours, 0);
  });
});

import { describe, it } from 'node:test';
import assert from 'node:assert/strict';

import {
  generateRoomCode,
  loadRoomState,
  saveRoomState,
} from '../src/lib/room-sync.ts';
import { createDemoRoomState } from '../src/lib/demo-data.ts';
import { POST as parseVoicePost } from '../src/app/api/parse-voice/route.ts';
import { POST as decomposePlanPost } from '../src/app/api/decompose-plan/route.ts';
import { POST as rebalancePost } from '../src/app/api/rebalance/route.ts';

function jsonRequest(url: string, body: unknown): Request {
  return new Request(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
}

describe('Sprint 2: Room Sync & AI API Routes', () => {
  it('generateRoomCode() returns a 6-char uppercase alphanumeric string without 0, O, 1, or I', () => {
    for (let i = 0; i < 25; i += 1) {
      const code = generateRoomCode();
      assert.equal(code.length, 6);
      assert.match(code, /^[A-HJ-NP-Z2-9]{6}$/);
      assert.equal(/[0O1I]/.test(code), false);
    }
  });

  it('loadRoomState and saveRoomState are SSR-safe in Node (window === undefined)', () => {
    assert.equal(typeof window, 'undefined');

    const demoRoom = createDemoRoomState();
    assert.doesNotThrow(() => {
      saveRoomState(demoRoom);
    });

    const loaded = loadRoomState('AT9X2K');
    assert.equal(loaded, null);
  });

  it('POST /api/parse-voice returns 400 with ok: false on empty transcript', async () => {
    const req = jsonRequest('http://localhost/api/parse-voice', { transcript: '   ' });
    const res = await parseVoicePost(req);
    const json = (await res.json()) as { ok: boolean; error?: string };

    assert.equal(res.status, 400);
    assert.equal(json.ok, false);
  });

  it('POST /api/parse-voice returns 200 with ok: true, data.projectTitle, and non-empty data.members on valid transcript', async () => {
    const req = jsonRequest('http://localhost/api/parse-voice', {
      transcript: 'EcoTrack campus recycling app. Alex 8h, Maya 6h, Leo 5h, Sam 9h.',
    });
    const res = await parseVoicePost(req);
    const json = (await res.json()) as {
      ok: boolean;
      data?: { projectTitle?: string; members?: unknown[] };
    };

    assert.equal(res.status, 200);
    assert.equal(json.ok, true);
    assert.ok(json.data?.projectTitle && json.data.projectTitle.length > 0);
    assert.ok(Array.isArray(json.data?.members) && json.data.members.length > 0);
  });

  it('POST /api/decompose-plan returns 400 with ok: false when members is empty', async () => {
    const req = jsonRequest('http://localhost/api/decompose-plan', {
      projectTitle: 'EcoTrack',
      projectBrief: 'Campus recycling tracker',
      members: [],
    });
    const res = await decomposePlanPost(req);
    const json = (await res.json()) as { ok: boolean; error?: string };

    assert.equal(res.status, 400);
    assert.equal(json.ok, false);
  });

  it('POST /api/decompose-plan returns 200 with ok: true, non-empty tasks assigned to valid members, and fairness', async () => {
    const demo = createDemoRoomState();
    const req = jsonRequest('http://localhost/api/decompose-plan', {
      projectTitle: demo.projectTitle,
      projectBrief: demo.projectBrief,
      beginDate: demo.beginDate,
      deadline: demo.deadline,
      members: demo.members,
    });
    const res = await decomposePlanPost(req);
    const json = (await res.json()) as {
      ok: boolean;
      tasks?: Array<{ assigneeId: string }>;
      fairness?: { fairnessScore: number };
    };

    assert.equal(res.status, 200);
    assert.equal(json.ok, true);
    assert.ok(Array.isArray(json.tasks) && json.tasks.length > 0);

    const memberIds = new Set(demo.members.map((m) => m.id));
    for (const task of json.tasks) {
      assert.equal(memberIds.has(task.assigneeId), true);
    }

    assert.ok(json.fairness && typeof json.fairness.fairnessScore === 'number');
  });

  it('POST /api/rebalance returns 200 with ok: true and proposal.fairnessAfter > proposal.fairnessBefore for demo room', async () => {
    const demo = createDemoRoomState();
    const req = jsonRequest('http://localhost/api/rebalance', {
      members: demo.members,
      tasks: demo.tasks,
    });
    const res = await rebalancePost(req);
    const json = (await res.json()) as {
      ok: boolean;
      proposal?: { fairnessBefore: number; fairnessAfter: number } | null;
    };

    assert.equal(res.status, 200);
    assert.equal(json.ok, true);
    assert.ok(json.proposal, 'Expected non-null rebalance proposal');
    assert.ok(json.proposal.fairnessAfter > json.proposal.fairnessBefore);
  });

  it('POST /api/decompose-plan handles invalid calendar dates (2026-99-99, 2026-02-30) without throwing', async () => {
    const demo = createDemoRoomState();
    const req = jsonRequest('http://localhost/api/decompose-plan', {
      projectTitle: 'Date Safety Check',
      projectBrief: 'Ensure invalid dates fall back cleanly',
      beginDate: '2026-99-99',
      deadline: '2026-02-30',
      members: demo.members,
    });
    const res = await decomposePlanPost(req);
    const json = (await res.json()) as {
      ok: boolean;
      tasks?: Array<{ dueDate: string }>;
    };

    assert.equal(res.status, 200);
    assert.equal(json.ok, true);
    assert.ok(Array.isArray(json.tasks) && json.tasks.length > 0);
    for (const task of json.tasks) {
      assert.match(task.dueDate, /^\d{4}-\d{2}-\d{2}$/);
    }
  });

  it('POST /api/decompose-plan returns 400 when members contains only null or malformed entries', async () => {
    const req = jsonRequest('http://localhost/api/decompose-plan', {
      projectTitle: 'Malformed Members',
      members: [null, { id: '', name: 'No Id' }, 'invalid'],
    });
    const res = await decomposePlanPost(req);
    const json = (await res.json()) as { ok: boolean; error?: string };

    assert.equal(res.status, 400);
    assert.equal(json.ok, false);
  });

  it('POST /api/rebalance returns 400 when members has no valid items or tasks contains null/invalid items', async () => {
    const badMembersReq = jsonRequest('http://localhost/api/rebalance', {
      members: [null, { id: '' }],
      tasks: [],
    });
    const badMembersRes = await rebalancePost(badMembersReq);
    assert.equal(badMembersRes.status, 400);

    const demo = createDemoRoomState();
    const badTasksReq = jsonRequest('http://localhost/api/rebalance', {
      members: demo.members,
      tasks: [null, { id: 't-1' }],
    });
    const badTasksRes = await rebalancePost(badTasksReq);
    assert.equal(badTasksRes.status, 400);
  });

  it('POST /api/parse-voice does not misparse lowercase prose like "we have 6 hours" as a member', async () => {
    const req = jsonRequest('http://localhost/api/parse-voice', {
      transcript: 'we are building a campus map and we have 6 hours to finish it',
    });
    const res = await parseVoicePost(req);
    const json = (await res.json()) as {
      ok: boolean;
      data?: { members?: Array<{ name: string }> };
    };

    assert.equal(res.status, 200);
    assert.equal(json.ok, true);
    const names = (json.data?.members ?? []).map((m) => m.name.toLowerCase());
    assert.equal(names.some((name) => name.includes('we have') || name.includes('we are')), false);
  });

  it('POST /api/rebalance clamps negative estimatedHours and normalizes invalid status safely', async () => {
    const demo = createDemoRoomState();
    const req = jsonRequest('http://localhost/api/rebalance', {
      members: demo.members,
      tasks: [
        {
          id: 't-neg',
          title: 'Negative Hours Task',
          description: 'Should clamp to 0h',
          estimatedHours: -6,
          complexity: 'low',
          dueDate: demo.deadline,
          assigneeId: demo.members[0].id,
          status: 'not_a_real_status',
        },
        ...demo.tasks,
      ],
    });
    const res = await rebalancePost(req);
    const json = (await res.json()) as {
      ok: boolean;
      proposal?: { moves: Array<{ estimatedHours: number }> } | null;
    };

    assert.equal(res.status, 200);
    assert.equal(json.ok, true);
    if (json.proposal) {
      for (const move of json.proposal.moves) {
        assert.equal(move.estimatedHours >= 0, true);
      }
    }
  });
});

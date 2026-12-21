import { DEMO_ROOM_CODE, createDemoRoomState } from '@/lib/demo-data';
import type { RoomState } from '@/types/workload';

const ROOM_CODE_ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
const ROOM_CODE_LENGTH = 6;
const ROOM_PREFIX = 'equiqueue_room_';

function normalizeRoomCode(roomCode: string): string {
  return roomCode.trim().toUpperCase();
}

function getStorageKey(roomCode: string): string {
  return `${ROOM_PREFIX}${normalizeRoomCode(roomCode)}`;
}

function getChannelName(roomCode: string): string {
  return `${ROOM_PREFIX}${normalizeRoomCode(roomCode)}`;
}

function isValidRoomState(value: unknown): value is RoomState {
  if (!value || typeof value !== 'object') {
    return false;
  }

  const candidate = value as Partial<RoomState>;
  return (
    typeof candidate.roomCode === 'string' &&
    typeof candidate.projectTitle === 'string' &&
    Array.isArray(candidate.members) &&
    Array.isArray(candidate.tasks) &&
    Array.isArray(candidate.messages)
  );
}

/**
 * Generates a 6-character uppercase alphanumeric room code,
 * excluding ambiguous characters (0, O, 1, I).
 */
export function generateRoomCode(): string {
  const chars: string[] = [];
  const alphabetLen = ROOM_CODE_ALPHABET.length;

  if (typeof globalThis !== 'undefined' && globalThis.crypto?.getRandomValues) {
    const randomBytes = new Uint32Array(ROOM_CODE_LENGTH);
    globalThis.crypto.getRandomValues(randomBytes);
    for (let i = 0; i < ROOM_CODE_LENGTH; i += 1) {
      chars.push(ROOM_CODE_ALPHABET[randomBytes[i] % alphabetLen]);
    }
    return chars.join('');
  }

  for (let i = 0; i < ROOM_CODE_LENGTH; i += 1) {
    const index = Math.floor(Math.random() * alphabetLen);
    chars.push(ROOM_CODE_ALPHABET[index]);
  }
  return chars.join('');
}

/**
 * Saves a RoomState to localStorage and broadcasts the update across tabs
 * via BroadcastChannel. Safe to call during SSR (no-op).
 */
export function saveRoomState(state: RoomState): void {
  if (typeof window === 'undefined') {
    return;
  }

  const normalizedCode = normalizeRoomCode(state.roomCode);
  if (!normalizedCode) {
    return;
  }

  const nextState: RoomState = {
    ...state,
    roomCode: normalizedCode,
    updatedAt: state.updatedAt || new Date().toISOString(),
  };

  try {
    window.localStorage.setItem(getStorageKey(normalizedCode), JSON.stringify(nextState));
  } catch {
    // Ignore storage quota / privacy mode errors gracefully
  }

  if (typeof BroadcastChannel !== 'undefined') {
    try {
      const channel = new BroadcastChannel(getChannelName(normalizedCode));
      channel.postMessage({ type: 'ROOM_UPDATED', state: nextState });
      channel.close();
    } catch {
      // Ignore BroadcastChannel errors in restricted contexts
    }
  }
}

/**
 * Loads and validates a RoomState from localStorage.
 * Returns null if running on the server, missing, or invalid JSON.
 */
export function loadRoomState(roomCode: string): RoomState | null {
  if (typeof window === 'undefined') {
    return null;
  }

  const normalizedCode = normalizeRoomCode(roomCode);
  if (!normalizedCode) {
    return null;
  }

  try {
    const raw = window.localStorage.getItem(getStorageKey(normalizedCode));
    if (!raw) {
      return null;
    }

    const parsed: unknown = JSON.parse(raw);
    return isValidRoomState(parsed) ? parsed : null;
  } catch {
    return null;
  }
}

/**
 * Subscribes to cross-tab room updates via both BroadcastChannel and window storage events.
 * Returns a clean unsubscribe function. Safe to call during SSR.
 */
export function subscribeToRoom(
  roomCode: string,
  onUpdate: (state: RoomState) => void
): () => void {
  if (typeof window === 'undefined') {
    return () => {};
  }

  const normalizedCode = normalizeRoomCode(roomCode);
  if (!normalizedCode) {
    return () => {};
  }

  const storageKey = getStorageKey(normalizedCode);
  let channel: BroadcastChannel | null = null;

  if (typeof BroadcastChannel !== 'undefined') {
    try {
      channel = new BroadcastChannel(getChannelName(normalizedCode));
      channel.onmessage = (event: MessageEvent<{ type?: string; state?: unknown }>) => {
        if (event.data?.type === 'ROOM_UPDATED' && isValidRoomState(event.data.state)) {
          onUpdate(event.data.state);
        }
      };
    } catch {
      channel = null;
    }
  }

  const handleStorage = (event: StorageEvent) => {
    if (event.key !== storageKey || !event.newValue) {
      return;
    }

    try {
      const parsed: unknown = JSON.parse(event.newValue);
      if (isValidRoomState(parsed)) {
        onUpdate(parsed);
      }
    } catch {
      // Ignore malformed storage payloads
    }
  };

  window.addEventListener('storage', handleStorage);

  return () => {
    window.removeEventListener('storage', handleStorage);
    if (channel) {
      try {
        channel.close();
      } catch {
        // Ignore close errors
      }
    }
  };
}

/**
 * Loads the canonical demo room (AT9X2K) from localStorage,
 * or initializes and persists a fresh demo room if absent.
 */
export function getOrCreateDemoRoom(): RoomState {
  const existing = loadRoomState(DEMO_ROOM_CODE);
  if (existing) {
    return existing;
  }

  const freshDemo = createDemoRoomState();
  saveRoomState(freshDemo);
  return freshDemo;
}

/**
 * Resets the canonical demo room (AT9X2K) to a fresh initial state,
 * saves & broadcasts it, and returns it.
 */
export function resetDemoRoom(): RoomState {
  const freshDemo = createDemoRoomState();
  saveRoomState(freshDemo);
  return freshDemo;
}

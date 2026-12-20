import { promises as fs } from 'node:fs';
import path from 'node:path';
import { Redis } from '@upstash/redis';
import { ALL_ACTIVITY_IDS, DEFAULT_TRIP_STATE, SLOT_IDS, TICKET_ITEMS } from './trip-data';
import type {
  ActivityCheckRecord,
  ActivityCheckStatus,
  SlotId,
  StorageMode,
  TicketCustomPrice,
  TripState,
  TripStatePatch,
} from './types';

const REDIS_KEY = 'jogja-trip:2026:state';
const DATA_DIR = path.join(process.cwd(), 'data');
const STATE_FILE = path.join(DATA_DIR, 'trip-state.json');

const VALID_SLOT_SET = new Set<string>(SLOT_IDS);
const VALID_TICKET_ID_SET = new Set<string>(TICKET_ITEMS.map((item) => item.id));
const VALID_ACTIVITY_ID_SET = new Set<string>(ALL_ACTIVITY_IDS);
const TIME_RE = /^([01]\d|2[0-3]):[0-5]\d$/;

let redisClient: Redis | null = null;
let writeQueue: Promise<unknown> = Promise.resolve();

function getRedisCredentials(): { url: string; token: string } | null {
  const url = process.env.UPSTASH_REDIS_REST_URL || process.env.KV_REST_API_URL;
  const token = process.env.UPSTASH_REDIS_REST_TOKEN || process.env.KV_REST_API_TOKEN;
  if (!url || !token) return null;
  return { url, token };
}

export function hasUpstashConfig(): boolean {
  return getRedisCredentials() !== null;
}

export function getStorageMode(): StorageMode {
  return hasUpstashConfig() ? 'upstash' : 'file';
}

function getRedis(): Redis {
  if (!redisClient) {
    const creds = getRedisCredentials();
    if (!creds) {
      throw new Error('Konfigurasi Upstash Redis belum tersedia.');
    }
    redisClient = new Redis({ url: creds.url, token: creds.token });
  }
  return redisClient;
}

function cloneDefaultState(): TripState {
  return {
    culinaryChoices: { ...DEFAULT_TRIP_STATE.culinaryChoices },
    ticketConfig: {
      adults: DEFAULT_TRIP_STATE.ticketConfig.adults,
      children: DEFAULT_TRIP_STATE.ticketConfig.children,
      climbBorobudur: DEFAULT_TRIP_STATE.ticketConfig.climbBorobudur,
      customPrices: {},
    },
    activityChecks: {},
    version: 0,
    updatedAt: '',
  };
}

function sanitizeCheckRecord(value: unknown): ActivityCheckRecord | null {
  if (!value || typeof value !== 'object') return null;
  const candidate = value as { status?: unknown; actualTime?: unknown; updatedAt?: unknown };
  const status = candidate.status as ActivityCheckStatus;
  if (status !== 'pending' && status !== 'visited' && status !== 'skipped') return null;
  if (status === 'pending') return null;

  const actualTime =
    typeof candidate.actualTime === 'string' && TIME_RE.test(candidate.actualTime.trim())
      ? candidate.actualTime.trim()
      : '';
  const updatedAt =
    typeof candidate.updatedAt === 'string' ? candidate.updatedAt.trim().slice(0, 40) : '';

  return { status, actualTime, updatedAt };
}

function sanitizeCount(value: unknown, fallback: number): number {
  if (typeof value !== 'number' || !Number.isFinite(value)) return fallback;
  return Math.max(0, Math.min(50, Math.round(value)));
}

function sanitizePrice(value: unknown): number | null {
  if (value === null) return null;
  if (typeof value !== 'number' || !Number.isFinite(value)) return null;
  return Math.max(0, Math.min(50_000_000, Math.round(value)));
}

function sanitizeChoiceString(value: unknown): string | null {
  if (typeof value !== 'string') return null;
  const trimmed = value.trim().slice(0, 120);
  return trimmed.length > 0 ? trimmed : null;
}

function normalizeStoredState(raw: unknown): TripState {
  const base = cloneDefaultState();
  if (!raw || typeof raw !== 'object') return base;

  const candidate = raw as Partial<TripState>;

  if (candidate.culinaryChoices && typeof candidate.culinaryChoices === 'object') {
    for (const slotId of SLOT_IDS) {
      const sanitized = sanitizeChoiceString(
        (candidate.culinaryChoices as Record<string, unknown>)[slotId]
      );
      if (sanitized) {
        base.culinaryChoices[slotId] = sanitized;
      }
    }
  }

  if (candidate.ticketConfig && typeof candidate.ticketConfig === 'object') {
    const tc = candidate.ticketConfig;
    base.ticketConfig.adults = sanitizeCount(tc.adults, base.ticketConfig.adults);
    base.ticketConfig.children = sanitizeCount(tc.children, base.ticketConfig.children);
    if (typeof tc.climbBorobudur === 'boolean') {
      base.ticketConfig.climbBorobudur = tc.climbBorobudur;
    }
    if (tc.customPrices && typeof tc.customPrices === 'object') {
      for (const [ticketId, entry] of Object.entries(tc.customPrices)) {
        if (!VALID_TICKET_ID_SET.has(ticketId) || !entry || typeof entry !== 'object') continue;
        const priceEntry = entry as Partial<TicketCustomPrice>;
        const adult =
          priceEntry.adult === undefined ? null : sanitizePrice(priceEntry.adult);
        const child =
          priceEntry.child === undefined ? null : sanitizePrice(priceEntry.child);
        if (adult !== null || child !== null) {
          base.ticketConfig.customPrices[ticketId] = { adult, child };
        }
      }
    }
  }

  if (candidate.activityChecks && typeof candidate.activityChecks === 'object') {
    for (const [actId, rawRecord] of Object.entries(candidate.activityChecks)) {
      if (!VALID_ACTIVITY_ID_SET.has(actId)) continue;
      const sanitized = sanitizeCheckRecord(rawRecord);
      if (sanitized) {
        base.activityChecks[actId] = sanitized;
      }
    }
  }

  if (typeof candidate.version === 'number' && Number.isFinite(candidate.version)) {
    base.version = Math.max(0, Math.floor(candidate.version));
  }
  if (typeof candidate.updatedAt === 'string') {
    base.updatedAt = candidate.updatedAt;
  }

  return base;
}

async function readFromFile(): Promise<TripState> {
  try {
    const text = await fs.readFile(STATE_FILE, 'utf8');
    return normalizeStoredState(JSON.parse(text));
  } catch (err) {
    const code = (err as NodeJS.ErrnoException)?.code;
    if (code === 'ENOENT') {
      return cloneDefaultState();
    }
    throw err;
  }
}

async function writeToFileAtomic(state: TripState): Promise<void> {
  await fs.mkdir(DATA_DIR, { recursive: true });
  const tmpFile = path.join(DATA_DIR, `trip-state.json.tmp.${process.pid}.${Date.now()}`);
  await fs.writeFile(tmpFile, JSON.stringify(state, null, 2), 'utf8');
  await fs.rename(tmpFile, STATE_FILE);
}

export async function readTripState(): Promise<TripState> {
  if (hasUpstashConfig()) {
    const redis = getRedis();
    const stored = await redis.get<unknown>(REDIS_KEY);
    return normalizeStoredState(stored);
  }
  return readFromFile();
}

function enqueueWrite<T>(task: () => Promise<T>): Promise<T> {
  const next = writeQueue.then(task, task);
  writeQueue = next.then(
    () => undefined,
    () => undefined
  );
  return next;
}

function mergePatch(current: TripState, patch: TripStatePatch): TripState {
  const next: TripState = {
    culinaryChoices: { ...current.culinaryChoices },
    ticketConfig: {
      adults: current.ticketConfig.adults,
      children: current.ticketConfig.children,
      climbBorobudur: current.ticketConfig.climbBorobudur,
      customPrices: Object.fromEntries(
        Object.entries(current.ticketConfig.customPrices).map(([k, v]) => [k, { ...v }])
      ),
    },
    activityChecks: Object.fromEntries(
      Object.entries(current.activityChecks).map(([k, v]) => [k, { ...v }])
    ),
    version: current.version + 1,
    updatedAt: new Date().toISOString(),
  };

  if (patch.culinaryChoices && typeof patch.culinaryChoices === 'object') {
    for (const [key, rawValue] of Object.entries(patch.culinaryChoices)) {
      if (!VALID_SLOT_SET.has(key)) continue;
      const sanitized = sanitizeChoiceString(rawValue);
      if (sanitized) {
        next.culinaryChoices[key as SlotId] = sanitized;
      }
    }
  }

  if (patch.ticketConfig && typeof patch.ticketConfig === 'object') {
    const tc = patch.ticketConfig;
    if (tc.adults !== undefined) {
      next.ticketConfig.adults = sanitizeCount(tc.adults, next.ticketConfig.adults);
    }
    if (tc.children !== undefined) {
      next.ticketConfig.children = sanitizeCount(tc.children, next.ticketConfig.children);
    }
    if (typeof tc.climbBorobudur === 'boolean') {
      next.ticketConfig.climbBorobudur = tc.climbBorobudur;
    }
    if (tc.customPrices && typeof tc.customPrices === 'object') {
      for (const [ticketId, rawPrice] of Object.entries(tc.customPrices)) {
        if (!VALID_TICKET_ID_SET.has(ticketId) || !rawPrice || typeof rawPrice !== 'object') {
          continue;
        }
        const existing = next.ticketConfig.customPrices[ticketId] ?? {
          adult: null,
          child: null,
        };
        if ('adult' in rawPrice && rawPrice.adult !== undefined) {
          existing.adult = sanitizePrice(rawPrice.adult);
        }
        if ('child' in rawPrice && rawPrice.child !== undefined) {
          existing.child = sanitizePrice(rawPrice.child);
        }
        if (existing.adult === null && existing.child === null) {
          delete next.ticketConfig.customPrices[ticketId];
        } else {
          next.ticketConfig.customPrices[ticketId] = existing;
        }
      }
    }
  }

  if (patch.activityChecks && typeof patch.activityChecks === 'object') {
    for (const [actId, rawRecord] of Object.entries(patch.activityChecks)) {
      if (!VALID_ACTIVITY_ID_SET.has(actId)) continue;
      if (rawRecord === null) {
        delete next.activityChecks[actId];
        continue;
      }
      const sanitized = sanitizeCheckRecord(rawRecord);
      if (!sanitized) {
        delete next.activityChecks[actId];
      } else {
        next.activityChecks[actId] = sanitized;
      }
    }
  }

  return next;
}

export async function patchTripState(patch: TripStatePatch): Promise<TripState> {
  return enqueueWrite(async () => {
    const current = await readTripState();
    const updated = mergePatch(current, patch);

    if (hasUpstashConfig()) {
      const redis = getRedis();
      await redis.set(REDIS_KEY, updated);
    } else {
      await writeToFileAtomic(updated);
    }

    return updated;
  });
}

export async function resetTripState(): Promise<TripState> {
  return enqueueWrite(async () => {
    const current = await readTripState();
    const fresh = cloneDefaultState();
    fresh.version = current.version + 1;
    fresh.updatedAt = new Date().toISOString();

    if (hasUpstashConfig()) {
      const redis = getRedis();
      await redis.set(REDIS_KEY, fresh);
    } else {
      await writeToFileAtomic(fresh);
    }

    return fresh;
  });
}

import { promises as fs } from 'node:fs';
import path from 'node:path';
import { Redis } from '@upstash/redis';
import {
  ACTIVITY_CATEGORIES,
  ALL_ACTIVITY_IDS,
  COMPANION_OPTIONS,
  DEFAULT_TRIP_STATE,
  ITINERARY_DAYS,
  SLOT_IDS,
  TICKET_ITEMS,
  VALID_DAY_IDS,
  buildGoogleMapsSearchUrl,
} from './trip-data';
import type {
  ActivityCategory,
  ActivityCheckRecord,
  ActivityCheckStatus,
  ActivityOverride,
  CompanionOption,
  CustomActivityItem,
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
const VALID_DAY_SET = new Set<string>(VALID_DAY_IDS);
const VALID_CATEGORY_SET = new Set<string>(ACTIVITY_CATEGORIES);
const VALID_COMPANION_SET = new Set<string>(COMPANION_OPTIONS);
const BASE_ACTIVITY_IDS_BY_DAY = new Map<string, string[]>(
  ITINERARY_DAYS.map((day) => [day.id, day.activities.map((a) => a.id)])
);
const TIME_RE = /^([01]\d|2[0-3]):[0-5]\d$/;
const CUSTOM_ID_RE = /^custom-[a-zA-Z0-9_-]{3,56}$/;
const MAX_CUSTOM_ACTIVITIES = 100;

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
    dayOrders: {},
    customActivities: [],
    activityCompanions: {},
    activityOverrides: {},
    version: 0,
    updatedAt: '',
  };
}

function buildValidActivitySet(customActivities: CustomActivityItem[]): Set<string> {
  const set = new Set<string>(ALL_ACTIVITY_IDS);
  for (const item of customActivities) {
    set.add(item.id);
  }
  return set;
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

function sanitizeChoiceString(value: unknown, maxLen = 120): string | null {
  if (typeof value !== 'string') return null;
  const trimmed = value.trim().slice(0, maxLen);
  return trimmed.length > 0 ? trimmed : null;
}

function sanitizeCompanions(value: unknown): CompanionOption[] {
  if (typeof value === 'string') {
    if (value === 'Semua (Ayah, Bunda, Gyan)') {
      return [...COMPANION_OPTIONS];
    }
    if (VALID_COMPANION_SET.has(value)) {
      return [value as CompanionOption];
    }
    return [];
  }
  if (!Array.isArray(value)) return [];
  const chosen = new Set<string>();
  for (const item of value) {
    if (typeof item === 'string') {
      if (item === 'Semua (Ayah, Bunda, Gyan)') {
        for (const opt of COMPANION_OPTIONS) chosen.add(opt);
      } else if (VALID_COMPANION_SET.has(item)) {
        chosen.add(item);
      }
    }
  }
  return COMPANION_OPTIONS.filter((opt) => chosen.has(opt));
}

function sanitizeMapsUrl(value: unknown): string | undefined {
  if (typeof value !== 'string') return undefined;
  const trimmed = value.trim().slice(0, 400);
  if (trimmed === '') return '';
  if (/^https?:\/\//i.test(trimmed)) {
    return trimmed;
  }
  return undefined;
}

function sanitizeOverride(raw: unknown): ActivityOverride | null {
  if (!raw || typeof raw !== 'object') return null;
  const obj = raw as Record<string, unknown>;
  const out: ActivityOverride = {};

  if (typeof obj.title === 'string') {
    const t = obj.title.trim().slice(0, 140);
    if (t.length > 0) out.title = t;
  }
  if (typeof obj.time === 'string') {
    const t = obj.time.trim().slice(0, 40);
    if (t.length > 0) out.time = t;
  }
  if (typeof obj.category === 'string' && VALID_CATEGORY_SET.has(obj.category)) {
    out.category = obj.category as ActivityCategory;
  }
  if (typeof obj.location === 'string') {
    out.location = obj.location.trim().slice(0, 160);
  }
  if (typeof obj.durationOrRoute === 'string') {
    out.durationOrRoute = obj.durationOrRoute.trim().slice(0, 160);
  }
  if (typeof obj.notes === 'string') {
    out.notes = obj.notes.trim().slice(0, 500);
  }
  if ('mapsUrl' in obj) {
    const safeUrl = sanitizeMapsUrl(obj.mapsUrl);
    if (safeUrl !== undefined) out.mapsUrl = safeUrl;
  }

  return Object.keys(out).length > 0 ? out : null;
}

function sanitizeCustomActivity(raw: unknown): CustomActivityItem | null {
  if (!raw || typeof raw !== 'object') return null;
  const obj = raw as Record<string, unknown>;
  const id = typeof obj.id === 'string' ? obj.id.trim() : '';
  const dayId = typeof obj.dayId === 'string' ? obj.dayId.trim() : '';
  const title = sanitizeChoiceString(obj.title, 140);
  if (!CUSTOM_ID_RE.test(id) || !VALID_DAY_SET.has(dayId) || !title) return null;

  const rawCategory = typeof obj.category === 'string' ? obj.category : 'Wisata';
  const category: ActivityCategory = VALID_CATEGORY_SET.has(rawCategory)
    ? (rawCategory as ActivityCategory)
    : 'Wisata';
  const time = sanitizeChoiceString(obj.time, 40) ?? 'Fleksibel';
  const location = sanitizeChoiceString(obj.location, 160) ?? undefined;
  const notes = sanitizeChoiceString(obj.notes, 320) ?? undefined;
  const mapsUrl = location ? buildGoogleMapsSearchUrl(location) : undefined;

  return {
    id,
    dayId,
    time,
    title,
    category,
    location,
    notes,
    mapsUrl,
    isCustom: true,
  };
}

function sanitizeDayOrder(
  dayId: string,
  rawList: unknown,
  customActivities: CustomActivityItem[]
): string[] {
  if (!Array.isArray(rawList)) return [];
  const allowed = new Set<string>(BASE_ACTIVITY_IDS_BY_DAY.get(dayId) ?? []);
  for (const item of customActivities) {
    if (item.dayId === dayId) allowed.add(item.id);
  }
  const seen = new Set<string>();
  const clean: string[] = [];
  for (const val of rawList) {
    if (typeof val === 'string' && allowed.has(val) && !seen.has(val)) {
      clean.push(val);
      seen.add(val);
    }
  }
  return clean;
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

  if (Array.isArray(candidate.customActivities)) {
    const seenIds = new Set<string>();
    for (const rawItem of candidate.customActivities) {
      if (base.customActivities.length >= MAX_CUSTOM_ACTIVITIES) break;
      const sanitized = sanitizeCustomActivity(rawItem);
      if (sanitized && !seenIds.has(sanitized.id)) {
        base.customActivities.push(sanitized);
        seenIds.add(sanitized.id);
      }
    }
  }

  const validActivities = buildValidActivitySet(base.customActivities);

  if (candidate.activityChecks && typeof candidate.activityChecks === 'object') {
    for (const [actId, rawRecord] of Object.entries(candidate.activityChecks)) {
      if (!validActivities.has(actId)) continue;
      const sanitized = sanitizeCheckRecord(rawRecord);
      if (sanitized) {
        base.activityChecks[actId] = sanitized;
      }
    }
  }

  if (candidate.dayOrders && typeof candidate.dayOrders === 'object') {
    for (const [dayId, rawList] of Object.entries(candidate.dayOrders)) {
      if (!VALID_DAY_SET.has(dayId)) continue;
      const cleaned = sanitizeDayOrder(dayId, rawList, base.customActivities);
      if (cleaned.length > 0) {
        base.dayOrders[dayId] = cleaned;
      }
    }
  }

  if (candidate.activityCompanions && typeof candidate.activityCompanions === 'object') {
    for (const [actId, rawComp] of Object.entries(candidate.activityCompanions)) {
      if (!validActivities.has(actId)) continue;
      const comps = sanitizeCompanions(rawComp);
      if (comps.length > 0) {
        base.activityCompanions[actId] = comps;
      }
    }
  }

  if (candidate.activityOverrides && typeof candidate.activityOverrides === 'object') {
    for (const [actId, rawOv] of Object.entries(candidate.activityOverrides)) {
      if (!validActivities.has(actId)) continue;
      const sanitized = sanitizeOverride(rawOv);
      if (sanitized) {
        base.activityOverrides[actId] = sanitized;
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
    dayOrders: Object.fromEntries(
      Object.entries(current.dayOrders).map(([k, v]) => [k, [...v]])
    ),
    customActivities: current.customActivities.map((item) => ({ ...item })),
    activityCompanions: Object.fromEntries(
      Object.entries(current.activityCompanions).map(([k, v]) => [k, [...v]])
    ),
    activityOverrides: Object.fromEntries(
      Object.entries(current.activityOverrides).map(([k, v]) => [k, { ...v }])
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
        // Reset overridden restaurant details while keeping edited time/title/category
        for (const day of ITINERARY_DAYS) {
          const match = day.activities.find((a) => a.slotId === key);
          if (match && next.activityOverrides[match.id]) {
            const ov = { ...next.activityOverrides[match.id] };
            delete ov.location;
            delete ov.durationOrRoute;
            delete ov.notes;
            delete ov.mapsUrl;
            if (Object.keys(ov).length > 0) {
              next.activityOverrides[match.id] = ov;
            } else {
              delete next.activityOverrides[match.id];
            }
          }
        }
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

  // Add custom activity (placed at the TOP of that day's order)
  if (patch.addCustomActivity && next.customActivities.length < MAX_CUSTOM_ACTIVITIES) {
    const created = sanitizeCustomActivity(patch.addCustomActivity);
    if (created && !next.customActivities.some((item) => item.id === created.id)) {
      next.customActivities.push(created);
      const baseIds = BASE_ACTIVITY_IDS_BY_DAY.get(created.dayId) ?? [];
      const existingOrder = next.dayOrders[created.dayId] ?? baseIds;
      const withoutDup = existingOrder.filter((id) => id !== created.id);
      next.dayOrders[created.dayId] = [created.id, ...withoutDup];

      const comps = sanitizeCompanions(patch.addCustomActivity.companions);
      if (comps.length > 0) {
        next.activityCompanions[created.id] = comps;
      }
    }
  }

  // Delete ONLY custom activities (never delete base itinerary cards)
  if (typeof patch.deleteCustomActivityId === 'string') {
    const targetId = patch.deleteCustomActivityId.trim();
    const isCustom = next.customActivities.some((item) => item.id === targetId);
    if (isCustom) {
      next.customActivities = next.customActivities.filter((item) => item.id !== targetId);
      delete next.activityChecks[targetId];
      delete next.activityCompanions[targetId];
      delete next.activityOverrides[targetId];
      for (const dayId of Object.keys(next.dayOrders)) {
        next.dayOrders[dayId] = next.dayOrders[dayId].filter((id) => id !== targetId);
      }
    }
  }

  const validActivities = buildValidActivitySet(next.customActivities);

  if (patch.dayOrders && typeof patch.dayOrders === 'object') {
    for (const [dayId, rawList] of Object.entries(patch.dayOrders)) {
      if (!VALID_DAY_SET.has(dayId)) continue;
      const cleaned = sanitizeDayOrder(dayId, rawList, next.customActivities);
      if (cleaned.length > 0) {
        next.dayOrders[dayId] = cleaned;
      }
    }
  }

  if (patch.activityChecks && typeof patch.activityChecks === 'object') {
    for (const [actId, rawRecord] of Object.entries(patch.activityChecks)) {
      if (!validActivities.has(actId)) continue;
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

  if (patch.activityCompanions && typeof patch.activityCompanions === 'object') {
    for (const [actId, rawComp] of Object.entries(patch.activityCompanions)) {
      if (!validActivities.has(actId)) continue;
      if (rawComp === null || rawComp === undefined) {
        delete next.activityCompanions[actId];
        continue;
      }
      const comps = sanitizeCompanions(rawComp);
      if (comps.length > 0) {
        next.activityCompanions[actId] = comps;
      } else {
        delete next.activityCompanions[actId];
      }
    }
  }

  if (patch.activityOverrides && typeof patch.activityOverrides === 'object') {
    for (const [actId, rawOv] of Object.entries(patch.activityOverrides)) {
      if (!validActivities.has(actId)) continue;
      if (rawOv === null || rawOv === undefined) {
        delete next.activityOverrides[actId];
        continue;
      }
      const sanitized = sanitizeOverride(rawOv);
      if (sanitized) {
        const merged: ActivityOverride = {
          ...(next.activityOverrides[actId] ?? {}),
          ...sanitized,
        };
        next.activityOverrides[actId] = merged;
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

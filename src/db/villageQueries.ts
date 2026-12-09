import crypto from 'node:crypto';
import {and, desc, eq, or, sql} from 'drizzle-orm';
import {getDb} from './index.ts';
import {
  adminHouseMessages,
  dailyRewards,
  houseCompetitionEntries,
  houseCompetitionVotes,
  houseConfigs,
  houseGuestbook,
  houseKnockRequests,
  houseVisits,
  jobCompletions,
  referrals,
  users,
  walletTransactions,
} from './schema.ts';

const HEX_COLOR_RE = /^#[0-9a-fA-F]{6}$/;
const VALID_ENTRY_POLICIES = new Set(['public', 'friends', 'knock']);
const VALID_FLOOR_STYLES = new Set(['warm_oak', 'marble_ivory', 'slate_modern', 'royal_gold']);
const VALID_FURNITURE_TYPES = new Set([
  'sofa',
  'king_bed',
  'smart_tv',
  'dining_table',
  'floor_lamp',
  'indoor_plant',
  'lion_statue',
  'coffee_table',
  'bookshelf',
  'gaming_desk',
]);
const VALID_COMP_CATEGORIES = new Set(['best_design', 'cozy_interior', 'royal_vibes', 'beach_luxury']);
const VALID_BADGE_TYPES = new Set(['welcome', 'vip', 'featured', 'upgrade', 'event']);

export interface FurnitureItem {
  id: string;
  type: string;
  x: number;
  z: number;
  rotY: number;
  scale: number;
}

export interface VillageJobDef {
  id: string;
  title: string;
  role: string;
  description: string;
  startZone: string;
  targetX: number;
  targetZ: number;
  targetLabel: string;
  vehicleHint: 'car' | 'bike' | 'cycle' | 'boat' | 'walk';
  rewardCoins: number;
  rewardXp: number;
  cooldownMinutes: number;
  icon: string;
}

export const VILLAGE_JOBS: VillageJobDef[] = [
  {
    id: 'taxi_express',
    title: 'Railway Express Taxi',
    role: 'Taxi Driver',
    description: 'Drive passengers safely from City Center to Sheru Junction Railway Station.',
    startZone: 'Sheru Junction Railway Station',
    targetX: -120,
    targetZ: -34,
    targetLabel: 'Sheru Junction Drop-off',
    vehicleHint: 'car',
    rewardCoins: 180,
    rewardXp: 55,
    cooldownMinutes: 5,
    icon: '🚕',
  },
  {
    id: 'tea_delivery',
    title: 'Hot Masala Tea & Vada Run',
    role: 'Delivery Driver',
    description: 'Pick up fresh masala tea & vadas from Sheru Anna Tea Kadai and deliver to the MNC Office.',
    startZone: 'Sheru Anna Tea Kadai',
    targetX: 138,
    targetZ: -66,
    targetLabel: 'Sheru Anna Tea Kadai',
    vehicleHint: 'bike',
    rewardCoins: 150,
    rewardXp: 45,
    cooldownMinutes: 4,
    icon: '☕',
  },
  {
    id: 'bus_commuter',
    title: 'Central Bus Stand Route',
    role: 'Bus Driver',
    description: 'Check in at Sheru Central Bus Stand and complete the main highway commuter loop.',
    startZone: 'Sheru Central Bus Stand',
    targetX: -116,
    targetZ: 46,
    targetLabel: 'Central Bus Stand Bays',
    vehicleHint: 'car',
    rewardCoins: 210,
    rewardXp: 65,
    cooldownMinutes: 6,
    icon: '🚌',
  },
  {
    id: 'island_ferry',
    title: 'Tropical Island Boat Guide',
    role: 'Tour Guide',
    description: 'Take visitors across the water to Sheru Tropical Island beach resort dock.',
    startZone: 'Sheru Tropical Island',
    targetX: 10,
    targetZ: 720,
    targetLabel: 'Tropical Island Pier',
    vehicleHint: 'boat',
    rewardCoins: 240,
    rewardXp: 75,
    cooldownMinutes: 6,
    icon: '🚤',
  },
  {
    id: 'forest_ranger',
    title: 'Waterfall Wildlife Explorer',
    role: 'Explorer',
    description: 'Trek through the dense jungle and survey the Forest Waterfall Reserve.',
    startZone: 'Forest & Waterfall Reserve',
    targetX: -540,
    targetZ: -520,
    targetLabel: 'Forest Waterfall Viewpoint',
    vehicleHint: 'walk',
    rewardCoins: 220,
    rewardXp: 70,
    cooldownMinutes: 6,
    icon: '🌿',
  },
  {
    id: 'auto_shuttle',
    title: 'Auto Stand City Shuttle',
    role: 'Auto Courier',
    description: 'Report to Sheru Auto Stand and assist local commuters heading to the Hospital.',
    startZone: 'Sheru Auto Stand',
    targetX: 126,
    targetZ: -32,
    targetLabel: 'Sheru Auto Stand',
    vehicleHint: 'cycle',
    rewardCoins: 140,
    rewardXp: 40,
    cooldownMinutes: 4,
    icon: '🛺',
  },
];

export const DAILY_REWARD_SCHEDULE = [
  {day: 1, coins: 100, label: 'Day 1 Welcome'},
  {day: 2, coins: 150, label: 'Day 2 Cruiser'},
  {day: 3, coins: 200, label: 'Day 3 Builder'},
  {day: 4, coins: 260, label: 'Day 4 Explorer'},
  {day: 5, coins: 320, label: 'Day 5 Neighbour'},
  {day: 6, coins: 400, label: 'Day 6 VIP Citizen'},
  {day: 7, coins: 650, label: 'Day 7 Royal Chest'},
];

function cleanText(val: unknown, maxLen: number, fallback = ''): string {
  if (typeof val !== 'string') return fallback;
  return val.replace(/[\u0000-\u001f\u007f]/g, ' ').trim().slice(0, maxLen) || fallback;
}

function cleanColor(val: unknown, fallback: string): string {
  if (typeof val === 'string' && HEX_COLOR_RE.test(val.trim())) {
    return val.trim().toLowerCase();
  }
  return fallback;
}

export function normalizeHandle(raw: unknown): string {
  return String(raw || '')
    .trim()
    .replace(/^@+/, '')
    .replace(/[^a-zA-Z0-9._]/g, '')
    .toLowerCase()
    .slice(0, 32);
}

/**
 * Deterministic permanent House ID derived from the immutable follower handle.
 * Never changes across sessions, deployments, or display name edits.
 */
export function makePermanentHouseId(houseHandle: string): string {
  const clean = normalizeHandle(houseHandle) || 'sheru_team__';
  const digest = crypto.createHash('sha256').update(`sheru-village-house-v1:${clean}`).digest('hex');
  return `SHV-${digest.slice(0, 6).toUpperCase()}`;
}

export function makeReferralCode(uid: string): string {
  const digest = crypto.createHash('sha256').update(`sheru-village-ref-v1:${uid}`).digest('hex');
  return `SHERU${digest.slice(0, 6).toUpperCase()}`;
}

export function getTodayKey(): string {
  return new Date().toISOString().slice(0, 10);
}

export function getYesterdayKey(): string {
  const d = new Date(Date.now() - 86_400_000);
  return d.toISOString().slice(0, 10);
}

export function getCurrentWeekKey(): string {
  const now = new Date();
  const d = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()));
  const dayNum = d.getUTCDay() || 7;
  d.setUTCDate(d.getUTCDate() + 4 - dayNum);
  const yearStart = new Date(Date.UTC(d.getUTCFullYear(), 0, 1));
  const weekNo = Math.ceil(((d.getTime() - yearStart.getTime()) / 86_400_000 + 1) / 7);
  return `${d.getUTCFullYear()}-W${String(weekNo).padStart(2, '0')}`;
}

export function parseFurnitureList(raw: unknown): FurnitureItem[] {
  let list: unknown[] = [];
  if (typeof raw === 'string') {
    try {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) list = parsed;
    } catch {
      return [];
    }
  } else if (Array.isArray(raw)) {
    list = raw;
  }
  const out: FurnitureItem[] = [];
  for (const item of list.slice(0, 24)) {
    if (!item || typeof item !== 'object') continue;
    const rec = item as Record<string, unknown>;
    const type = typeof rec.type === 'string' ? rec.type.trim() : '';
    if (!VALID_FURNITURE_TYPES.has(type)) continue;
    const x = Number(rec.x);
    const z = Number(rec.z);
    const rotY = Number(rec.rotY);
    const scale = Number(rec.scale);
    if (!Number.isFinite(x) || !Number.isFinite(z)) continue;
    out.push({
      id: cleanText(rec.id, 32, crypto.randomBytes(4).toString('hex')),
      type,
      x: Math.max(-15.5, Math.min(15.5, Number(x.toFixed(2)))),
      z: Math.max(-10.5, Math.min(10.5, Number(z.toFixed(2)))),
      rotY: Number.isFinite(rotY) ? Number(rotY.toFixed(2)) : 0,
      scale: Number.isFinite(scale) ? Math.max(0.75, Math.min(1.45, Number(scale.toFixed(2)))) : 1,
    });
  }
  return out;
}

// ============================================================================
// SERVER-AUTHORITATIVE WALLET CREDIT HELPER
// ============================================================================

export async function creditWallet(params: {
  uid: string;
  amount: number;
  xpDelta?: number;
  txType: string;
  description: string;
  refKey?: string;
}) {
  const db = getDb();
  const safeAmount = Math.trunc(params.amount);
  const safeXp = Math.max(0, Math.trunc(params.xpDelta || 0));

  const updated = await db
    .update(users)
    .set({
      coins: sql`GREATEST(0, ${users.coins} + ${safeAmount})`,
      xp: sql`${users.xp} + ${safeXp}`,
      lastSeenAt: new Date(),
    })
    .where(eq(users.uid, params.uid))
    .returning({coins: users.coins, xp: users.xp});

  const balanceAfter = updated[0]?.coins ?? 250;
  const xpAfter = updated[0]?.xp ?? 0;

  await db.insert(walletTransactions).values({
    uid: params.uid,
    amount: safeAmount,
    balanceAfter,
    txType: cleanText(params.txType, 32, 'reward'),
    description: cleanText(params.description, 140, 'Sheru Village Reward'),
    refKey: cleanText(params.refKey || '', 80, ''),
  });

  return {coins: balanceAfter, xp: xpAfter};
}

// ============================================================================
// PERMANENT HOUSES: CONFIG, CUSTOMIZATION, VISITS, GUESTBOOK, KNOCKS
// ============================================================================

export async function getOrCreateHouseConfig(rawHandle: string) {
  const handle = normalizeHandle(rawHandle);
  if (!handle) {
    throw new Error('Invalid house handle');
  }
  const db = getDb();
  const existing = await db
    .select()
    .from(houseConfigs)
    .where(eq(houseConfigs.houseHandle, handle))
    .limit(1);
  if (existing[0]) {
    return existing[0];
  }

  const houseId = makePermanentHouseId(handle);
  const ownerUid = `ig_${handle}`;
  const inserted = await db
    .insert(houseConfigs)
    .values({
      houseId,
      houseHandle: handle,
      ownerUid,
      houseType: handle === 'sheru_team__' ? 'royal_palace' : 'modern_villa',
      welcomeMessage:
        handle === 'sheru_team__'
          ? 'Welcome to Sheru Bhai Royal Aranmanai — Heart of Sheru Village!'
          : `Welcome to @${handle}'s permanent house in Sheru Village!`,
    })
    .onConflictDoNothing()
    .returning();

  if (inserted[0]) return inserted[0];
  const refetch = await db
    .select()
    .from(houseConfigs)
    .where(eq(houseConfigs.houseHandle, handle))
    .limit(1);
  return refetch[0];
}

export async function getHouseFullDetails(rawHandle: string, viewerUid?: string) {
  const handle = normalizeHandle(rawHandle);
  const cfg = await getOrCreateHouseConfig(handle);
  const db = getDb();

  const [recentVisits, guestbookRows, knocks, adminNotes] = await Promise.all([
    db
      .select()
      .from(houseVisits)
      .where(eq(houseVisits.houseHandle, handle))
      .orderBy(desc(houseVisits.id))
      .limit(15),
    db
      .select()
      .from(houseGuestbook)
      .where(eq(houseGuestbook.houseHandle, handle))
      .orderBy(desc(houseGuestbook.id))
      .limit(20),
    db
      .select()
      .from(houseKnockRequests)
      .where(and(eq(houseKnockRequests.houseHandle, handle), eq(houseKnockRequests.status, 'pending')))
      .orderBy(desc(houseKnockRequests.id))
      .limit(12),
    db
      .select()
      .from(adminHouseMessages)
      .where(or(eq(adminHouseMessages.targetHandle, handle), eq(adminHouseMessages.targetHandle, '__ALL__')))
      .orderBy(desc(adminHouseMessages.id))
      .limit(10),
  ]);

  const isOwner = Boolean(viewerUid && (viewerUid === `ig_${handle}` || viewerUid === cfg.ownerUid));
  const avgRating = cfg.ratingCount > 0 ? Number((cfg.ratingSum / cfg.ratingCount).toFixed(1)) : 5.0;

  return {
    config: {
      ...cfg,
      furniture: parseFurnitureList(cfg.furnitureJson),
      avgRating,
    },
    isOwner,
    recentVisits,
    guestbook: guestbookRows,
    pendingKnocks: isOwner ? knocks : [],
    adminMessages: adminNotes,
  };
}

export async function updateHouseCustomization(
  rawHandle: string,
  ownerUid: string,
  patch: {
    welcomeMessage?: unknown;
    entryPolicy?: unknown;
    wallColor?: unknown;
    floorStyle?: unknown;
    accentTheme?: unknown;
    furniture?: unknown;
  },
) {
  const handle = normalizeHandle(rawHandle);
  const existing = await getOrCreateHouseConfig(handle);
  if (ownerUid !== `ig_${handle}` && ownerUid !== existing.ownerUid) {
    throw new Error('Only the permanent house owner can customize this house.');
  }

  const nextWelcome =
    patch.welcomeMessage !== undefined
      ? cleanText(patch.welcomeMessage, 140, existing.welcomeMessage)
      : existing.welcomeMessage;
  const nextPolicy =
    typeof patch.entryPolicy === 'string' && VALID_ENTRY_POLICIES.has(patch.entryPolicy)
      ? patch.entryPolicy
      : existing.entryPolicy;
  const nextWall =
    patch.wallColor !== undefined ? cleanColor(patch.wallColor, existing.wallColor) : existing.wallColor;
  const nextFloor =
    typeof patch.floorStyle === 'string' && VALID_FLOOR_STYLES.has(patch.floorStyle)
      ? patch.floorStyle
      : existing.floorStyle;
  const nextAccent =
    patch.accentTheme !== undefined ? cleanColor(patch.accentTheme, existing.accentTheme) : existing.accentTheme;
  const nextFurniture =
    patch.furniture !== undefined
      ? JSON.stringify(parseFurnitureList(patch.furniture))
      : existing.furnitureJson;

  const db = getDb();
  const updated = await db
    .update(houseConfigs)
    .set({
      welcomeMessage: nextWelcome,
      entryPolicy: nextPolicy,
      wallColor: nextWall,
      floorStyle: nextFloor,
      accentTheme: nextAccent,
      furnitureJson: nextFurniture,
      updatedAt: new Date(),
    })
    .where(eq(houseConfigs.houseHandle, handle))
    .returning();

  const row = updated[0] || existing;
  return {
    ...row,
    furniture: parseFurnitureList(row.furnitureJson),
    avgRating: row.ratingCount > 0 ? Number((row.ratingSum / row.ratingCount).toFixed(1)) : 5.0,
  };
}

export async function recordHouseVisit(rawHandle: string, visitorUid: string, visitorName: string) {
  const handle = normalizeHandle(rawHandle);
  await getOrCreateHouseConfig(handle);
  const db = getDb();

  await db.insert(houseVisits).values({
    houseHandle: handle,
    visitorUid: cleanText(visitorUid, 96, 'guest'),
    visitorName: cleanText(visitorName, 40, 'Village Visitor'),
  });

  const updated = await db
    .update(houseConfigs)
    .set({
      visitCount: sql`${houseConfigs.visitCount} + 1`,
    })
    .where(eq(houseConfigs.houseHandle, handle))
    .returning({visitCount: houseConfigs.visitCount, houseId: houseConfigs.houseId});

  return {
    houseHandle: handle,
    houseId: updated[0]?.houseId || makePermanentHouseId(handle),
    visitCount: updated[0]?.visitCount ?? 1,
  };
}

export async function addHouseGuestbookEntry(params: {
  houseHandle: string;
  authorUid: string;
  authorName: string;
  message: string;
  rating: number;
}) {
  const handle = normalizeHandle(params.houseHandle);
  await getOrCreateHouseConfig(handle);
  const message = cleanText(params.message, 200, '');
  if (!message) {
    throw new Error('Please write a message for the house guestbook.');
  }
  const rating = Math.max(1, Math.min(5, Math.round(Number(params.rating) || 5)));

  const db = getDb();
  const inserted = await db
    .insert(houseGuestbook)
    .values({
      houseHandle: handle,
      authorUid: params.authorUid,
      authorName: cleanText(params.authorName, 40, 'Citizen'),
      message,
      rating,
    })
    .returning();

  await db
    .update(houseConfigs)
    .set({
      ratingSum: sql`${houseConfigs.ratingSum} + ${rating}`,
      ratingCount: sql`${houseConfigs.ratingCount} + 1`,
    })
    .where(eq(houseConfigs.houseHandle, handle));

  return inserted[0];
}

export async function createHouseKnockRequest(params: {
  houseHandle: string;
  visitorUid: string;
  visitorName: string;
  note?: string;
}) {
  const handle = normalizeHandle(params.houseHandle);
  await getOrCreateHouseConfig(handle);
  const db = getDb();
  const inserted = await db
    .insert(houseKnockRequests)
    .values({
      houseHandle: handle,
      visitorUid: params.visitorUid,
      visitorName: cleanText(params.visitorName, 40, 'Visitor'),
      note: cleanText(params.note, 120, 'Knock knock! Can I visit your house?'),
      status: 'pending',
    })
    .returning();
  return inserted[0];
}

export async function respondHouseKnockRequest(params: {
  knockId: number;
  houseHandle: string;
  ownerUid: string;
  accept: boolean;
}) {
  const handle = normalizeHandle(params.houseHandle);
  const cfg = await getOrCreateHouseConfig(handle);
  if (params.ownerUid !== `ig_${handle}` && params.ownerUid !== cfg.ownerUid) {
    throw new Error('Only the house owner can accept or decline visitors.');
  }
  const db = getDb();
  const updated = await db
    .update(houseKnockRequests)
    .set({
      status: params.accept ? 'accepted' : 'rejected',
      respondedAt: new Date(),
    })
    .where(and(eq(houseKnockRequests.id, params.knockId), eq(houseKnockRequests.houseHandle, handle)))
    .returning();

  if (!updated[0]) {
    throw new Error('Knock request not found.');
  }
  return updated[0];
}

export async function discoverHouses(limit = 24) {
  const db = getDb();
  const rows = await db
    .select()
    .from(houseConfigs)
    .orderBy(desc(houseConfigs.visitCount), desc(houseConfigs.updatedAt))
    .limit(limit);

  return rows.map((r) => ({
    houseId: r.houseId,
    houseHandle: r.houseHandle,
    houseType: r.houseType,
    welcomeMessage: r.welcomeMessage,
    entryPolicy: r.entryPolicy,
    wallColor: r.wallColor,
    floorStyle: r.floorStyle,
    visitCount: r.visitCount,
    ratingCount: r.ratingCount,
    avgRating: r.ratingCount > 0 ? Number((r.ratingSum / r.ratingCount).toFixed(1)) : 5.0,
    furnitureCount: parseFurnitureList(r.furnitureJson).length,
    updatedAt: r.updatedAt,
  }));
}

// ============================================================================
// DAILY REWARDS, STREAK CALENDAR & SERVER-VALIDATED WALLET
// ============================================================================

export async function getWalletAndRewardsState(uid: string) {
  const db = getDb();
  const today = getTodayKey();
  const yesterday = getYesterdayKey();

  const [userRows, rewardRows, txRows] = await Promise.all([
    db.select({coins: users.coins, xp: users.xp}).from(users).where(eq(users.uid, uid)).limit(1),
    db
      .select()
      .from(dailyRewards)
      .where(eq(dailyRewards.uid, uid))
      .orderBy(desc(dailyRewards.dayKey))
      .limit(14),
    db
      .select()
      .from(walletTransactions)
      .where(eq(walletTransactions.uid, uid))
      .orderBy(desc(walletTransactions.id))
      .limit(25),
  ]);

  const latest = rewardRows[0];
  const claimedToday = Boolean(latest && latest.dayKey === today);
  let currentStreak = 0;
  if (latest) {
    if (latest.dayKey === today || latest.dayKey === yesterday) {
      currentStreak = latest.streakDay;
    }
  }
  const nextStreakDay = claimedToday ? currentStreak : ((currentStreak % 7) + 1);

  return {
    coins: userRows[0]?.coins ?? 250,
    xp: userRows[0]?.xp ?? 0,
    todayKey: today,
    claimedToday,
    currentStreak,
    nextStreakDay,
    schedule: DAILY_REWARD_SCHEDULE,
    transactions: txRows,
  };
}

export async function claimDailyLoginReward(uid: string) {
  const db = getDb();
  const today = getTodayKey();
  const yesterday = getYesterdayKey();

  const recent = await db
    .select()
    .from(dailyRewards)
    .where(eq(dailyRewards.uid, uid))
    .orderBy(desc(dailyRewards.dayKey))
    .limit(2);

  const latest = recent[0];
  if (latest && latest.dayKey === today) {
    const state = await getWalletAndRewardsState(uid);
    return {alreadyClaimed: true, ...state};
  }

  const nextStreakDay =
    latest && latest.dayKey === yesterday ? ((latest.streakDay % 7) + 1) : 1;
  const sched = DAILY_REWARD_SCHEDULE[nextStreakDay - 1] || DAILY_REWARD_SCHEDULE[0];

  const inserted = await db
    .insert(dailyRewards)
    .values({
      uid,
      dayKey: today,
      streakDay: nextStreakDay,
      rewardCoins: sched.coins,
    })
    .onConflictDoNothing()
    .returning();

  if (!inserted[0]) {
    const state = await getWalletAndRewardsState(uid);
    return {alreadyClaimed: true, ...state};
  }

  await creditWallet({
    uid,
    amount: sched.coins,
    xpDelta: 35,
    txType: 'daily_reward',
    description: `${sched.label} (Day ${nextStreakDay} Streak)`,
    refKey: `daily:${today}`,
  });

  const state = await getWalletAndRewardsState(uid);
  return {
    alreadyClaimed: false,
    claimedCoins: sched.coins,
    streakDay: nextStreakDay,
    ...state,
  };
}

// ============================================================================
// VILLAGE JOBS & SERVER-SIDE COOLDOWN VALIDATION
// ============================================================================

export async function getVillageJobsState(uid: string) {
  const db = getDb();
  const recent = await db
    .select()
    .from(jobCompletions)
    .where(eq(jobCompletions.uid, uid))
    .orderBy(desc(jobCompletions.id))
    .limit(40);

  const lastByJob = new Map<string, Date>();
  const countByJob = new Map<string, number>();
  for (const row of recent) {
    if (!lastByJob.has(row.jobId)) {
      lastByJob.set(row.jobId, row.completedAt);
    }
    countByJob.set(row.jobId, (countByJob.get(row.jobId) || 0) + 1);
  }

  const now = Date.now();
  return {
    jobs: VILLAGE_JOBS.map((j) => {
      const last = lastByJob.get(j.id);
      const cooldownMs = j.cooldownMinutes * 60_000;
      const nextAvailableAt = last ? last.getTime() + cooldownMs : 0;
      const remainingSec = nextAvailableAt > now ? Math.ceil((nextAvailableAt - now) / 1000) : 0;
      return {
        ...j,
        completedCount: countByJob.get(j.id) || 0,
        remainingCooldownSec: remainingSec,
      };
    }),
  };
}

export async function completeVillageJob(uid: string, jobId: string) {
  const def = VILLAGE_JOBS.find((j) => j.id === jobId);
  if (!def) {
    throw new Error('Unknown village job.');
  }

  const db = getDb();
  const recent = await db
    .select()
    .from(jobCompletions)
    .where(and(eq(jobCompletions.uid, uid), eq(jobCompletions.jobId, def.id)))
    .orderBy(desc(jobCompletions.id))
    .limit(1);

  const cooldownMs = def.cooldownMinutes * 60_000;
  if (recent[0] && Date.now() - recent[0].completedAt.getTime() < cooldownMs) {
    const leftSec = Math.ceil((cooldownMs - (Date.now() - recent[0].completedAt.getTime())) / 1000);
    throw new Error(`Please wait ${leftSec}s before running ${def.title} again.`);
  }

  await db.insert(jobCompletions).values({
    uid,
    jobId: def.id,
    rewardCoins: def.rewardCoins,
    rewardXp: def.rewardXp,
  });

  const wallet = await creditWallet({
    uid,
    amount: def.rewardCoins,
    xpDelta: def.rewardXp,
    txType: 'job',
    description: `${def.role}: ${def.title}`,
    refKey: `job:${def.id}:${Date.now()}`,
  });

  return {
    job: def,
    rewardCoins: def.rewardCoins,
    rewardXp: def.rewardXp,
    coins: wallet.coins,
    xp: wallet.xp,
  };
}

// ============================================================================
// HOUSE OF THE WEEK COMPETITION & ANTI-FRAUD VOTING
// ============================================================================

export async function getWeeklyCompetitionState(viewerUid?: string) {
  const db = getDb();
  const weekKey = getCurrentWeekKey();

  const entries = await db
    .select()
    .from(houseCompetitionEntries)
    .where(eq(houseCompetitionEntries.weekKey, weekKey))
    .orderBy(desc(houseCompetitionEntries.votesCount), desc(houseCompetitionEntries.id))
    .limit(30);

  let votedEntryIds = new Set<number>();
  if (viewerUid) {
    const myVotes = await db
      .select({entryId: houseCompetitionVotes.entryId})
      .from(houseCompetitionVotes)
      .where(
        and(eq(houseCompetitionVotes.weekKey, weekKey), eq(houseCompetitionVotes.voterUid, viewerUid)),
      );
    votedEntryIds = new Set(myVotes.map((v) => v.entryId));
  }

  return {
    weekKey,
    entries: entries.map((e, idx) => ({
      ...e,
      rank: idx + 1,
      houseId: makePermanentHouseId(e.houseHandle),
      hasVoted: votedEntryIds.has(e.id),
    })),
  };
}

export async function submitHouseCompetitionEntry(params: {
  ownerUid: string;
  ownerName: string;
  houseHandle: string;
  category: string;
  caption: string;
  screenshotUrl: string;
}) {
  const handle = normalizeHandle(params.houseHandle);
  if (!handle) {
    throw new Error('Valid Instagram house handle required.');
  }
  if (params.ownerUid !== `ig_${handle}`) {
    throw new Error('You can only submit your own permanent house to House of the Week.');
  }
  const weekKey = getCurrentWeekKey();
  const category = VALID_COMP_CATEGORIES.has(params.category) ? params.category : 'best_design';
  const caption = cleanText(params.caption, 140, `Check out @${handle}'s house in Sheru Village!`);

  // Strict validation of screenshot payload (data:image/jpeg or data:image/png only, max ~450KB)
  let safeScreenshot = '';
  if (
    typeof params.screenshotUrl === 'string' &&
    /^data:image\/(jpeg|jpg|png|webp);base64,[A-Za-z0-9+/=]+$/.test(params.screenshotUrl) &&
    params.screenshotUrl.length <= 650_000
  ) {
    safeScreenshot = params.screenshotUrl;
  }

  const db = getDb();
  const existing = await db
    .select()
    .from(houseCompetitionEntries)
    .where(
      and(
        eq(houseCompetitionEntries.weekKey, weekKey),
        eq(houseCompetitionEntries.houseHandle, handle),
      ),
    )
    .limit(1);

  if (existing[0]) {
    const updated = await db
      .update(houseCompetitionEntries)
      .set({
        category,
        caption,
        ...(safeScreenshot ? {screenshotUrl: safeScreenshot} : {}),
      })
      .where(eq(houseCompetitionEntries.id, existing[0].id))
      .returning();
    return {entry: updated[0], isUpdate: true};
  }

  const inserted = await db
    .insert(houseCompetitionEntries)
    .values({
      weekKey,
      houseHandle: handle,
      ownerUid: params.ownerUid,
      ownerName: cleanText(params.ownerName, 40, `@${handle}`),
      category,
      caption,
      screenshotUrl: safeScreenshot,
    })
    .returning();

  await creditWallet({
    uid: params.ownerUid,
    amount: 100,
    xpDelta: 30,
    txType: 'competition',
    description: `House of the Week (${weekKey}) entry bonus`,
    refKey: `comp:${weekKey}:${handle}`,
  });

  return {entry: inserted[0], isUpdate: false};
}

export async function voteForHouseEntry(entryId: number, voterUid: string) {
  const db = getDb();
  const entryRows = await db
    .select()
    .from(houseCompetitionEntries)
    .where(eq(houseCompetitionEntries.id, entryId))
    .limit(1);

  const entry = entryRows[0];
  if (!entry) {
    throw new Error('Competition entry not found.');
  }
  if (entry.ownerUid === voterUid) {
    throw new Error('You cannot vote for your own house — invite friends to vote!');
  }

  const inserted = await db
    .insert(houseCompetitionVotes)
    .values({
      entryId: entry.id,
      weekKey: entry.weekKey,
      voterUid,
    })
    .onConflictDoNothing()
    .returning();

  if (!inserted[0]) {
    throw new Error('You already voted for this house this week.');
  }

  const updated = await db
    .update(houseCompetitionEntries)
    .set({
      votesCount: sql`${houseCompetitionEntries.votesCount} + 1`,
    })
    .where(eq(houseCompetitionEntries.id, entry.id))
    .returning({votesCount: houseCompetitionEntries.votesCount});

  // Small voter appreciation reward
  await creditWallet({
    uid: voterUid,
    amount: 25,
    xpDelta: 10,
    txType: 'competition',
    description: `Voted for @${entry.houseHandle} in House of the Week`,
    refKey: `vote:${entry.id}`,
  });

  return {
    entryId: entry.id,
    votesCount: updated[0]?.votesCount ?? entry.votesCount + 1,
  };
}

// ============================================================================
// REFERRAL SYSTEM (ANTI-FRAUD, SERVER-VALIDATED)
// ============================================================================

export async function getReferralState(uid: string) {
  const db = getDb();
  const code = makeReferralCode(uid);
  const [invitedRows, myClaim] = await Promise.all([
    db
      .select()
      .from(referrals)
      .where(eq(referrals.referrerUid, uid))
      .orderBy(desc(referrals.id))
      .limit(30),
    db.select().from(referrals).where(eq(referrals.referredUid, uid)).limit(1),
  ]);

  const totalEarned = invitedRows.reduce((sum, r) => sum + r.rewardCoins, 0);
  return {
    referralCode: code,
    alreadyReferred: Boolean(myClaim[0]),
    referredByCode: myClaim[0]?.referrerCode || '',
    totalReferrals: invitedRows.length,
    totalEarned,
    history: invitedRows,
  };
}

export async function claimReferralCode(referredUid: string, referredHandle: string, rawCode: string) {
  const code = cleanText(rawCode, 24, '').toUpperCase();
  if (!/^SHERU[A-F0-9]{6}$/.test(code)) {
    throw new Error('Invalid referral code format (example: SHERU1A2B3C).');
  }
  const ownCode = makeReferralCode(referredUid);
  if (code === ownCode) {
    throw new Error('You cannot use your own referral code.');
  }

  const db = getDb();
  const existingClaim = await db
    .select()
    .from(referrals)
    .where(eq(referrals.referredUid, referredUid))
    .limit(1);
  if (existingClaim[0]) {
    throw new Error('You have already redeemed a referral welcome bonus.');
  }

  // Locate referrer among registered citizens
  const allUsers = await db
    .select({uid: users.uid, handle: users.handle, displayName: users.displayName})
    .from(users)
    .limit(2000);
  const referrer = allUsers.find((u) => makeReferralCode(u.uid) === code);
  if (!referrer) {
    throw new Error('Referral code not found. Ask your friend to sign in to Sheru Village first.');
  }
  if (referrer.uid === referredUid) {
    throw new Error('Self-referrals are not permitted.');
  }

  const rewardCoins = 250;
  const inserted = await db
    .insert(referrals)
    .values({
      referrerUid: referrer.uid,
      referrerCode: code,
      referredUid,
      referredHandle: normalizeHandle(referredHandle) || referredUid,
      rewardCoins,
    })
    .onConflictDoNothing()
    .returning();

  if (!inserted[0]) {
    throw new Error('Referral bonus already claimed.');
  }

  await Promise.all([
    creditWallet({
      uid: referrer.uid,
      amount: rewardCoins,
      xpDelta: 80,
      txType: 'referral',
      description: `Friend @${normalizeHandle(referredHandle)} joined via your invite link!`,
      refKey: `ref:inviter:${referredUid}`,
    }),
    creditWallet({
      uid: referredUid,
      amount: 150,
      xpDelta: 50,
      txType: 'referral',
      description: `Welcome bonus from ${referrer.displayName}'s Sheru Village invite!`,
      refKey: `ref:invitee:${referrer.uid}`,
    }),
  ]);

  return {
    ok: true,
    referrerName: referrer.displayName,
    bonusCoins: 150,
    inviterCoins: rewardCoins,
  };
}

// ============================================================================
// ADMIN CUSTOMIZED FOLLOWER HOUSE MESSAGES
// ============================================================================

export function expandHouseMessageTemplate(
  rawText: string,
  targetHandle: string,
  originUrl: string,
): string {
  const cleanHandle = targetHandle === '__ALL__' ? 'villager' : normalizeHandle(targetHandle);
  const houseId = targetHandle === '__ALL__' ? 'SHV-VILLAGE' : makePermanentHouseId(cleanHandle);
  const baseOrigin = originUrl.replace(/\/+$/, '');
  const houseLink =
    targetHandle === '__ALL__'
      ? baseOrigin
      : `${baseOrigin}/?house=${encodeURIComponent(cleanHandle)}`;
  return rawText
    .replace(/\{\{\s*username\s*\}\}/gi, `@${cleanHandle}`)
    .replace(/\{\{\s*handle\s*\}\}/gi, cleanHandle)
    .replace(/\{\{\s*house_id\s*\}\}/gi, houseId)
    .replace(/\{\{\s*house_link\s*\}\}/gi, houseLink);
}

export async function createAdminHouseMessage(params: {
  targetHandle: string;
  title: string;
  message: string;
  houseNote?: string;
  badgeType?: string;
  ctaLabel?: string;
  createdBy?: string;
  originUrl: string;
}) {
  const isBroadcast = params.targetHandle.trim().toUpperCase() === '__ALL__';
  const normalizedTarget = isBroadcast ? '__ALL__' : normalizeHandle(params.targetHandle);
  if (!normalizedTarget) {
    throw new Error('Please specify a valid follower Instagram username or select Village Broadcast.');
  }

  const rawTitle = cleanText(params.title, 100, '');
  const rawMessage = cleanText(params.message, 600, '');
  if (!rawTitle || !rawMessage) {
    throw new Error('Both message title and customized message body are required.');
  }

  const expandedTitle = expandHouseMessageTemplate(rawTitle, normalizedTarget, params.originUrl);
  const expandedMessage = expandHouseMessageTemplate(rawMessage, normalizedTarget, params.originUrl);
  const expandedNote = expandHouseMessageTemplate(
    cleanText(params.houseNote || '', 140, ''),
    normalizedTarget,
    params.originUrl,
  );
  const badgeType =
    typeof params.badgeType === 'string' && VALID_BADGE_TYPES.has(params.badgeType)
      ? params.badgeType
      : 'welcome';
  const ctaLabel = cleanText(params.ctaLabel || 'Visit My House', 40, 'Visit My House');

  const db = getDb();
  const inserted = await db
    .insert(adminHouseMessages)
    .values({
      targetHandle: normalizedTarget,
      title: expandedTitle,
      message: expandedMessage,
      houseNote: expandedNote,
      badgeType,
      ctaLabel,
      isRead: false,
      createdBy: cleanText(params.createdBy || 'Sheru Admin', 48, 'Sheru Admin'),
    })
    .returning();

  // If targeted to a specific follower and a custom houseNote was provided, ensure house config exists
  if (!isBroadcast) {
    await getOrCreateHouseConfig(normalizedTarget);
  }

  return {
    ...inserted[0],
    houseId: isBroadcast ? 'SHV-ALL' : makePermanentHouseId(normalizedTarget),
  };
}

export async function listAdminHouseMessages(limit = 60) {
  const db = getDb();
  const rows = await db
    .select()
    .from(adminHouseMessages)
    .orderBy(desc(adminHouseMessages.id))
    .limit(limit);
  return rows.map((r) => ({
    ...r,
    houseId: r.targetHandle === '__ALL__' ? 'SHV-ALL' : makePermanentHouseId(r.targetHandle),
  }));
}

export async function deleteAdminHouseMessage(id: number) {
  const db = getDb();
  const deleted = await db
    .delete(adminHouseMessages)
    .where(eq(adminHouseMessages.id, id))
    .returning({id: adminHouseMessages.id});
  return {deleted: Boolean(deleted[0])};
}

export async function getFollowerHouseInbox(rawHandle: string) {
  const handle = normalizeHandle(rawHandle);
  const db = getDb();
  const rows = handle
    ? await db
        .select()
        .from(adminHouseMessages)
        .where(
          or(
            eq(adminHouseMessages.targetHandle, handle),
            eq(adminHouseMessages.targetHandle, '__ALL__'),
          ),
        )
        .orderBy(desc(adminHouseMessages.id))
        .limit(25)
    : await db
        .select()
        .from(adminHouseMessages)
        .where(eq(adminHouseMessages.targetHandle, '__ALL__'))
        .orderBy(desc(adminHouseMessages.id))
        .limit(15);

  return rows.map((r) => ({
    ...r,
    houseId: r.targetHandle === '__ALL__' ? 'SHV-ALL' : makePermanentHouseId(r.targetHandle),
  }));
}

export async function markFollowerMessageRead(id: number, rawHandle: string) {
  const handle = normalizeHandle(rawHandle);
  if (!handle) return {ok: false};
  const db = getDb();
  await db
    .update(adminHouseMessages)
    .set({isRead: true})
    .where(and(eq(adminHouseMessages.id, id), eq(adminHouseMessages.targetHandle, handle)));
  return {ok: true};
}

// =========================================================================
// 9. OPEN-WORLD INTERACTIVE ACTIVITIES REWARDS (SERVER-VALIDATED)
// =========================================================================
export interface ActivityRewardDef {
  id: string;
  title: string;
  coins: number;
  xp: number;
  cooldownSeconds: number;
}

const ACTIVITY_REWARDS: Record<string, ActivityRewardDef> = {
  fishing_catch: {
    id: 'fishing_catch',
    title: 'Pier Fishing Catch',
    coins: 75,
    xp: 25,
    cooldownSeconds: 12,
  },
  wildlife_photo: {
    id: 'wildlife_photo',
    title: 'Forest Wildlife Photo',
    coins: 90,
    xp: 30,
    cooldownSeconds: 15,
  },
  boat_ring_race: {
    id: 'boat_ring_race',
    title: 'Ocean Speedboat Ring Rush',
    coins: 220,
    xp: 65,
    cooldownSeconds: 60,
  },
  forest_safari: {
    id: 'forest_safari',
    title: 'Forest Treasure & Safari',
    coins: 200,
    xp: 60,
    cooldownSeconds: 60,
  },
  city_stunt_dash: {
    id: 'city_stunt_dash',
    title: 'City Highway Boost Dash',
    coins: 190,
    xp: 55,
    cooldownSeconds: 60,
  },
};

export async function claimActivityReward(uid: string, rawActivityId: string, rawDetail?: string) {
  const activityId = String(rawActivityId || '').trim().toLowerCase();
  const def = ACTIVITY_REWARDS[activityId];
  if (!def) {
    throw new Error('Unknown activity reward.');
  }

  const db = getDb();
  const jobKey = `act:${def.id}`;
  const lastRow = await db
    .select()
    .from(jobCompletions)
    .where(and(eq(jobCompletions.uid, uid), eq(jobCompletions.jobId, jobKey)))
    .orderBy(desc(jobCompletions.completedAt))
    .limit(1);

  const now = Date.now();
  if (lastRow[0]) {
    const elapsedSec = (now - new Date(lastRow[0].completedAt).getTime()) / 1000;
    if (elapsedSec < def.cooldownSeconds) {
      return {
        ok: true,
        alreadyRecent: true,
        coinsAwarded: 0,
        xpAwarded: 0,
        title: def.title,
      };
    }
  }

  const safeDetail = cleanText(rawDetail || '', 48, '');
  const label = safeDetail ? `${def.title} (${safeDetail})` : def.title;

  await db.insert(jobCompletions).values({
    uid,
    jobId: jobKey,
    rewardCoins: def.coins,
    rewardXp: def.xp,
  });

  const updated = await db
    .update(users)
    .set({
      coins: sql`${users.coins} + ${def.coins}`,
      xp: sql`${users.xp} + ${def.xp}`,
      lastSeenAt: new Date(),
    })
    .where(eq(users.uid, uid))
    .returning({coins: users.coins, xp: users.xp});

  const nextCoins = updated[0]?.coins ?? def.coins;
  const nextXp = updated[0]?.xp ?? def.xp;

  await db.insert(walletTransactions).values({
    uid,
    amount: def.coins,
    balanceAfter: nextCoins,
    txType: 'activity',
    description: label,
    refKey: `${jobKey}:${now}`,
  });

  return {
    ok: true,
    alreadyRecent: false,
    title: label,
    coinsAwarded: def.coins,
    xpAwarded: def.xp,
    coins: nextCoins,
    xp: nextXp,
  };
}


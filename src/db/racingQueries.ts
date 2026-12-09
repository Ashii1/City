import {and, asc, desc, eq, sql} from 'drizzle-orm';
import {getDb} from './index.ts';
import {raceResults, users, walletTransactions} from './schema.ts';

export interface RaceTrackDefinition {
  id: string;
  name: string;
  subtitle: string;
  category: 'circuit' | 'street' | 'highway' | 'drag';
  laps: number;
  distanceMeters: number;
  minValidMsCar: number;
  minValidMsBike: number;
  baseRewardCoins: number;
  baseRewardXp: number;
  vehicles: Array<'car' | 'bike'>;
}

export const RACE_TRACK_CATALOG: RaceTrackDefinition[] = [
  {
    id: 'motorsport_circuit',
    name: 'Sheru International Circuit',
    subtitle: 'Dedicated FIA Track • Pit Lane & Grandstands',
    category: 'circuit',
    laps: 3,
    distanceMeters: 2280,
    minValidMsCar: 22000,
    minValidMsBike: 20000,
    baseRewardCoins: 240,
    baseRewardXp: 150,
    vehicles: ['car', 'bike'],
  },
  {
    id: 'downtown_circuit',
    name: 'Downtown Sheru Street GP',
    subtitle: 'Open-City 4-Avenue Traffic-Free Loop',
    category: 'street',
    laps: 2,
    distanceMeters: 1680,
    minValidMsCar: 16000,
    minValidMsBike: 15000,
    baseRewardCoins: 190,
    baseRewardXp: 120,
    vehicles: ['car', 'bike'],
  },
  {
    id: 'nh44_sprint',
    name: 'NH-44 Chennai → Kanyakumari',
    subtitle: 'Tamil Nadu Intercity High-Speed Sprint',
    category: 'highway',
    laps: 1,
    distanceMeters: 1480,
    minValidMsCar: 13500,
    minValidMsBike: 12500,
    baseRewardCoins: 210,
    baseRewardXp: 135,
    vehicles: ['car', 'bike'],
  },
  {
    id: 'drag_strip',
    name: 'Sheru Quarter-Mile Drag',
    subtitle: 'Pure Top-Speed Acceleration Showdown',
    category: 'drag',
    laps: 1,
    distanceMeters: 420,
    minValidMsCar: 3800,
    minValidMsBike: 3500,
    baseRewardCoins: 130,
    baseRewardXp: 85,
    vehicles: ['car', 'bike'],
  },
];

export const RACE_TRACK_MAP = new Map<string, RaceTrackDefinition>(
  RACE_TRACK_CATALOG.map((t) => [t.id, t]),
);

export function computeLeagueTier(totalXp: number): {
  tier: 'Bronze' | 'Silver' | 'Gold';
  nextTier: string | null;
  nextTierXp: number | null;
  progressPct: number;
} {
  const xp = Math.max(0, Math.floor(totalXp));
  if (xp >= 1500) {
    return {tier: 'Gold', nextTier: null, nextTierXp: null, progressPct: 100};
  }
  if (xp >= 500) {
    return {
      tier: 'Silver',
      nextTier: 'Gold',
      nextTierXp: 1500,
      progressPct: Math.min(100, Math.round(((xp - 500) / 1000) * 100)),
    };
  }
  return {
    tier: 'Bronze',
    nextTier: 'Silver',
    nextTierXp: 500,
    progressPct: Math.min(100, Math.round((xp / 500) * 100)),
  };
}

function cleanText(val: unknown, maxLen: number, fallback: string): string {
  if (typeof val !== 'string') return fallback;
  const s = val.replace(/[\u0000-\u001F\u007F<>]/g, '').trim();
  return s ? s.slice(0, maxLen) : fallback;
}

export interface SubmitRaceResultInput {
  raceSessionId: string;
  uid: string;
  displayName: string;
  trackId: string;
  vehicleType: string;
  placement: number;
  totalRacers: number;
  lapsCompleted: number;
  elapsedMs: number;
  bestLapMs: number;
  isMultiplayer: boolean;
  difficulty: string;
}

export async function saveVerifiedRaceResult(input: SubmitRaceResultInput) {
  const db = getDb();
  const track = RACE_TRACK_MAP.get(input.trackId);
  if (!track) {
    throw new Error('Unknown track ID.');
  }

  const vehicleType = input.vehicleType === 'bike' ? 'bike' : input.vehicleType === 'car' ? 'car' : '';
  if (!vehicleType) {
    throw new Error('Invalid vehicle type.');
  }

  const raceSessionId = cleanText(input.raceSessionId, 80, '');
  if (!raceSessionId || raceSessionId.length < 8) {
    throw new Error('Invalid race session ID.');
  }

  const uid = cleanText(input.uid, 96, '');
  if (!uid) {
    throw new Error('Invalid player identifier.');
  }

  const displayName = cleanText(input.displayName, 40, 'Sheru Racer');
  const totalRacers = Math.max(1, Math.min(4, Math.floor(Number(input.totalRacers) || 4)));
  const placement = Math.max(1, Math.min(totalRacers, Math.floor(Number(input.placement) || totalRacers)));
  const lapsCompleted = Math.floor(Number(input.lapsCompleted) || 0);
  const elapsedMs = Math.floor(Number(input.elapsedMs) || 0);
  const bestLapMs = Math.floor(Number(input.bestLapMs) || elapsedMs);

  // Server-side anti-cheat sanity checks
  if (lapsCompleted !== track.laps) {
    throw new Error(`Invalid lap count (${lapsCompleted}/${track.laps}).`);
  }
  const minValidMs = vehicleType === 'bike' ? track.minValidMsBike : track.minValidMsCar;
  if (!Number.isFinite(elapsedMs) || elapsedMs < minValidMs || elapsedMs > 1800000) {
    throw new Error('Race finish time failed anti-cheat validation.');
  }
  const safeBestLapMs = Math.max(Math.floor(minValidMs / track.laps), Math.min(elapsedMs, bestLapMs));

  const difficulty =
    input.difficulty === 'beginner' ||
    input.difficulty === 'pro' ||
    input.difficulty === 'expert' ||
    input.difficulty === 'multiplayer'
      ? input.difficulty
      : 'pro';

  // Server-authoritative reward calculation
  const placeMultiplier = placement === 1 ? 1.0 : placement === 2 ? 0.68 : placement === 3 ? 0.45 : 0.25;
  const diffMultiplier =
    difficulty === 'multiplayer' ? 1.3 : difficulty === 'expert' ? 1.25 : difficulty === 'pro' ? 1.0 : 0.8;
  const coinsEarned = Math.round(track.baseRewardCoins * placeMultiplier * diffMultiplier);
  const xpEarned = Math.round(track.baseRewardXp * placeMultiplier * diffMultiplier);

  // Check for duplicate claim on this raceSessionId + uid
  const existing = await db
    .select()
    .from(raceResults)
    .where(and(eq(raceResults.raceSessionId, raceSessionId), eq(raceResults.uid, uid)))
    .limit(1);

  if (existing.length > 0) {
    const profile = await getPlayerRacingProfile(uid);
    return {
      duplicate: true,
      result: existing[0],
      isPersonalBest: false,
      profile,
    };
  }

  // Check current personal best BEFORE insert
  const prevBestRows = await db
    .select({minElapsed: sql<number>`min(${raceResults.elapsedMs})`})
    .from(raceResults)
    .where(
      and(
        eq(raceResults.uid, uid),
        eq(raceResults.trackId, track.id),
        eq(raceResults.vehicleType, vehicleType),
      ),
    );
  const prevBest = prevBestRows[0]?.minElapsed ? Number(prevBestRows[0].minElapsed) : null;
  const isPersonalBest = prevBest === null || elapsedMs < prevBest;

  const [inserted] = await db
    .insert(raceResults)
    .values({
      raceSessionId,
      uid,
      displayName,
      trackId: track.id,
      vehicleType,
      placement,
      totalRacers,
      lapsCompleted,
      elapsedMs,
      bestLapMs: safeBestLapMs,
      xpEarned,
      coinsEarned,
      isMultiplayer: Boolean(input.isMultiplayer),
      difficulty,
    })
    .returning();

  // Award verified coins & XP into existing user wallet if registered player exists
  try {
    const [existingUser] = await db.select().from(users).where(eq(users.uid, uid)).limit(1);
    if (existingUser) {
      const nextCoins = (existingUser.coins || 0) + coinsEarned;
      const nextXp = (existingUser.xp || 0) + xpEarned;
      await db
        .update(users)
        .set({coins: nextCoins, xp: nextXp, lastSeenAt: new Date()})
        .where(eq(users.uid, uid));
      await db.insert(walletTransactions).values({
        uid,
        amount: coinsEarned,
        balanceAfter: nextCoins,
        txType: 'racing_league',
        description: `Racing League #${placement} (${track.name})`,
        refKey: raceSessionId,
      });
    }
  } catch {
    // Non-blocking for guest/unregistered racers; race result is still recorded
  }

  const profile = await getPlayerRacingProfile(uid);
  return {
    duplicate: false,
    result: inserted,
    isPersonalBest,
    profile,
  };
}

export async function getRacingLeaderboard(trackId?: string, vehicleType?: string, limit = 20) {
  const db = getDb();
  const safeLimit = Math.max(1, Math.min(50, Math.floor(limit)));
  const conditions = [];
  if (trackId && RACE_TRACK_MAP.has(trackId)) {
    conditions.push(eq(raceResults.trackId, trackId));
  }
  if (vehicleType === 'car' || vehicleType === 'bike') {
    conditions.push(eq(raceResults.vehicleType, vehicleType));
  }

  const rows = await db
    .select({
      id: raceResults.id,
      uid: raceResults.uid,
      displayName: raceResults.displayName,
      trackId: raceResults.trackId,
      vehicleType: raceResults.vehicleType,
      placement: raceResults.placement,
      elapsedMs: raceResults.elapsedMs,
      bestLapMs: raceResults.bestLapMs,
      xpEarned: raceResults.xpEarned,
      isMultiplayer: raceResults.isMultiplayer,
      createdAt: raceResults.createdAt,
    })
    .from(raceResults)
    .where(conditions.length > 0 ? and(...conditions) : undefined)
    .orderBy(asc(raceResults.elapsedMs), desc(raceResults.createdAt))
    .limit(safeLimit);

  return rows;
}

export async function getPlayerRacingProfile(uid: string) {
  const db = getDb();
  const cleanUid = cleanText(uid, 96, '');
  if (!cleanUid) {
    return {
      uid: '',
      totalRaces: 0,
      wins: 0,
      podiums: 0,
      totalXp: 0,
      totalCoins: 0,
      league: computeLeagueTier(0),
      personalBests: {} as Record<string, number>,
    };
  }

  const rows = await db
    .select({
      trackId: raceResults.trackId,
      vehicleType: raceResults.vehicleType,
      placement: raceResults.placement,
      elapsedMs: raceResults.elapsedMs,
      xpEarned: raceResults.xpEarned,
      coinsEarned: raceResults.coinsEarned,
    })
    .from(raceResults)
    .where(eq(raceResults.uid, cleanUid));

  let wins = 0;
  let podiums = 0;
  let totalXp = 0;
  let totalCoins = 0;
  const personalBests: Record<string, number> = {};

  for (const r of rows) {
    if (r.placement === 1) wins += 1;
    if (r.placement <= 3) podiums += 1;
    totalXp += Number(r.xpEarned || 0);
    totalCoins += Number(r.coinsEarned || 0);
    const key = `${r.trackId}:${r.vehicleType}`;
    if (!personalBests[key] || r.elapsedMs < personalBests[key]) {
      personalBests[key] = r.elapsedMs;
    }
  }

  return {
    uid: cleanUid,
    totalRaces: rows.length,
    wins,
    podiums,
    totalXp,
    totalCoins,
    league: computeLeagueTier(totalXp),
    personalBests,
  };
}

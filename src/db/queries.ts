import {and, desc, eq, or, sql} from 'drizzle-orm';
import {getDb} from './index.ts';
import {chatMessages, friendships, missionClaims, users} from './schema.ts';

export interface DailyMissionDef {
  id: string;
  title: string;
  description: string;
  rewardCoins: number;
  rewardXp: number;
  icon: string;
}

export const DAILY_MISSIONS: DailyMissionDef[] = [
  {
    id: 'meet_sheru',
    title: 'Visit Royal Aranmanai',
    description: 'Visit Sheru Bhai at the Royal Aranmanai Palace',
    rewardCoins: 150,
    rewardXp: 40,
    icon: '🦁',
  },
  {
    id: 'visit_island',
    title: 'Tropical Island Explorer',
    description: 'Travel across the ocean to Sheru Tropical Island',
    rewardCoins: 200,
    rewardXp: 60,
    icon: '🏝️',
  },
  {
    id: 'drive_vehicle',
    title: 'City Cruiser',
    description: 'Drive a Sports Car, Superbike, or Cycle in Sheru City',
    rewardCoins: 150,
    rewardXp: 50,
    icon: '🏎️',
  },
  {
    id: 'sail_boat',
    title: 'Speedboat Captain',
    description: 'Take a Speedboat out on the River or Ocean Bay',
    rewardCoins: 200,
    rewardXp: 60,
    icon: '🚤',
  },
  {
    id: 'forest_waterfall',
    title: 'Forest Waterfall Trek',
    description: 'Discover the Forest Waterfall & Wildlife Reserve',
    rewardCoins: 220,
    rewardXp: 70,
    icon: '🌊',
  },
  {
    id: 'visit_house',
    title: 'Neighbor House Visit',
    description: 'Step inside any follower villa interior in Sheru City',
    rewardCoins: 160,
    rewardXp: 45,
    icon: '🏠',
  },
  {
    id: 'play_cricket',
    title: 'Stadium Striker',
    description: 'Play a match at Sheru Floodlit Cricket Ground',
    rewardCoins: 180,
    rewardXp: 55,
    icon: '🏏',
  },
];

const HEX_COLOR_RE = /^#[0-9a-fA-F]{6}$/;

const AVATAR_MODEL_ID_RE = /^human_(0[0-2][0-9]|03[0-5])$/;

function sanitizeAvatarModelId(value: unknown, fallback = 'human_001'): string {
  if (typeof value === 'string') {
    const clean = value.trim().toLowerCase();
    if (AVATAR_MODEL_ID_RE.test(clean) && clean !== 'human_000') {
      return clean;
    }
  }
  return fallback;
}

function sanitizeColor(value: unknown, fallback: string): string {
  if (typeof value === 'string' && HEX_COLOR_RE.test(value.trim())) {
    return value.trim().toLowerCase();
  }
  return fallback;
}

function sanitizeText(value: unknown, maxLen: number, fallback = ''): string {
  if (typeof value !== 'string') return fallback;
  const cleaned = value.replace(/[\u0000-\u001f\u007f]/g, ' ').trim();
  return cleaned.slice(0, maxLen) || fallback;
}

function makeDefaultHandle(displayName: string, uid: string): string {
  const base = displayName
    .toLowerCase()
    .replace(/[^a-z0-9_]/g, '')
    .slice(0, 16);
  const suffix = uid.replace(/[^a-zA-Z0-9]/g, '').toLowerCase().slice(0, 4) || 'city';
  return `${base || 'citizen'}_${suffix}`;
}

export function getTodayDayKey(): string {
  return new Date().toISOString().slice(0, 10);
}

export function makeDmChannel(uidA: string, uidB: string): string {
  const [first, second] = [uidA, uidB].sort();
  return `dm:${first}:${second}`;
}

export async function getOrCreateUser(params: {
  uid: string;
  email?: string;
  displayName?: string;
  photoUrl?: string;
}) {
  try {
    const db = getDb();
    const existing = await db.select().from(users).where(eq(users.uid, params.uid)).limit(1);
    if (existing[0]) {
      const updated = await db
        .update(users)
        .set({
          lastSeenAt: new Date(),
          ...(params.photoUrl && !existing[0].photoUrl ? {photoUrl: params.photoUrl.slice(0, 500)} : {}),
        })
        .where(eq(users.uid, params.uid))
        .returning();
      return updated[0] || existing[0];
    }

    const displayName = sanitizeText(params.displayName, 36, 'Sheru Citizen');
    const email = sanitizeText(params.email, 160, '');
    const handle = makeDefaultHandle(displayName, params.uid);
    const photoUrl = sanitizeText(params.photoUrl, 500, '');

    const inserted = await db
      .insert(users)
      .values({
        uid: params.uid,
        email,
        displayName,
        handle,
        photoUrl,
      })
      .onConflictDoNothing()
      .returning();

    if (inserted[0]) return inserted[0];
    const refetch = await db.select().from(users).where(eq(users.uid, params.uid)).limit(1);
    return refetch[0];
  } catch (error) {
    throw new Error('Failed to load player profile', {cause: error});
  }
}

export async function updateUserProfile(
  uid: string,
  patch: {
    displayName?: unknown;
    avatarShirt?: unknown;
    avatarPants?: unknown;
    avatarSkin?: unknown;
    avatarHair?: unknown;
    avatarModelId?: unknown;
    houseHandle?: unknown;
    bio?: unknown;
  },
) {
  try {
    const db = getDb();
    const existing = await db.select().from(users).where(eq(users.uid, uid)).limit(1);
    if (!existing[0]) {
      throw new Error('Profile not found');
    }
    const cur = existing[0];
    const nextHouse =
      typeof patch.houseHandle === 'string'
        ? patch.houseHandle.trim().replace(/^@+/, '').replace(/[^a-zA-Z0-9._]/g, '').slice(0, 32)
        : cur.houseHandle;

    const updated = await db
      .update(users)
      .set({
        displayName:
          patch.displayName !== undefined
            ? sanitizeText(patch.displayName, 36, cur.displayName)
            : cur.displayName,
        avatarShirt:
          patch.avatarShirt !== undefined
            ? sanitizeColor(patch.avatarShirt, cur.avatarShirt)
            : cur.avatarShirt,
        avatarPants:
          patch.avatarPants !== undefined
            ? sanitizeColor(patch.avatarPants, cur.avatarPants)
            : cur.avatarPants,
        avatarSkin:
          patch.avatarSkin !== undefined
            ? sanitizeColor(patch.avatarSkin, cur.avatarSkin)
            : cur.avatarSkin,
        avatarHair:
          patch.avatarHair !== undefined
            ? sanitizeColor(patch.avatarHair, cur.avatarHair)
            : cur.avatarHair,
        avatarModelId:
          patch.avatarModelId !== undefined
            ? sanitizeAvatarModelId(patch.avatarModelId, cur.avatarModelId || 'human_001')
            : cur.avatarModelId || 'human_001',
        houseHandle: nextHouse,
        bio: patch.bio !== undefined ? sanitizeText(patch.bio, 120, cur.bio) : cur.bio,
        lastSeenAt: new Date(),
      })
      .where(eq(users.uid, uid))
      .returning();
    return updated[0];
  } catch (error) {
    throw new Error('Failed to update player profile', {cause: error});
  }
}

export async function listCitizens(limit = 60) {
  try {
    const db = getDb();
    return await db
      .select({
        uid: users.uid,
        displayName: users.displayName,
        handle: users.handle,
        photoUrl: users.photoUrl,
        avatarShirt: users.avatarShirt,
        avatarPants: users.avatarPants,
        avatarSkin: users.avatarSkin,
        avatarHair: users.avatarHair,
        houseHandle: users.houseHandle,
        bio: users.bio,
        coins: users.coins,
        xp: users.xp,
        lastSeenAt: users.lastSeenAt,
      })
      .from(users)
      .orderBy(desc(users.lastSeenAt))
      .limit(limit);
  } catch (error) {
    throw new Error('Failed to list citizens', {cause: error});
  }
}

export async function getFriendsState(uid: string) {
  try {
    const db = getDb();
    const rows = await db
      .select()
      .from(friendships)
      .where(or(eq(friendships.requesterUid, uid), eq(friendships.addresseeUid, uid)));

    const peerUids = Array.from(
      new Set(rows.map((r) => (r.requesterUid === uid ? r.addresseeUid : r.requesterUid))),
    );
    const peerMap = new Map<
      string,
      {
        uid: string;
        displayName: string;
        handle: string;
        photoUrl: string;
        houseHandle: string;
        coins: number;
      }
    >();

    if (peerUids.length > 0) {
      const allUsers = await db
        .select({
          uid: users.uid,
          displayName: users.displayName,
          handle: users.handle,
          photoUrl: users.photoUrl,
          houseHandle: users.houseHandle,
          coins: users.coins,
        })
        .from(users);
      for (const u of allUsers) {
        if (peerUids.includes(u.uid)) {
          peerMap.set(u.uid, u);
        }
      }
    }

    const friends: Array<{
      uid: string;
      displayName: string;
      handle: string;
      photoUrl: string;
      houseHandle: string;
      coins: number;
      since: Date;
    }> = [];
    const incoming: Array<{
      id: number;
      uid: string;
      displayName: string;
      handle: string;
      photoUrl: string;
    }> = [];
    const outgoing: Array<{
      id: number;
      uid: string;
      displayName: string;
      handle: string;
      photoUrl: string;
    }> = [];

    for (const row of rows) {
      const peerUid = row.requesterUid === uid ? row.addresseeUid : row.requesterUid;
      const peer = peerMap.get(peerUid);
      if (!peer) continue;
      if (row.status === 'accepted') {
        friends.push({...peer, since: row.createdAt});
      } else if (row.addresseeUid === uid) {
        incoming.push({
          id: row.id,
          uid: peer.uid,
          displayName: peer.displayName,
          handle: peer.handle,
          photoUrl: peer.photoUrl,
        });
      } else {
        outgoing.push({
          id: row.id,
          uid: peer.uid,
          displayName: peer.displayName,
          handle: peer.handle,
          photoUrl: peer.photoUrl,
        });
      }
    }

    return {friends, incoming, outgoing};
  } catch (error) {
    throw new Error('Failed to load friends list', {cause: error});
  }
}

export async function requestFriend(requesterUid: string, targetUid: string) {
  if (!targetUid || requesterUid === targetUid) {
    throw new Error('Cannot add yourself as a friend');
  }
  try {
    const db = getDb();
    const targetExists = await db.select({uid: users.uid}).from(users).where(eq(users.uid, targetUid)).limit(1);
    if (!targetExists[0]) {
      throw new Error('Player account not found');
    }

    const existing = await db
      .select()
      .from(friendships)
      .where(
        or(
          and(eq(friendships.requesterUid, requesterUid), eq(friendships.addresseeUid, targetUid)),
          and(eq(friendships.requesterUid, targetUid), eq(friendships.addresseeUid, requesterUid)),
        ),
      )
      .limit(1);

    if (existing[0]) {
      if (existing[0].status === 'accepted') {
        return {status: 'accepted'};
      }
      if (existing[0].addresseeUid === requesterUid) {
        await db
          .update(friendships)
          .set({status: 'accepted'})
          .where(eq(friendships.id, existing[0].id));
        return {status: 'accepted'};
      }
      return {status: 'pending'};
    }

    await db.insert(friendships).values({
      requesterUid,
      addresseeUid: targetUid,
      status: 'pending',
    });
    return {status: 'pending'};
  } catch (error) {
    if (error instanceof Error && error.message === 'Player account not found') {
      throw error;
    }
    throw new Error('Failed to send friend request', {cause: error});
  }
}

export async function respondFriend(uid: string, requesterUid: string, accept: boolean) {
  try {
    const db = getDb();
    const existing = await db
      .select()
      .from(friendships)
      .where(and(eq(friendships.requesterUid, requesterUid), eq(friendships.addresseeUid, uid)))
      .limit(1);

    if (!existing[0]) {
      throw new Error('Friend request not found');
    }

    if (accept) {
      await db
        .update(friendships)
        .set({status: 'accepted'})
        .where(eq(friendships.id, existing[0].id));
      return {status: 'accepted'};
    }

    await db.delete(friendships).where(eq(friendships.id, existing[0].id));
    return {status: 'declined'};
  } catch (error) {
    throw new Error('Failed to respond to friend request', {cause: error});
  }
}

export async function removeFriend(uid: string, targetUid: string) {
  try {
    const db = getDb();
    await db
      .delete(friendships)
      .where(
        or(
          and(eq(friendships.requesterUid, uid), eq(friendships.addresseeUid, targetUid)),
          and(eq(friendships.requesterUid, targetUid), eq(friendships.addresseeUid, uid)),
        ),
      );
    return {removed: true};
  } catch (error) {
    throw new Error('Failed to remove friend', {cause: error});
  }
}

export async function saveChatMessage(input: {
  channel: string;
  senderUid: string;
  senderName: string;
  senderPhoto?: string;
  body: string;
  posX?: number;
  posZ?: number;
}) {
  try {
    const db = getDb();
    const cleanBody = sanitizeText(input.body, 220, '');
    if (!cleanBody) {
      throw new Error('Empty chat message');
    }
    const inserted = await db
      .insert(chatMessages)
      .values({
        channel: sanitizeText(input.channel, 120, 'global'),
        senderUid: sanitizeText(input.senderUid, 128, 'guest'),
        senderName: sanitizeText(input.senderName, 40, 'Citizen'),
        senderPhoto: sanitizeText(input.senderPhoto, 500, ''),
        body: cleanBody,
        posX: Number.isFinite(input.posX) ? Number(input.posX) : 0,
        posZ: Number.isFinite(input.posZ) ? Number(input.posZ) : 0,
      })
      .returning();
    return inserted[0];
  } catch (error) {
    throw new Error('Failed to save chat message', {cause: error});
  }
}

export async function getChatHistory(channel: string, limit = 40) {
  try {
    const db = getDb();
    const rows = await db
      .select()
      .from(chatMessages)
      .where(eq(chatMessages.channel, channel))
      .orderBy(desc(chatMessages.id))
      .limit(limit);
    return rows.reverse();
  } catch (error) {
    throw new Error('Failed to fetch chat history', {cause: error});
  }
}

export async function getMissionsState(uid: string) {
  try {
    const db = getDb();
    const dayKey = getTodayDayKey();
    const claims = await db
      .select()
      .from(missionClaims)
      .where(and(eq(missionClaims.uid, uid), eq(missionClaims.dayKey, dayKey)));
    const claimedSet = new Set(claims.map((c) => c.missionId));

    const userRow = await db
      .select({coins: users.coins, xp: users.xp})
      .from(users)
      .where(eq(users.uid, uid))
      .limit(1);

    return {
      dayKey,
      coins: userRow[0]?.coins ?? 250,
      xp: userRow[0]?.xp ?? 0,
      missions: DAILY_MISSIONS.map((m) => ({
        ...m,
        claimed: claimedSet.has(m.id),
      })),
    };
  } catch (error) {
    throw new Error('Failed to fetch daily missions', {cause: error});
  }
}

export async function claimMission(uid: string, missionId: string) {
  const def = DAILY_MISSIONS.find((m) => m.id === missionId);
  if (!def) {
    throw new Error('Invalid mission ID');
  }
  try {
    const db = getDb();
    const dayKey = getTodayDayKey();
    const inserted = await db
      .insert(missionClaims)
      .values({
        uid,
        missionId: def.id,
        dayKey,
        rewardCoins: def.rewardCoins,
      })
      .onConflictDoNothing()
      .returning();

    if (!inserted[0]) {
      const current = await db
        .select({coins: users.coins, xp: users.xp})
        .from(users)
        .where(eq(users.uid, uid))
        .limit(1);
      return {
        alreadyClaimed: true,
        coins: current[0]?.coins ?? 250,
        xp: current[0]?.xp ?? 0,
      };
    }

    const updated = await db
      .update(users)
      .set({
        coins: sql`${users.coins} + ${def.rewardCoins}`,
        xp: sql`${users.xp} + ${def.rewardXp}`,
        lastSeenAt: new Date(),
      })
      .where(eq(users.uid, uid))
      .returning({coins: users.coins, xp: users.xp});

    return {
      alreadyClaimed: false,
      rewardCoins: def.rewardCoins,
      rewardXp: def.rewardXp,
      coins: updated[0]?.coins ?? 250,
      xp: updated[0]?.xp ?? 0,
    };
  } catch (error) {
    throw new Error('Failed to claim mission reward', {cause: error});
  }
}

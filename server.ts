import crypto from 'node:crypto';
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import zlib from 'node:zlib';
import dotenv from 'dotenv';
import express from 'express';
import {WebSocket, WebSocketServer} from 'ws';
import {
  extractBearerToken,
  extractClientIp,
  getFollowersPublicPath,
  handleAdminLogin,
  handleAdminLogout,
  handleAdminSetup,
  handleAdminStatus,
  handleFollowersUpload,
  isTokenValid,
} from './api/_lib/followersServer.ts';
import {
  addHouseGuestbookEntry,
  claimActivityReward,
  claimDailyLoginReward,
  claimReferralCode,
  completeVillageJob,
  createAdminHouseMessage,
  createHouseKnockRequest,
  deleteAdminHouseMessage,
  discoverHouses,
  getFollowerHouseInbox,
  getHouseFullDetails,
  getReferralState,
  getVillageJobsState,
  getWalletAndRewardsState,
  getWeeklyCompetitionState,
  listAdminHouseMessages,
  makePermanentHouseId,
  markFollowerMessageRead,
  recordHouseVisit,
  respondHouseKnockRequest,
  submitHouseCompetitionEntry,
  updateHouseCustomization,
  voteForHouseEntry,
} from './src/db/villageQueries.ts';
import {
  claimMission,
  getChatHistory,
  getFriendsState,
  getMissionsState,
  getOrCreateUser,
  listCitizens,
  makeDmChannel,
  removeFriend,
  requestFriend,
  respondFriend,
  saveChatMessage,
  updateUserProfile,
} from './src/db/queries.ts';
import {
  RACE_TRACK_CATALOG,
  getPlayerRacingProfile,
  getRacingLeaderboard,
  saveVerifiedRaceResult,
} from './src/db/racingQueries.ts';
import {
  type AuthRequest,
  createPlayerSessionToken,
  normalizeInstaHandle,
  requireAuth,
  verifyBearerPlayerToken,
  verifyPlayerSessionToken,
} from './src/middleware/auth.ts';

dotenv.config();

const PORT = Number(process.env.PORT) || 3000;
const DIST_DIR = path.resolve(process.cwd(), 'dist');

type PlayerMode = 'walk' | 'car' | 'bike' | 'cycle' | 'bus' | 'boat' | 'swim' | 'interior';
const VALID_MODES = new Set<PlayerMode>(['walk', 'car', 'bike', 'cycle', 'bus', 'boat', 'swim', 'interior']);
const VALID_EMOTES = new Set(['wave', 'dance', 'cheer', 'sit', 'salute']);
const HEX_COLOR_RE = /^#[0-9a-fA-F]{6}$/;

interface WorldPlayer {
  sessionId: string;
  uid: string;
  isGuest: boolean;
  displayName: string;
  handle: string;
  photoUrl: string;
  houseHandle: string;
  avatarShirt: string;
  avatarPants: string;
  avatarSkin: string;
  avatarHair: string;
  avatarModelId: string;
  x: number;
  y: number;
  z: number;
  rotY: number;
  mode: PlayerMode;
  zone: string;
  lastMoveAt: number;
  lastChatAt: number;
  lastEmoteAt: number;
}

interface WorldClient {
  ws: WebSocket;
  player: WorldPlayer;
}

function clamp(val: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, val));
}

function cleanColor(val: unknown, fallback: string): string {
  if (typeof val === 'string' && HEX_COLOR_RE.test(val.trim())) {
    return val.trim().toLowerCase();
  }
  return fallback;
}

function cleanString(val: unknown, maxLen: number, fallback = ''): string {
  if (typeof val !== 'string') return fallback;
  return val.replace(/[\u0000-\u001f\u007f]/g, ' ').trim().slice(0, maxLen) || fallback;
}

function serializePlayer(p: WorldPlayer) {
  return {
    sessionId: p.sessionId,
    uid: p.uid,
    isGuest: p.isGuest,
    displayName: p.displayName,
    handle: p.handle,
    photoUrl: p.photoUrl,
    houseHandle: p.houseHandle,
    avatarShirt: p.avatarShirt,
    avatarPants: p.avatarPants,
    avatarSkin: p.avatarSkin,
    avatarHair: p.avatarHair,
    avatarModelId: p.avatarModelId,
    x: p.x,
    y: p.y,
    z: p.z,
    rotY: p.rotY,
    mode: p.mode,
    zone: p.zone,
  };
}

// Fast cached lookup of follower handles from followers_1.json to match Instagram houses
let cachedFollowerSet: Set<string> | null = null;
let cachedFollowerMtime = 0;

function getFollowerHandleSet(): Set<string> {
  const {publicDir, filePath} = getFollowersPublicPath();
  const distFilePath = path.resolve(DIST_DIR, 'followers_1.json');
  const target =
    filePath.startsWith(publicDir + path.sep) && fs.existsSync(filePath)
      ? filePath
      : distFilePath.startsWith(DIST_DIR + path.sep) && fs.existsSync(distFilePath)
        ? distFilePath
        : '';
  if (!target) return new Set<string>();

  try {
    const stat = fs.statSync(target);
    if (cachedFollowerSet && cachedFollowerMtime === stat.mtimeMs) {
      return cachedFollowerSet;
    }
    const raw = JSON.parse(fs.readFileSync(target, 'utf8')) as unknown;
    let list: unknown[] = [];
    if (Array.isArray(raw)) list = raw;
    else if (raw && typeof raw === 'object') {
      const obj = raw as Record<string, unknown>;
      if (Array.isArray(obj.relationships_followers)) list = obj.relationships_followers;
      else if (Array.isArray(obj.followers)) list = obj.followers;
      else if (Array.isArray(obj.items)) list = obj.items;
      else if (Array.isArray(obj.data)) list = obj.data;
    }
    const set = new Set<string>(['sheru_team__']);
    for (const item of list) {
      if (!item) continue;
      if (Array.isArray(item)) {
        const h = normalizeInstaHandle(item[0]);
        if (h) set.add(h);
      } else if (typeof item === 'string') {
        const h = normalizeInstaHandle(item);
        if (h) set.add(h);
      } else if (typeof item === 'object') {
        const rec = item as Record<string, unknown>;
        if (Array.isArray(rec.string_list_data)) {
          for (const sld of rec.string_list_data) {
            if (!sld || typeof sld !== 'object') continue;
            const s = sld as Record<string, unknown>;
            const h = normalizeInstaHandle(s.value || rec.title);
            if (h) set.add(h);
          }
        } else {
          const h = normalizeInstaHandle(rec.handle || rec.username || rec.value || rec.title);
          if (h) set.add(h);
        }
      }
    }
    cachedFollowerSet = set;
    cachedFollowerMtime = stat.mtimeMs;
    return set;
  } catch {
    return new Set<string>();
  }
}

async function startServer() {
  const app = express();
  app.set('trust proxy', 1);

  const server = http.createServer(app);
  const wss = new WebSocketServer({server, path: '/ws/world'});
  const clients = new Map<string, WorldClient>();

  function safeSend(ws: WebSocket, payload: Record<string, unknown>) {
    if (ws.readyState === WebSocket.OPEN) {
      ws.send(JSON.stringify(payload));
    }
  }

  function broadcast(payload: Record<string, unknown>, excludeSessionId?: string) {
    const raw = JSON.stringify(payload);
    for (const [sid, client] of clients.entries()) {
      if (excludeSessionId && sid === excludeSessionId) continue;
      if (client.ws.readyState === WebSocket.OPEN) {
        client.ws.send(raw);
      }
    }
  }

  function findOnlineByUid(uid: string): WorldPlayer | undefined {
    for (const client of clients.values()) {
      if (client.player.uid === uid) return client.player;
    }
    return undefined;
  }

  // ============================================================================
  // SHERU CITY RACING LEAGUE — MULTIPLAYER ROOM ORCHESTRATION (MAX 4 RACERS)
  // ============================================================================
  interface RaceRoomMember {
    sessionId: string;
    uid: string;
    displayName: string;
    vehicleType: 'car' | 'bike';
    ready: boolean;
    slot: number;
    finished: boolean;
    finishMs: number;
    lap: number;
    checkpoint: number;
    x: number;
    y: number;
    z: number;
    rotY: number;
    speed: number;
    lastStateAt: number;
  }
  interface RaceRoom {
    roomId: string;
    hostSessionId: string;
    trackId: string;
    vehicleType: 'car' | 'bike';
    status: 'lobby' | 'countdown' | 'running' | 'finished';
    startedAt: number;
    createdAt: number;
    members: Map<string, RaceRoomMember>;
  }
  const raceRooms = new Map<string, RaceRoom>();
  const validRaceTrackIds = new Set(RACE_TRACK_CATALOG.map((t) => t.id));

  function serializeRaceRoom(room: RaceRoom) {
    const members = Array.from(room.members.values())
      .sort((a, b) => a.slot - b.slot)
      .map((m) => ({
        sessionId: m.sessionId,
        uid: m.uid,
        displayName: m.displayName,
        vehicleType: m.vehicleType,
        ready: m.ready,
        slot: m.slot,
        finished: m.finished,
        finishMs: m.finishMs,
        lap: m.lap,
        checkpoint: m.checkpoint,
      }));
    return {
      roomId: room.roomId,
      hostSessionId: room.hostSessionId,
      trackId: room.trackId,
      vehicleType: room.vehicleType,
      status: room.status,
      startedAt: room.startedAt,
      memberCount: members.length,
      maxPlayers: 4,
      members,
    };
  }

  function broadcastToRaceRoom(room: RaceRoom, payload: Record<string, unknown>, excludeSessionId?: string) {
    const raw = JSON.stringify(payload);
    for (const sid of room.members.keys()) {
      if (excludeSessionId && sid === excludeSessionId) continue;
      const peer = clients.get(sid);
      if (peer && peer.ws.readyState === WebSocket.OPEN) {
        peer.ws.send(raw);
      }
    }
  }

  function listOpenRaceRooms() {
    const out = [];
    for (const room of raceRooms.values()) {
      if (room.status === 'lobby' && room.members.size > 0 && room.members.size < 4) {
        out.push(serializeRaceRoom(room));
      }
    }
    return out.slice(0, 12);
  }

  function leaveAllRaceRooms(sessionId: string) {
    for (const [roomId, room] of raceRooms.entries()) {
      if (!room.members.has(sessionId)) continue;
      room.members.delete(sessionId);
      if (room.members.size === 0) {
        raceRooms.delete(roomId);
      } else {
        if (room.hostSessionId === sessionId) {
          const nextHost = room.members.keys().next().value;
          if (nextHost) room.hostSessionId = nextHost;
        }
        broadcastToRaceRoom(room, {
          type: 'race:room_update',
          room: serializeRaceRoom(room),
        });
      }
    }
  }

  wss.on('connection', (ws) => {
    const sessionId = crypto.randomBytes(8).toString('hex');
    const shortId = sessionId.slice(0, 4).toUpperCase();
    const initialPlayer: WorldPlayer = {
      sessionId,
      uid: `guest_${sessionId}`,
      isGuest: true,
      displayName: `Citizen ${shortId}`,
      handle: `citizen_${shortId.toLowerCase()}`,
      photoUrl: '',
      houseHandle: '',
      avatarShirt: '#f59e0b',
      avatarPants: '#1e293b',
      avatarSkin: '#d69a6c',
      avatarHair: '#1a1412',
      avatarModelId: 'human_001',
      x: 18 + (Math.random() - 0.5) * 14,
      y: 0,
      z: 36 + (Math.random() - 0.5) * 14,
      rotY: 0,
      mode: 'walk',
      zone: 'Royal Aranmanai Plaza',
      lastMoveAt: 0,
      lastChatAt: 0,
      lastEmoteAt: 0,
    };

    clients.set(sessionId, {ws, player: initialPlayer});

    (async () => {
      let recentGlobal: Array<Record<string, unknown>> = [];
      try {
        const rows = await getChatHistory('global', 35);
        recentGlobal = rows.map((r) => ({
          id: String(r.id),
          channel: r.channel,
          senderUid: r.senderUid,
          senderName: r.senderName,
          senderPhoto: r.senderPhoto,
          body: r.body,
          posX: r.posX,
          posZ: r.posZ,
          createdAt: r.createdAt.toISOString(),
        }));
      } catch {
        // Fallback silently to empty history if DB is cold
      }

      safeSend(ws, {
        type: 'world:init',
        selfSessionId: sessionId,
        self: serializePlayer(initialPlayer),
        players: Array.from(clients.values()).map((c) => serializePlayer(c.player)),
        messages: recentGlobal,
      });

      broadcast(
        {
          type: 'player:joined',
          player: serializePlayer(initialPlayer),
          onlineCount: clients.size,
        },
        sessionId,
      );
    })();

    ws.on('message', async (rawData) => {
      const client = clients.get(sessionId);
      if (!client) return;

      let msg: Record<string, unknown>;
      try {
        const text = typeof rawData === 'string' ? rawData : rawData.toString('utf8');
        if (text.length > 8192) return;
        const parsed = JSON.parse(text);
        if (!parsed || typeof parsed !== 'object') return;
        msg = parsed as Record<string, unknown>;
      } catch {
        return;
      }

      const type = typeof msg.type === 'string' ? msg.type : '';
      const now = Date.now();

      if (type === 'player:join') {
        const token = typeof msg.token === 'string' ? msg.token.trim() : '';
        if (token) {
          const verified = verifyPlayerSessionToken(token);
          if (verified) {
            try {
              const user = await getOrCreateUser({
                uid: verified.uid,
                email: `${verified.handle}@instagram.sherucity`,
                displayName: `@${verified.handle}`,
                photoUrl: '',
              });
              if (user) {
                client.player.uid = user.uid;
                client.player.isGuest = false;
                client.player.displayName = user.displayName;
                client.player.handle = verified.handle;
                client.player.houseHandle = user.houseHandle || verified.handle;
                client.player.avatarShirt = user.avatarShirt;
                client.player.avatarPants = user.avatarPants;
                client.player.avatarSkin = user.avatarSkin;
                client.player.avatarHair = user.avatarHair;
                client.player.avatarModelId = user.avatarModelId || 'human_001';
              }
            } catch {
              client.player.uid = verified.uid;
              client.player.isGuest = false;
              client.player.displayName = verified.displayName;
              client.player.handle = verified.handle;
              client.player.houseHandle = verified.handle;
            }
          }
        } else {
          if (typeof msg.displayName === 'string' && msg.displayName.trim()) {
            client.player.displayName = cleanString(msg.displayName, 32, client.player.displayName);
          }
          client.player.avatarShirt = cleanColor(msg.avatarShirt, client.player.avatarShirt);
          client.player.avatarPants = cleanColor(msg.avatarPants, client.player.avatarPants);
          client.player.avatarSkin = cleanColor(msg.avatarSkin, client.player.avatarSkin);
          client.player.avatarHair = cleanColor(msg.avatarHair, client.player.avatarHair);
          if (typeof msg.avatarModelId === 'string' && /^human_(0[0-2][0-9]|03[0-5])$/.test(msg.avatarModelId.trim())) {
            client.player.avatarModelId = msg.avatarModelId.trim();
          }
        }

        const serialized = serializePlayer(client.player);
        safeSend(ws, {type: 'player:self', player: serialized});
        broadcast({type: 'player:updated', player: serialized}, sessionId);
        return;
      }

      if (type === 'player:move') {
        if (now - client.player.lastMoveAt < 45) return;
        const x = Number(msg.x);
        const y = Number(msg.y);
        const z = Number(msg.z);
        const rotY = Number(msg.rotY);
        if (!Number.isFinite(x) || !Number.isFinite(z)) return;

        client.player.x = clamp(x, -2400, 2400);
        client.player.y = Number.isFinite(y) ? clamp(y, -140, 420) : 0;
        client.player.z = clamp(z, -2400, 2400);
        client.player.rotY = Number.isFinite(rotY) ? rotY : client.player.rotY;
        const modeCandidate = typeof msg.mode === 'string' ? (msg.mode as PlayerMode) : 'walk';
        client.player.mode = VALID_MODES.has(modeCandidate) ? modeCandidate : 'walk';
        client.player.zone = cleanString(msg.zone, 48, client.player.zone);
        client.player.lastMoveAt = now;

        broadcast(
          {
            type: 'player:moved',
            sessionId,
            uid: client.player.uid,
            x: client.player.x,
            y: client.player.y,
            z: client.player.z,
            rotY: client.player.rotY,
            mode: client.player.mode,
            zone: client.player.zone,
          },
          sessionId,
        );
        return;
      }

      if (type === 'player:emote') {
        if (now - client.player.lastEmoteAt < 400) return;
        const emote = typeof msg.emote === 'string' ? msg.emote.trim().toLowerCase() : '';
        if (!VALID_EMOTES.has(emote)) return;
        client.player.lastEmoteAt = now;
        broadcast({
          type: 'player:emote',
          sessionId,
          uid: client.player.uid,
          displayName: client.player.displayName,
          emote,
        });
        return;
      }

      if (type === 'chat:send') {
        if (now - client.player.lastChatAt < 450) return;
        const body = cleanString(msg.body, 220, '');
        if (!body) return;
        client.player.lastChatAt = now;

        const rawChannel = typeof msg.channel === 'string' ? msg.channel.trim() : 'global';
        const targetUid = typeof msg.targetUid === 'string' ? msg.targetUid.trim() : '';

        let finalChannel = 'global';
        if (rawChannel === 'nearby') {
          finalChannel = 'nearby';
        } else if (rawChannel === 'dm') {
          if (client.player.isGuest || !targetUid || targetUid === client.player.uid) {
            safeSend(ws, {
              type: 'chat:error',
              error: 'Enter your Instagram username to send private messages.',
            });
            return;
          }
          finalChannel = makeDmChannel(client.player.uid, targetUid);
        }

        let persistedId = `${now}-${crypto.randomBytes(3).toString('hex')}`;
        let createdAt = new Date().toISOString();

        try {
          const saved = await saveChatMessage({
            channel: finalChannel,
            senderUid: client.player.uid,
            senderName: client.player.displayName,
            senderPhoto: client.player.photoUrl,
            body,
            posX: client.player.x,
            posZ: client.player.z,
          });
          if (saved) {
            persistedId = String(saved.id);
            createdAt = saved.createdAt.toISOString();
          }
        } catch {
          // Deliver real-time chat even if DB write transiently fails
        }

        const outMsg = {
          type: 'chat:message',
          message: {
            id: persistedId,
            channel: finalChannel,
            senderSessionId: sessionId,
            senderUid: client.player.uid,
            senderName: client.player.displayName,
            senderPhoto: client.player.photoUrl,
            body,
            posX: client.player.x,
            posZ: client.player.z,
            createdAt,
          },
        };

        if (finalChannel === 'global') {
          broadcast(outMsg);
        } else if (finalChannel === 'nearby') {
          const raw = JSON.stringify(outMsg);
          for (const peer of clients.values()) {
            const dx = peer.player.x - client.player.x;
            const dz = peer.player.z - client.player.z;
            if (dx * dx + dz * dz <= 260 * 260 && peer.ws.readyState === WebSocket.OPEN) {
              peer.ws.send(raw);
            }
          }
        } else {
          const raw = JSON.stringify(outMsg);
          for (const peer of clients.values()) {
            if (
              (peer.player.uid === client.player.uid || peer.player.uid === targetUid) &&
              peer.ws.readyState === WebSocket.OPEN
            ) {
              peer.ws.send(raw);
            }
          }
        }
        return;
      }

      // --- Sheru City Racing League Multiplayer WebSocket Handlers ---
      if (type === 'race:list') {
        safeSend(ws, {type: 'race:rooms', rooms: listOpenRaceRooms()});
        return;
      }

      if (type === 'race:create') {
        leaveAllRaceRooms(sessionId);
        const rawTrack = typeof msg.trackId === 'string' ? msg.trackId.trim() : 'motorsport_circuit';
        const trackId = validRaceTrackIds.has(rawTrack) ? rawTrack : 'motorsport_circuit';
        const vType: 'car' | 'bike' = msg.vehicleType === 'bike' ? 'bike' : 'car';
        const roomId = `RACE-${crypto.randomBytes(3).toString('hex').toUpperCase()}`;
        const displayName = cleanString(msg.displayName, 32, client.player.displayName);
        const uid = cleanString(msg.uid, 80, client.player.uid);
        client.player.displayName = displayName;
        client.player.uid = uid;
        const room: RaceRoom = {
          roomId,
          hostSessionId: sessionId,
          trackId,
          vehicleType: vType,
          status: 'lobby',
          startedAt: 0,
          createdAt: now,
          members: new Map([
            [
              sessionId,
              {
                sessionId,
                uid,
                displayName,
                vehicleType: vType,
                ready: true,
                slot: 0,
                finished: false,
                finishMs: 0,
                lap: 1,
                checkpoint: 0,
                x: 0,
                y: 0,
                z: 0,
                rotY: 0,
                speed: 0,
                lastStateAt: 0,
              },
            ],
          ]),
        };
        raceRooms.set(roomId, room);
        safeSend(ws, {type: 'race:joined', sessionId, room: serializeRaceRoom(room)});
        return;
      }

      if (type === 'race:join') {
        const roomId = typeof msg.roomId === 'string' ? msg.roomId.trim().toUpperCase() : '';
        const room = raceRooms.get(roomId);
        if (!room || room.status !== 'lobby') {
          safeSend(ws, {type: 'race:error', error: 'Race room is no longer accepting racers.'});
          return;
        }
        if (room.members.size >= 4 && !room.members.has(sessionId)) {
          safeSend(ws, {type: 'race:error', error: 'Race room is full (4/4).'});
          return;
        }
        leaveAllRaceRooms(sessionId);
        const usedSlots = new Set(Array.from(room.members.values()).map((m) => m.slot));
        let slot = 0;
        while (usedSlots.has(slot) && slot < 4) slot += 1;
        const displayName = cleanString(msg.displayName, 32, client.player.displayName);
        const uid = cleanString(msg.uid, 80, client.player.uid);
        client.player.displayName = displayName;
        client.player.uid = uid;
        room.members.set(sessionId, {
          sessionId,
          uid,
          displayName,
          vehicleType: room.vehicleType,
          ready: true,
          slot,
          finished: false,
          finishMs: 0,
          lap: 1,
          checkpoint: 0,
          x: 0,
          y: 0,
          z: 0,
          rotY: 0,
          speed: 0,
          lastStateAt: 0,
        });
        safeSend(ws, {type: 'race:joined', sessionId, room: serializeRaceRoom(room)});
        broadcastToRaceRoom(room, {type: 'race:room_update', room: serializeRaceRoom(room)}, sessionId);
        return;
      }

      if (type === 'race:leave') {
        leaveAllRaceRooms(sessionId);
        safeSend(ws, {type: 'race:left'});
        return;
      }

      if (type === 'race:start') {
        const roomId = typeof msg.roomId === 'string' ? msg.roomId.trim().toUpperCase() : '';
        const room = raceRooms.get(roomId);
        if (!room || room.hostSessionId !== sessionId || room.status !== 'lobby') return;
        room.status = 'running';
        room.startedAt = now + 3200;
        for (const m of room.members.values()) {
          m.finished = false;
          m.finishMs = 0;
          m.lap = 1;
          m.checkpoint = 0;
        }
        broadcastToRaceRoom(room, {
          type: 'race:started',
          room: serializeRaceRoom(room),
          raceSessionId: `${room.roomId}-${now}`,
          countdownMs: 3200,
        });
        return;
      }

      if (type === 'race:state') {
        const roomId = typeof msg.roomId === 'string' ? msg.roomId.trim().toUpperCase() : '';
        const room = raceRooms.get(roomId);
        if (!room) return;
        const member = room.members.get(sessionId);
        if (!member || now - member.lastStateAt < 45) return;
        member.lastStateAt = now;
        member.x = clamp(Number.isFinite(Number(msg.x)) ? Number(msg.x) : member.x, -4000, 4000);
        member.y = clamp(Number.isFinite(Number(msg.y)) ? Number(msg.y) : member.y, -50, 200);
        member.z = clamp(Number.isFinite(Number(msg.z)) ? Number(msg.z) : member.z, -4000, 4000);
        member.rotY = clamp(Number.isFinite(Number(msg.rotY)) ? Number(msg.rotY) : member.rotY, -100, 100);
        member.speed = clamp(Number.isFinite(Number(msg.speed)) ? Number(msg.speed) : member.speed, -60, 220);
        member.lap = Math.max(1, Math.min(20, Math.floor(Number(msg.lap) || 1)));
        member.checkpoint = Math.max(0, Math.min(200, Math.floor(Number(msg.checkpoint) || 0)));
        broadcastToRaceRoom(
          room,
          {
            type: 'race:opponent_state',
            sessionId,
            uid: member.uid,
            displayName: member.displayName,
            vehicleType: member.vehicleType,
            slot: member.slot,
            x: member.x,
            y: member.y,
            z: member.z,
            rotY: member.rotY,
            speed: member.speed,
            lap: member.lap,
            checkpoint: member.checkpoint,
          },
          sessionId,
        );
        return;
      }

      if (type === 'race:finish') {
        const roomId = typeof msg.roomId === 'string' ? msg.roomId.trim().toUpperCase() : '';
        const room = raceRooms.get(roomId);
        if (!room) return;
        const member = room.members.get(sessionId);
        if (!member || member.finished) return;
        member.finished = true;
        member.finishMs = Math.max(1000, Math.min(1800000, Math.floor(Number(msg.elapsedMs) || 0)));
        broadcastToRaceRoom(room, {
          type: 'race:opponent_finished',
          sessionId,
          displayName: member.displayName,
          finishMs: member.finishMs,
          room: serializeRaceRoom(room),
        });
        return;
      }
    });

    ws.on('close', () => {
      leaveAllRaceRooms(sessionId);
      const removed = clients.get(sessionId);
      clients.delete(sessionId);
      if (removed) {
        broadcast({
          type: 'player:left',
          sessionId,
          uid: removed.player.uid,
          onlineCount: clients.size,
        });
      }
    });
  });

  // --- Existing Followers & Admin Routes (Preserved 100%) ---
  app.get('/followers_1.json', (_req, res) => {
    const {publicDir, filePath} = getFollowersPublicPath();
    const distFilePath = path.resolve(DIST_DIR, 'followers_1.json');
    const targetPath =
      filePath.startsWith(publicDir + path.sep) && fs.existsSync(filePath)
        ? filePath
        : distFilePath.startsWith(DIST_DIR + path.sep) && fs.existsSync(distFilePath)
          ? distFilePath
          : '';
    if (!targetPath) {
      res.status(404).json({error: 'followers_1.json not found'});
      return;
    }
    res.setHeader('Cache-Control', 'no-store');
    res.setHeader('Content-Type', 'application/json; charset=utf-8');
    res.sendFile(targetPath);
  });

  app.get('/api/admin/status', (req, res) => {
    const result = handleAdminStatus(req.headers.authorization);
    res.setHeader('Cache-Control', 'no-store');
    res.status(result.status).json(result.body);
  });

  app.post('/api/admin/setup', express.json({limit: '32kb'}), (req, res) => {
    const result = handleAdminSetup(req.body as Record<string, unknown> | undefined);
    res.setHeader('Cache-Control', 'no-store');
    res.status(result.status).json(result.body);
  });

  app.post('/api/admin/login', express.json({limit: '32kb'}), (req, res) => {
    const result = handleAdminLogin(
      extractClientIp(req),
      req.body as Record<string, unknown> | undefined,
    );
    res.setHeader('Cache-Control', 'no-store');
    res.status(result.status).json(result.body);
  });

  app.post('/api/admin/logout', (req, res) => {
    const result = handleAdminLogout(req.headers.authorization);
    res.setHeader('Cache-Control', 'no-store');
    res.status(result.status).json(result.body);
  });

  app.post('/api/followers/upload', express.json({limit: '15mb'}), async (req, res) => {
    const result = await handleFollowersUpload(
      req.headers.authorization,
      req.body as Record<string, unknown> | undefined,
    );
    cachedFollowerSet = null;
    res.setHeader('Cache-Control', 'no-store');
    res.status(result.status).json(result.body);
  });

  // --- Instant Instagram Handle Sign-In + House Match (No Email / Google Needed) ---
  app.post('/api/auth/instagram', express.json({limit: '8kb'}), async (req, res) => {
    res.setHeader('Cache-Control', 'no-store');
    try {
      const handle = normalizeInstaHandle(req.body?.handle);
      if (!handle || handle.length < 1) {
        res.status(400).json({error: 'Please enter a valid Instagram username (letters, numbers, . or _).'});
        return;
      }

      const followers = getFollowerHandleSet();
      const hasHouse = followers.has(handle);
      const uid = `ig_${handle}`;
      const displayName = `@${handle}`;

      let profile = await getOrCreateUser({
        uid,
        email: `${handle}@instagram.sherucity`,
        displayName,
        photoUrl: '',
      });

      if (profile && !profile.houseHandle) {
        profile = await updateUserProfile(uid, {houseHandle: handle});
      }

      const token = createPlayerSessionToken({
        uid,
        handle,
        displayName: profile?.displayName || displayName,
      });

      res.json({
        ok: true,
        token,
        hasHouse,
        handle,
        profile,
      });
    } catch {
      res.status(500).json({error: 'Unable to sign in with Instagram username right now.'});
    }
  });

  // --- Sheru City Multiplayer Profile, Social, Friends, Chat & Missions APIs ---
  app.get('/api/profile', requireAuth, async (req: AuthRequest, res) => {
    res.setHeader('Cache-Control', 'no-store');
    try {
      const user = req.user!;
      const profile = await getOrCreateUser({
        uid: user.uid,
        email: `${user.handle}@instagram.sherucity`,
        displayName: user.displayName,
        photoUrl: '',
      });
      res.json({profile});
    } catch {
      res.status(500).json({error: 'Unable to load your profile right now.'});
    }
  });

  app.put('/api/profile', requireAuth, express.json({limit: '16kb'}), async (req: AuthRequest, res) => {
    res.setHeader('Cache-Control', 'no-store');
    try {
      const user = req.user!;
      await getOrCreateUser({
        uid: user.uid,
        email: `${user.handle}@instagram.sherucity`,
        displayName: user.displayName,
        photoUrl: '',
      });
      const body = (req.body || {}) as Record<string, unknown>;
      const profile = await updateUserProfile(user.uid, {
        displayName: body.displayName,
        avatarShirt: body.avatarShirt,
        avatarPants: body.avatarPants,
        avatarSkin: body.avatarSkin,
        avatarHair: body.avatarHair,
        avatarModelId: body.avatarModelId,
        houseHandle: body.houseHandle,
        bio: body.bio,
      });

      for (const client of clients.values()) {
        if (client.player.uid === user.uid) {
          client.player.displayName = profile.displayName;
          client.player.avatarShirt = profile.avatarShirt;
          client.player.avatarPants = profile.avatarPants;
          client.player.avatarSkin = profile.avatarSkin;
          client.player.avatarHair = profile.avatarHair;
          client.player.avatarModelId = profile.avatarModelId || 'human_001';
          client.player.houseHandle = profile.houseHandle;
          broadcast({type: 'player:updated', player: serializePlayer(client.player)});
        }
      }

      res.json({profile});
    } catch {
      res.status(500).json({error: 'Unable to save profile changes.'});
    }
  });

  app.get('/api/avatars/manifest', (_req, res) => {
    res.setHeader('Cache-Control', 'no-store');
    try {
      const manifestPath = path.join(process.cwd(), 'public', 'assets', 'models', 'humans', 'manifest.json');
      const raw = JSON.parse(fs.readFileSync(manifestPath, 'utf-8'));
      const models = Array.isArray(raw.models)
        ? raw.models.map((entry: Record<string, unknown>) => {
            const candidateUrl =
              typeof entry.url === 'string'
                ? entry.url
                : typeof entry.expectedUrl === 'string'
                  ? entry.expectedUrl
                  : '';
            let verifiedOnDisk = false;
            let fileSizeBytes = 0;
            if (candidateUrl.startsWith('/assets/models/humans/')) {
              const rel = candidateUrl.replace(/^\/+/, '');
              const absPath = path.join(process.cwd(), 'public', rel);
              if (fs.existsSync(absPath)) {
                const stat = fs.statSync(absPath);
                if (stat.isFile() && stat.size > 1024) {
                  verifiedOnDisk = true;
                  fileSizeBytes = stat.size;
                }
              }
            }
            return {
              ...entry,
              status: verifiedOnDisk ? 'installed' : 'pending_asset',
              url: verifiedOnDisk ? candidateUrl : null,
              verifiedOnDisk,
              fileSizeBytes,
            };
          })
        : [];
      const installedCount = models.filter((m: Record<string, unknown>) => m.status === 'installed').length;
      res.json({
        ...raw,
        installedCount,
        pendingCount: models.length - installedCount,
        models,
      });
    } catch {
      res.status(500).json({error: 'Unable to load human avatar manifest.'});
    }
  });

  app.get('/api/players', async (_req, res) => {
    res.setHeader('Cache-Control', 'no-store');
    try {
      const onlinePlayers = Array.from(clients.values()).map((c) => serializePlayer(c.player));
      const onlineByUid = new Map<string, WorldPlayer>();
      for (const client of clients.values()) {
        onlineByUid.set(client.player.uid, client.player);
      }

      let citizens: Array<Record<string, unknown>> = [];
      try {
        const dbCitizens = await listCitizens(60);
        citizens = dbCitizens.map((u) => {
          const live = onlineByUid.get(u.uid);
          return {
            uid: u.uid,
            displayName: u.displayName,
            handle: u.handle,
            photoUrl: u.photoUrl,
            houseHandle: u.houseHandle,
            bio: u.bio,
            coins: u.coins,
            xp: u.xp,
            online: Boolean(live),
            x: live?.x ?? 0,
            z: live?.z ?? 0,
            mode: live?.mode ?? 'walk',
            zone: live?.zone ?? 'Offline',
          };
        });
      } catch {
        // Fallback to online players
      }

      res.json({
        onlineCount: clients.size,
        onlinePlayers,
        citizens,
      });
    } catch {
      res.status(500).json({error: 'Unable to load city directory.'});
    }
  });

  app.get('/api/friends', requireAuth, async (req: AuthRequest, res) => {
    res.setHeader('Cache-Control', 'no-store');
    try {
      const state = await getFriendsState(req.user!.uid);
      const enrichedFriends = state.friends.map((f) => {
        const live = findOnlineByUid(f.uid);
        return {
          ...f,
          online: Boolean(live),
          x: live?.x ?? 0,
          z: live?.z ?? 0,
          zone: live?.zone ?? 'Offline',
          mode: live?.mode ?? 'walk',
        };
      });
      res.json({
        friends: enrichedFriends,
        incoming: state.incoming,
        outgoing: state.outgoing,
      });
    } catch {
      res.status(500).json({error: 'Unable to load friends list.'});
    }
  });

  app.post('/api/friends/request', requireAuth, express.json({limit: '8kb'}), async (req: AuthRequest, res) => {
    res.setHeader('Cache-Control', 'no-store');
    try {
      const targetUid = typeof req.body?.targetUid === 'string' ? req.body.targetUid.trim() : '';
      if (!targetUid) {
        res.status(400).json({error: 'Missing target player.'});
        return;
      }
      const result = await requestFriend(req.user!.uid, targetUid);
      res.json(result);
    } catch (error) {
      const msg = error instanceof Error ? error.message : 'Unable to send friend request.';
      res.status(400).json({error: msg});
    }
  });

  app.post('/api/friends/respond', requireAuth, express.json({limit: '8kb'}), async (req: AuthRequest, res) => {
    res.setHeader('Cache-Control', 'no-store');
    try {
      const requesterUid = typeof req.body?.requesterUid === 'string' ? req.body.requesterUid.trim() : '';
      const accept = Boolean(req.body?.accept);
      if (!requesterUid) {
        res.status(400).json({error: 'Missing requester.'});
        return;
      }
      const result = await respondFriend(req.user!.uid, requesterUid, accept);
      res.json(result);
    } catch {
      res.status(400).json({error: 'Unable to update friend request.'});
    }
  });

  app.delete('/api/friends/:targetUid', requireAuth, async (req: AuthRequest, res) => {
    res.setHeader('Cache-Control', 'no-store');
    try {
      const targetUid = String(req.params.targetUid || '').trim();
      if (!targetUid) {
        res.status(400).json({error: 'Missing friend ID.'});
        return;
      }
      const result = await removeFriend(req.user!.uid, targetUid);
      res.json(result);
    } catch {
      res.status(500).json({error: 'Unable to remove friend.'});
    }
  });

  app.get('/api/chat/history', async (req, res) => {
    res.setHeader('Cache-Control', 'no-store');
    try {
      const dmWith = typeof req.query.dmWith === 'string' ? req.query.dmWith.trim() : '';
      let channel = 'global';
      if (dmWith) {
        const player = verifyBearerPlayerToken(req.headers.authorization);
        if (!player) {
          res.status(401).json({error: 'Enter your Instagram username to view private messages.'});
          return;
        }
        channel = makeDmChannel(player.uid, dmWith);
      }
      const rows = await getChatHistory(channel, 45);
      res.json({
        channel,
        messages: rows.map((r) => ({
          id: String(r.id),
          channel: r.channel,
          senderUid: r.senderUid,
          senderName: r.senderName,
          senderPhoto: r.senderPhoto,
          body: r.body,
          posX: r.posX,
          posZ: r.posZ,
          createdAt: r.createdAt.toISOString(),
        })),
      });
    } catch {
      res.status(500).json({error: 'Unable to load chat history.'});
    }
  });

  app.get('/api/missions', requireAuth, async (req: AuthRequest, res) => {
    res.setHeader('Cache-Control', 'no-store');
    try {
      const user = req.user!;
      await getOrCreateUser({
        uid: user.uid,
        email: `${user.handle}@instagram.sherucity`,
        displayName: user.displayName,
        photoUrl: '',
      });
      const state = await getMissionsState(user.uid);
      res.json(state);
    } catch {
      res.status(500).json({error: 'Unable to load daily missions.'});
    }
  });

  app.post('/api/missions/claim', requireAuth, express.json({limit: '8kb'}), async (req: AuthRequest, res) => {
    res.setHeader('Cache-Control', 'no-store');
    try {
      const missionId = typeof req.body?.missionId === 'string' ? req.body.missionId.trim() : '';
      if (!missionId) {
        res.status(400).json({error: 'Missing mission ID.'});
        return;
      }
      const result = await claimMission(req.user!.uid, missionId);
      res.json(result);
    } catch {
      res.status(400).json({error: 'Unable to claim mission reward.'});
    }
  });

  // ==========================================================================
  // SHERU VILLAGE EXPANSION APIs (RATE-LIMITED & SERVER-VALIDATED)
  // ==========================================================================
  const mutationBuckets = new Map<string, {count: number; resetAt: number}>();
  function checkRateLimit(req: express.Request, keySuffix: string, maxPerMin = 40): boolean {
    const ip = extractClientIp(req);
    const key = `${ip}:${keySuffix}`;
    const now = Date.now();
    const bucket = mutationBuckets.get(key);
    if (!bucket || now >= bucket.resetAt) {
      mutationBuckets.set(key, {count: 1, resetAt: now + 60_000});
      return true;
    }
    if (bucket.count >= maxPerMin) {
      return false;
    }
    bucket.count += 1;
    return true;
  }

  function resolveRequestOrigin(req: express.Request): string {
    const envUrl = String(process.env.APP_URL || '').trim();
    if (envUrl && /^https?:\/\//i.test(envUrl) && !envUrl.includes('MY_APP_URL')) {
      return envUrl.replace(/\/+$/, '');
    }
    const proto = String(req.headers['x-forwarded-proto'] || req.protocol || 'https')
      .split(',')[0]
      .trim();
    const host = String(req.headers['x-forwarded-host'] || req.headers.host || 'localhost:3000')
      .split(',')[0]
      .trim();
    return `${proto}://${host}`;
  }

  function pushToFollowerHandle(targetHandle: string, payload: Record<string, unknown>) {
    if (targetHandle === '__ALL__') {
      broadcast(payload);
      return;
    }
    const clean = normalizeInstaHandle(targetHandle);
    if (!clean) return;
    const raw = JSON.stringify(payload);
    for (const client of clients.values()) {
      const h = normalizeInstaHandle(client.player.houseHandle || client.player.handle);
      if ((h === clean || client.player.uid === `ig_${clean}`) && client.ws.readyState === WebSocket.OPEN) {
        client.ws.send(raw);
      }
    }
  }

  function pushToUid(targetUid: string, payload: Record<string, unknown>) {
    const raw = JSON.stringify(payload);
    for (const client of clients.values()) {
      if (client.player.uid === targetUid && client.ws.readyState === WebSocket.OPEN) {
        client.ws.send(raw);
      }
    }
  }

  // --- House Discovery, Permanent Details, Customization, Visits, Guestbook & Knocks ---
  app.get('/api/houses/discover', async (req, res) => {
    res.setHeader('Cache-Control', 'no-store');
    try {
      const q = normalizeInstaHandle(req.query.q);
      const trending = await discoverHouses(24);
      let searchMatches: Array<{handle: string; houseId: string; hasCustomized: boolean}> = [];
      if (q && q.length >= 1) {
        const followers = getFollowerHandleSet();
        const customSet = new Set(trending.map((t) => t.houseHandle));
        const matched: string[] = [];
        for (const f of followers) {
          if (f.includes(q)) {
            matched.push(f);
            if (matched.length >= 25) break;
          }
        }
        searchMatches = matched.map((h) => ({
          handle: h,
          houseId: makePermanentHouseId(h),
          hasCustomized: customSet.has(h),
        }));
      }
      res.json({
        trending,
        searchMatches,
        totalFollowersCount: getFollowerHandleSet().size,
      });
    } catch {
      res.status(500).json({error: 'Unable to load Sheru Village house directory.'});
    }
  });

  app.get('/api/houses/:handle', async (req, res) => {
    res.setHeader('Cache-Control', 'no-store');
    try {
      const handle = normalizeInstaHandle(req.params.handle);
      if (!handle) {
        res.status(400).json({error: 'Invalid house username.'});
        return;
      }
      const viewer = verifyBearerPlayerToken(req.headers.authorization);
      const details = await getHouseFullDetails(handle, viewer?.uid);
      const existsInVillage = getFollowerHandleSet().has(handle);
      res.json({
        ...details,
        existsInVillage,
      });
    } catch {
      res.status(500).json({error: 'Unable to load house details.'});
    }
  });

  app.put('/api/houses/:handle/config', requireAuth, express.json({limit: '32kb'}), async (req: AuthRequest, res) => {
    res.setHeader('Cache-Control', 'no-store');
    if (!checkRateLimit(req, 'house_cfg', 25)) {
      res.status(429).json({error: 'Too many save requests. Please wait a moment.'});
      return;
    }
    try {
      const handle = normalizeInstaHandle(req.params.handle);
      const body = (req.body || {}) as Record<string, unknown>;
      const updated = await updateHouseCustomization(handle, req.user!.uid, {
        welcomeMessage: body.welcomeMessage,
        entryPolicy: body.entryPolicy,
        wallColor: body.wallColor,
        floorStyle: body.floorStyle,
        accentTheme: body.accentTheme,
        furniture: body.furniture,
      });
      res.json({ok: true, config: updated});
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Unable to save house customization.';
      res.status(403).json({error: msg});
    }
  });

  app.post('/api/houses/:handle/visit', express.json({limit: '4kb'}), async (req, res) => {
    res.setHeader('Cache-Control', 'no-store');
    if (!checkRateLimit(req, 'house_visit', 45)) {
      res.status(429).json({error: 'Too many visit pings.'});
      return;
    }
    try {
      const handle = normalizeInstaHandle(req.params.handle);
      if (!handle) {
        res.status(400).json({error: 'Invalid house handle.'});
        return;
      }
      const viewer = verifyBearerPlayerToken(req.headers.authorization);
      const visitorUid = viewer?.uid || 'guest';
      const visitorName = viewer?.displayName || cleanString(req.body?.visitorName, 32, 'Village Visitor');
      const result = await recordHouseVisit(handle, visitorUid, visitorName);

      if (viewer?.handle !== handle) {
        pushToFollowerHandle(handle, {
          type: 'house:visit',
          houseHandle: handle,
          visitorName,
          visitCount: result.visitCount,
        });
      }
      res.json({ok: true, ...result});
    } catch {
      res.status(500).json({error: 'Unable to log house visit.'});
    }
  });

  app.post('/api/houses/:handle/guestbook', requireAuth, express.json({limit: '8kb'}), async (req: AuthRequest, res) => {
    res.setHeader('Cache-Control', 'no-store');
    if (!checkRateLimit(req, 'guestbook', 15)) {
      res.status(429).json({error: 'Please wait a moment before signing another guestbook.'});
      return;
    }
    try {
      const handle = normalizeInstaHandle(req.params.handle);
      const entry = await addHouseGuestbookEntry({
        houseHandle: handle,
        authorUid: req.user!.uid,
        authorName: req.user!.displayName,
        message: String(req.body?.message || ''),
        rating: Number(req.body?.rating ?? 5),
      });
      res.json({ok: true, entry});
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Unable to sign guestbook.';
      res.status(400).json({error: msg});
    }
  });

  app.post('/api/houses/:handle/knock', requireAuth, express.json({limit: '8kb'}), async (req: AuthRequest, res) => {
    res.setHeader('Cache-Control', 'no-store');
    if (!checkRateLimit(req, 'knock', 15)) {
      res.status(429).json({error: 'Please wait before knocking again.'});
      return;
    }
    try {
      const handle = normalizeInstaHandle(req.params.handle);
      const knock = await createHouseKnockRequest({
        houseHandle: handle,
        visitorUid: req.user!.uid,
        visitorName: req.user!.displayName,
        note: typeof req.body?.note === 'string' ? req.body.note : undefined,
      });
      pushToFollowerHandle(handle, {
        type: 'house:knock',
        knock,
      });
      res.json({ok: true, knock});
    } catch {
      res.status(400).json({error: 'Unable to send knock request.'});
    }
  });

  app.post('/api/houses/:handle/knock/:knockId/respond', requireAuth, express.json({limit: '4kb'}), async (req: AuthRequest, res) => {
    res.setHeader('Cache-Control', 'no-store');
    try {
      const handle = normalizeInstaHandle(req.params.handle);
      const knockId = Number(req.params.knockId);
      if (!Number.isInteger(knockId) || knockId <= 0) {
        res.status(400).json({error: 'Invalid knock request ID.'});
        return;
      }
      const accept = Boolean(req.body?.accept);
      const updated = await respondHouseKnockRequest({
        knockId,
        houseHandle: handle,
        ownerUid: req.user!.uid,
        accept,
      });
      pushToUid(updated.visitorUid, {
        type: 'house:knock_response',
        houseHandle: handle,
        status: updated.status,
      });
      res.json({ok: true, knock: updated});
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Unable to update knock request.';
      res.status(403).json({error: msg});
    }
  });

  // --- Daily Rewards Streak Calendar & Server-Validated Virtual Coin Wallet ---
  app.get('/api/wallet', requireAuth, async (req: AuthRequest, res) => {
    res.setHeader('Cache-Control', 'no-store');
    try {
      const user = req.user!;
      await getOrCreateUser({
        uid: user.uid,
        email: `${user.handle}@instagram.sherucity`,
        displayName: user.displayName,
        photoUrl: '',
      });
      const state = await getWalletAndRewardsState(user.uid);
      res.json(state);
    } catch {
      res.status(500).json({error: 'Unable to load wallet & daily rewards.'});
    }
  });

  app.post('/api/rewards/daily/claim', requireAuth, async (req: AuthRequest, res) => {
    res.setHeader('Cache-Control', 'no-store');
    if (!checkRateLimit(req, 'daily_claim', 10)) {
      res.status(429).json({error: 'Too many requests.'});
      return;
    }
    try {
      const user = req.user!;
      await getOrCreateUser({
        uid: user.uid,
        email: `${user.handle}@instagram.sherucity`,
        displayName: user.displayName,
        photoUrl: '',
      });
      const result = await claimDailyLoginReward(user.uid);
      res.json({ok: true, ...result});
    } catch {
      res.status(500).json({error: 'Unable to claim daily login reward.'});
    }
  });

  // --- Village Jobs & Server-Validated Payouts ---
  app.get('/api/jobs', requireAuth, async (req: AuthRequest, res) => {
    res.setHeader('Cache-Control', 'no-store');
    try {
      const state = await getVillageJobsState(req.user!.uid);
      res.json(state);
    } catch {
      res.status(500).json({error: 'Unable to load village jobs.'});
    }
  });

  app.post('/api/jobs/complete', requireAuth, express.json({limit: '4kb'}), async (req: AuthRequest, res) => {
    res.setHeader('Cache-Control', 'no-store');
    if (!checkRateLimit(req, 'job_complete', 12)) {
      res.status(429).json({error: 'Too many job submissions. Please slow down.'});
      return;
    }
    try {
      const jobId = typeof req.body?.jobId === 'string' ? req.body.jobId.trim() : '';
      const result = await completeVillageJob(req.user!.uid, jobId);
      res.json({ok: true, ...result});
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Unable to complete job.';
      res.status(400).json({error: msg});
    }
  });

  // --- House of the Week Competition & Anti-Fraud Voting ---
  app.get('/api/competition/weekly', async (req, res) => {
    res.setHeader('Cache-Control', 'no-store');
    try {
      const viewer = verifyBearerPlayerToken(req.headers.authorization);
      const state = await getWeeklyCompetitionState(viewer?.uid);
      res.json(state);
    } catch {
      res.status(500).json({error: 'Unable to load House of the Week.'});
    }
  });

  app.post('/api/competition/enter', requireAuth, express.json({limit: '900kb'}), async (req: AuthRequest, res) => {
    res.setHeader('Cache-Control', 'no-store');
    if (!checkRateLimit(req, 'comp_enter', 8)) {
      res.status(429).json({error: 'Please wait a moment before updating your entry.'});
      return;
    }
    try {
      const user = req.user!;
      const result = await submitHouseCompetitionEntry({
        ownerUid: user.uid,
        ownerName: user.displayName,
        houseHandle: user.handle,
        category: String(req.body?.category || 'best_design'),
        caption: String(req.body?.caption || ''),
        screenshotUrl: String(req.body?.screenshotUrl || ''),
      });
      res.json({ok: true, ...result});
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Unable to submit house entry.';
      res.status(400).json({error: msg});
    }
  });

  app.post('/api/competition/vote', requireAuth, express.json({limit: '4kb'}), async (req: AuthRequest, res) => {
    res.setHeader('Cache-Control', 'no-store');
    if (!checkRateLimit(req, 'comp_vote', 20)) {
      res.status(429).json({error: 'Too many votes in a short time.'});
      return;
    }
    try {
      const entryId = Number(req.body?.entryId);
      if (!Number.isInteger(entryId) || entryId <= 0) {
        res.status(400).json({error: 'Invalid competition entry.'});
        return;
      }
      const result = await voteForHouseEntry(entryId, req.user!.uid);
      res.json({ok: true, ...result});
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Unable to record vote.';
      res.status(400).json({error: msg});
    }
  });

  // --- Referrals (Unique Invite Links & Fraud Protection) ---
  app.get('/api/referrals', requireAuth, async (req: AuthRequest, res) => {
    res.setHeader('Cache-Control', 'no-store');
    try {
      const state = await getReferralState(req.user!.uid);
      res.json(state);
    } catch {
      res.status(500).json({error: 'Unable to load referral stats.'});
    }
  });

  app.post('/api/referrals/claim', requireAuth, express.json({limit: '4kb'}), async (req: AuthRequest, res) => {
    res.setHeader('Cache-Control', 'no-store');
    if (!checkRateLimit(req, 'ref_claim', 6)) {
      res.status(429).json({error: 'Too many referral attempts.'});
      return;
    }
    try {
      const code = typeof req.body?.code === 'string' ? req.body.code : '';
      const result = await claimReferralCode(req.user!.uid, req.user!.handle, code);
      res.json(result);
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Unable to apply referral code.';
      res.status(400).json({error: msg});
    }
  });

  // --- Follower House Messages Inbox (Messages from Admin about their House) ---
  app.get('/api/messages/inbox', async (req, res) => {
    res.setHeader('Cache-Control', 'no-store');
    try {
      const player = verifyBearerPlayerToken(req.headers.authorization);
      const handle = player?.handle || normalizeInstaHandle(req.query.handle);
      const messages = await getFollowerHouseInbox(handle);
      const unreadCount = messages.filter((m) => m.targetHandle === handle && !m.isRead).length;
      res.json({messages, unreadCount});
    } catch {
      res.status(500).json({error: 'Unable to load house messages.'});
    }
  });

  app.post('/api/messages/:id/read', requireAuth, async (req: AuthRequest, res) => {
    res.setHeader('Cache-Control', 'no-store');
    try {
      const id = Number(req.params.id);
      if (!Number.isInteger(id) || id <= 0) {
        res.status(400).json({error: 'Invalid message ID.'});
        return;
      }
      const result = await markFollowerMessageRead(id, req.user!.handle);
      res.json(result);
    } catch {
      res.status(500).json({error: 'Unable to mark message read.'});
    }
  });

  // --- Interactive Open-World Activities Rewards (Server-Validated) ---
  app.post('/api/activities/reward', requireAuth, express.json({limit: '4kb'}), async (req: AuthRequest, res) => {
    res.setHeader('Cache-Control', 'no-store');
    if (!checkRateLimit(req, `activity:${req.user!.uid}`, 20)) {
      res.status(429).json({error: 'Too many activity rewards claimed. Take a short breather!'});
      return;
    }
    try {
      const body = (req.body || {}) as Record<string, unknown>;
      const result = await claimActivityReward(
        req.user!.uid,
        String(body.activityId || ''),
        typeof body.detail === 'string' ? body.detail : '',
      );
      res.json(result);
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Unable to claim activity reward.';
      res.status(400).json({error: msg});
    }
  });

  // --- Admin Custom Follower House Messages, Follower Search & Automated Batch List (Admin Auth Protected!) ---
  app.get('/api/admin/followers/search', (req, res) => {
    res.setHeader('Cache-Control', 'no-store');
    const token = extractBearerToken(req.headers.authorization);
    if (!isTokenValid(token)) {
      res.status(401).json({error: 'Admin authentication required.'});
      return;
    }
    const q = normalizeInstaHandle(req.query.q);
    const followers = getFollowerHandleSet();
    const matches: Array<{handle: string; houseId: string}> = [];
    for (const h of followers) {
      if (!q || h.includes(q)) {
        matches.push({handle: h, houseId: makePermanentHouseId(h)});
        if (matches.length >= 30) break;
      }
    }
    res.json({totalFollowers: followers.size, matches});
  });

  app.get('/api/admin/followers/batch', (req, res) => {
    res.setHeader('Cache-Control', 'no-store');
    const token = extractBearerToken(req.headers.authorization);
    if (!isTokenValid(token)) {
      res.status(401).json({error: 'Admin authentication required.'});
      return;
    }
    const q = normalizeInstaHandle(req.query.q);
    const rawOffset = Number(req.query.offset);
    const rawLimit = Number(req.query.limit);
    const offset = Number.isFinite(rawOffset) && rawOffset >= 0 ? Math.floor(rawOffset) : 0;
    const limit = Number.isFinite(rawLimit) ? Math.max(1, Math.min(50, Math.floor(rawLimit))) : 15;
    const originUrl = resolveRequestOrigin(req);

    const allHandles = Array.from(getFollowerHandleSet());
    const filtered = q ? allHandles.filter((h) => h.includes(q)) : allHandles;
    const slice = filtered.slice(offset, offset + limit).map((h, i) => ({
      index: offset + i + 1,
      handle: h,
      houseId: makePermanentHouseId(h),
      houseLink: `${originUrl}/?house=${encodeURIComponent(h)}`,
    }));

    res.json({
      totalFollowers: allHandles.length,
      filteredTotal: filtered.length,
      offset,
      limit,
      items: slice,
    });
  });

  app.get('/api/admin/messages', async (req, res) => {
    res.setHeader('Cache-Control', 'no-store');
    const token = extractBearerToken(req.headers.authorization);
    if (!isTokenValid(token)) {
      res.status(401).json({error: 'Admin authentication required.'});
      return;
    }
    try {
      const messages = await listAdminHouseMessages(60);
      res.json({messages});
    } catch {
      res.status(500).json({error: 'Unable to load sent admin house messages.'});
    }
  });

  app.post('/api/admin/messages', express.json({limit: '32kb'}), async (req, res) => {
    res.setHeader('Cache-Control', 'no-store');
    const token = extractBearerToken(req.headers.authorization);
    if (!isTokenValid(token)) {
      res.status(401).json({error: 'Admin authentication required.'});
      return;
    }
    try {
      const body = (req.body || {}) as Record<string, unknown>;
      const originUrl = resolveRequestOrigin(req);
      const rawTargets = Array.isArray(body.targetHandles)
        ? (body.targetHandles as unknown[]).map((x) => String(x || '')).filter(Boolean)
        : [String(body.targetHandle || '')];

      if (rawTargets.length === 0 || rawTargets.length > 50) {
        res.status(400).json({error: 'Choose between 1 and 50 follower usernames (or Broadcast to All).'});
        return;
      }

      const created = [];
      for (const target of rawTargets) {
        const msg = await createAdminHouseMessage({
          targetHandle: target,
          title: String(body.title || ''),
          message: String(body.message || ''),
          houseNote: typeof body.houseNote === 'string' ? body.houseNote : '',
          badgeType: typeof body.badgeType === 'string' ? body.badgeType : 'welcome',
          ctaLabel: typeof body.ctaLabel === 'string' ? body.ctaLabel : 'Visit My House',
          createdBy: typeof body.createdBy === 'string' ? body.createdBy : 'Sheru Admin',
          originUrl,
        });
        created.push(msg);

        // Live WebSocket push to the follower if they are online right now!
        pushToFollowerHandle(msg.targetHandle, {
          type: 'admin:house_message',
          message: msg,
        });
      }

      res.json({ok: true, count: created.length, messages: created});
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Unable to send custom follower house message.';
      res.status(400).json({error: msg});
    }
  });

  app.delete('/api/admin/messages/:id', async (req, res) => {
    res.setHeader('Cache-Control', 'no-store');
    const token = extractBearerToken(req.headers.authorization);
    if (!isTokenValid(token)) {
      res.status(401).json({error: 'Admin authentication required.'});
      return;
    }
    try {
      const id = Number(req.params.id);
      if (!Number.isInteger(id) || id <= 0) {
        res.status(400).json({error: 'Invalid message ID.'});
        return;
      }
      const result = await deleteAdminHouseMessage(id);
      res.json({ok: true, ...result});
    } catch {
      res.status(500).json({error: 'Unable to delete admin message.'});
    }
  });

  // --- Sheru City Racing League REST APIs (Validated & Server-Authoritative) ---
  app.get('/api/racing/tracks', (_req, res) => {
    res.setHeader('Cache-Control', 'public, max-age=300');
    res.json({ok: true, tracks: RACE_TRACK_CATALOG});
  });

  app.get('/api/racing/leaderboard', async (req, res) => {
    res.setHeader('Cache-Control', 'no-store');
    try {
      const trackId = typeof req.query.trackId === 'string' ? req.query.trackId.trim() : undefined;
      const vehicleType = typeof req.query.vehicleType === 'string' ? req.query.vehicleType.trim() : undefined;
      const limit = Math.max(1, Math.min(50, Number(req.query.limit) || 20));
      const entries = await getRacingLeaderboard(trackId, vehicleType, limit);
      res.json({ok: true, entries});
    } catch {
      res.status(500).json({error: 'Unable to load racing leaderboard.'});
    }
  });

  app.get('/api/racing/profile', async (req, res) => {
    res.setHeader('Cache-Control', 'no-store');
    try {
      const uid = typeof req.query.uid === 'string' ? req.query.uid.trim() : '';
      const profile = await getPlayerRacingProfile(uid);
      res.json({ok: true, profile});
    } catch {
      res.status(500).json({error: 'Unable to load racer profile.'});
    }
  });

  app.post('/api/racing/results', express.json({limit: '16kb'}), async (req, res) => {
    res.setHeader('Cache-Control', 'no-store');
    try {
      const b = (req.body || {}) as Record<string, unknown>;
      const saved = await saveVerifiedRaceResult({
        raceSessionId: String(b.raceSessionId || ''),
        uid: String(b.uid || ''),
        displayName: String(b.displayName || 'Sheru Racer'),
        trackId: String(b.trackId || ''),
        vehicleType: String(b.vehicleType || 'car'),
        placement: Number(b.placement || 4),
        totalRacers: Number(b.totalRacers || 4),
        lapsCompleted: Number(b.lapsCompleted || 1),
        elapsedMs: Number(b.elapsedMs || 0),
        bestLapMs: Number(b.bestLapMs || 0),
        isMultiplayer: Boolean(b.isMultiplayer),
        difficulty: String(b.difficulty || 'pro'),
      });
      res.json({ok: true, ...saved});
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Unable to save race result.';
      res.status(400).json({error: msg});
    }
  });

  // Fast in-memory gzip cache for heavy 3D GLB/WASM/JS/HTML assets (cuts mobile download size 40-80%!)
  const gzipAssetCache = new Map<string, {mtimeMs: number; gz: Buffer; contentType: string}>();
  const GZIP_MIME_MAP: Record<string, string> = {
    '.glb': 'model/gltf-binary',
    '.gltf': 'model/gltf+json; charset=utf-8',
    '.wasm': 'application/wasm',
    '.js': 'application/javascript; charset=utf-8',
    '.json': 'application/json; charset=utf-8',
    '.html': 'text/html; charset=utf-8',
  };

  function serveCompressedFile(filePath: string, req: express.Request, res: express.Response, maxAgeSec: number): boolean {
    if (!fs.existsSync(filePath)) return false;
    const stat = fs.statSync(filePath);
    if (!stat.isFile()) return false;
    const ext = path.extname(filePath).toLowerCase();
    const contentType = GZIP_MIME_MAP[ext];
    if (!contentType) return false;

    const acceptEnc = String(req.headers['accept-encoding'] || '');
    if (!/\bgzip\b/i.test(acceptEnc)) return false;

    let cached = gzipAssetCache.get(filePath);
    if (!cached || cached.mtimeMs !== stat.mtimeMs) {
      const raw = fs.readFileSync(filePath);
      const gz = zlib.gzipSync(raw, {level: 6});
      cached = {mtimeMs: stat.mtimeMs, gz, contentType};
      gzipAssetCache.set(filePath, cached);
    }

    res.setHeader('Content-Type', cached.contentType);
    res.setHeader('Content-Encoding', 'gzip');
    res.setHeader('Vary', 'Accept-Encoding');
    res.setHeader('Content-Length', String(cached.gz.length));
    res.setHeader('Cache-Control', maxAgeSec > 0 ? `public, max-age=${maxAgeSec}` : 'no-cache');
    res.send(cached.gz);
    return true;
  }

  // Serve realistic 3D GLB human/vehicle models & Three.js r128 addons with gzip + HTTP caching
  const publicAssetsDir = path.resolve(process.cwd(), 'public', 'assets');
  const distAssetsDir = path.resolve(DIST_DIR, 'assets');
  const activeModelsDir = fs.existsSync(path.join(publicAssetsDir, 'models'))
    ? path.join(publicAssetsDir, 'models')
    : path.join(distAssetsDir, 'models');
  const activeVendorDir = fs.existsSync(path.join(publicAssetsDir, 'vendor'))
    ? path.join(publicAssetsDir, 'vendor')
    : path.join(distAssetsDir, 'vendor');
  const activeJsDir = fs.existsSync(path.join(publicAssetsDir, 'js'))
    ? path.join(publicAssetsDir, 'js')
    : path.join(distAssetsDir, 'js');
  const activeSceneHtml = fs.existsSync(path.join(publicAssetsDir, 'aistudio', 'Sheru_Bhai_Village_3D_6753_Followers_bc7c5266.html'))
    ? path.join(publicAssetsDir, 'aistudio', 'Sheru_Bhai_Village_3D_6753_Followers_bc7c5266.html')
    : path.join(distAssetsDir, 'aistudio', 'Sheru_Bhai_Village_3D_6753_Followers_bc7c5266.html');

  app.get('/assets/aistudio/Sheru_Bhai_Village_3D_6753_Followers_bc7c5266.html', (req, res, next) => {
    if (serveCompressedFile(activeSceneHtml, req, res, 0)) return;
    next();
  });

  app.get('/assets/models/*', (req, res, next) => {
    const rel = decodeURIComponent(req.path.replace(/^\/assets\/models\//, ''));
    const full = path.resolve(activeModelsDir, rel);
    if (full.startsWith(activeModelsDir + path.sep) && serveCompressedFile(full, req, res, 604800)) return;
    next();
  });

  app.get('/assets/vendor/*', (req, res, next) => {
    const rel = decodeURIComponent(req.path.replace(/^\/assets\/vendor\//, ''));
    const full = path.resolve(activeVendorDir, rel);
    if (full.startsWith(activeVendorDir + path.sep) && serveCompressedFile(full, req, res, 604800)) return;
    next();
  });

  app.get('/assets/js/*', (req, res, next) => {
    const rel = decodeURIComponent(req.path.replace(/^\/assets\/js\//, ''));
    const full = path.resolve(activeJsDir, rel);
    if (full.startsWith(activeJsDir + path.sep) && serveCompressedFile(full, req, res, 3600)) return;
    next();
  });

  app.use('/assets/models', express.static(activeModelsDir, {maxAge: '7d', etag: true, lastModified: true}));
  app.use('/assets/vendor', express.static(activeVendorDir, {maxAge: '7d', etag: true, lastModified: true}));

  if (process.env.NODE_ENV !== 'production') {
    const {createServer: createViteServer} = await import('vite');
    const vite = await createViteServer({
      server: {middlewareMode: true},
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    app.use(express.static(DIST_DIR));
    app.get('*', (_req, res) => {
      res.sendFile(path.resolve(DIST_DIR, 'index.html'));
    });
  }

  server.listen(PORT, '0.0.0.0', () => {
    console.log(`Sheru City 3D server + WebSocket listening on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});

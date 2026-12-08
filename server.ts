import crypto from 'node:crypto';
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import dotenv from 'dotenv';
import express from 'express';
import {WebSocket, WebSocketServer} from 'ws';
import {
  extractClientIp,
  getFollowersPublicPath,
  handleAdminLogin,
  handleAdminLogout,
  handleAdminSetup,
  handleAdminStatus,
  handleFollowersUpload,
} from './api/_lib/followersServer.ts';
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

type PlayerMode = 'walk' | 'car' | 'bike' | 'cycle' | 'boat' | 'swim' | 'interior';
const VALID_MODES = new Set<PlayerMode>(['walk', 'car', 'bike', 'cycle', 'boat', 'swim', 'interior']);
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
      }
    });

    ws.on('close', () => {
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
          client.player.houseHandle = profile.houseHandle;
          broadcast({type: 'player:updated', player: serializePlayer(client.player)});
        }
      }

      res.json({profile});
    } catch {
      res.status(500).json({error: 'Unable to save profile changes.'});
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

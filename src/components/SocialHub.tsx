import {useCallback, useEffect, useRef, useState} from 'react';
import type {FormEvent, RefObject} from 'react';
import {
  Check,
  Compass,
  Crown,
  Home,
  LogOut,
  Mail,
  MessageCircle,
  Send,
  ShieldCheck,
  Sparkles,
  Trophy,
  UserCheck,
  UserPlus,
  Users,
  X,
} from 'lucide-react';
import VillageHubModal, {type AdminHouseMsg, type VillageTab} from './VillageHubModal';

export interface WorldPlayer {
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
  avatarModelId?: string;
  x: number;
  y: number;
  z: number;
  rotY: number;
  mode: string;
  zone: string;
}

interface ChatMessageItem {
  id: string;
  channel: string;
  senderSessionId?: string;
  senderUid: string;
  senderName: string;
  senderPhoto?: string;
  body: string;
  createdAt: string;
}

interface PlayerProfile {
  uid: string;
  displayName: string;
  handle: string;
  photoUrl: string;
  avatarShirt: string;
  avatarPants: string;
  avatarSkin: string;
  avatarHair: string;
  avatarModelId?: string;
  houseHandle: string;
  bio: string;
  coins: number;
  xp: number;
}

interface FriendItem {
  uid: string;
  displayName: string;
  handle: string;
  photoUrl: string;
  houseHandle: string;
  coins: number;
  online: boolean;
  x: number;
  z: number;
  zone: string;
}

interface FriendRequestItem {
  id: number;
  uid: string;
  displayName: string;
  handle: string;
  photoUrl: string;
}

interface MissionItem {
  id: string;
  title: string;
  description: string;
  rewardCoins: number;
  rewardXp: number;
  icon: string;
  claimed: boolean;
}

interface SocialHubProps {
  iframeRef: RefObject<HTMLIFrameElement | null>;
  adminOpen?: boolean;
  onOpenAdmin?: () => void;
}

const SHIRT_SWATCHES = ['#f59e0b', '#ef4444', '#3b82f6', '#10b981', '#8b5cf6', '#ec4899', '#0f172a', '#f8fafc'];
const PANTS_SWATCHES = ['#1e293b', '#0f172a', '#1e3a8a', '#3f3f46', '#78350f', '#14532d'];

const EMOTES = [
  {id: 'wave', label: '👋 Wave'},
  {id: 'dance', label: '💃 Dance'},
  {id: 'cheer', label: '🙌 Cheer'},
  {id: 'sit', label: '🪑 Chill'},
  {id: 'salute', label: '🫡 Salute'},
];

const LAST_HANDLE_KEY = 'sheru_city_last_ig_handle';

export default function SocialHub({iframeRef, adminOpen = false, onOpenAdmin}: SocialHubProps) {
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [loginModalOpen, setLoginModalOpen] = useState(false);
  const [villageOpen, setVillageOpen] = useState(false);
  const [villageTab, setVillageTab] = useState<VillageTab>('houses');
  const [unreadInboxCount, setUnreadInboxCount] = useState(0);
  const [liveAdminToast, setLiveAdminToast] = useState<AdminHouseMsg | null>(null);
  const [liveVillageToast, setLiveVillageToast] = useState('');
  const [drivingUiFocus, setDrivingUiFocus] = useState(false);
  const [iframeOverlayOpen, setIframeOverlayOpen] = useState(false);
  const [latestScreenshot, setLatestScreenshot] = useState<{
    handle: string;
    purpose: string;
    dataUrl: string;
    villaNumber: number;
    x: number;
    z: number;
    ts: number;
  } | null>(null);
  const [activeTab, setActiveTab] = useState<'chat' | 'people' | 'missions' | 'profile'>('chat');

  const [instaInput, setInstaInput] = useState('');
  const [authBusy, setAuthBusy] = useState(false);
  const [authError, setAuthError] = useState('');
  const [hasMatchedHouse, setHasMatchedHouse] = useState(false);
  const sessionTokenRef = useRef<string>('');
  const [signedInHandle, setSignedInHandle] = useState('');

  const [profile, setProfile] = useState<PlayerProfile | null>(null);
  const [avatarModels, setAvatarModels] = useState<
    Array<{id: string; name: string; gender: string; category: string; status: string}>
  >([
    {id: 'human_001', name: 'Arjun — Realistic Adult Male', gender: 'male', category: 'casual_male', status: 'installed'},
    {id: 'human_006', name: 'Priya — Realistic Brunette Female', gender: 'female', category: 'casual_female', status: 'installed'},
    {id: 'human_007', name: 'Ananya — Casual Adult Female', gender: 'female', category: 'casual_female', status: 'installed'},
    {id: 'human_021', name: 'Vikram — Security & City Specialist', gender: 'male', category: 'worker', status: 'installed'},
  ]);
  const [avatarManifestCounts, setAvatarManifestCounts] = useState({installed: 4, total: 35});
  const [profileForm, setProfileForm] = useState({
    displayName: '',
    houseHandle: '',
    bio: '',
    avatarShirt: '#f59e0b',
    avatarPants: '#1e293b',
    avatarSkin: '#d69a6c',
    avatarHair: '#1a1412',
    avatarModelId: 'human_001',
  });
  const [savingProfile, setSavingProfile] = useState(false);
  const [profileSavedMsg, setProfileSavedMsg] = useState('');

  const [selfSessionId, setSelfSessionId] = useState('');
  const [onlinePlayers, setOnlinePlayers] = useState<WorldPlayer[]>([]);
  const [messages, setMessages] = useState<ChatMessageItem[]>([]);
  const [chatChannel, setChatChannel] = useState<'global' | 'nearby' | 'dm'>('global');
  const [dmTarget, setDmTarget] = useState<{uid: string; name: string} | null>(null);
  const [chatInput, setChatInput] = useState('');
  const [unreadCount, setUnreadCount] = useState(0);

  const [friends, setFriends] = useState<FriendItem[]>([]);
  const [incomingReqs, setIncomingReqs] = useState<FriendRequestItem[]>([]);
  const [outgoingReqs, setOutgoingReqs] = useState<FriendRequestItem[]>([]);
  const [missions, setMissions] = useState<MissionItem[]>([]);
  const [unlockedMissions, setUnlockedMissions] = useState<Record<string, boolean>>({});
  const [socialBanner, setSocialBanner] = useState('');

  const wsRef = useRef<WebSocket | null>(null);
  const drawerOpenRef = useRef(drawerOpen);
  const selfSessionRef = useRef(selfSessionId);
  const chatEndRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    drawerOpenRef.current = drawerOpen;
    if (drawerOpen) setUnreadCount(0);
  }, [drawerOpen]);

  useEffect(() => {
    selfSessionRef.current = selfSessionId;
  }, [selfSessionId]);

  const postToWorld = useCallback(
    (payload: Record<string, unknown>) => {
      const win = iframeRef.current?.contentWindow;
      if (!win) return;
      win.postMessage(payload, window.location.origin);
    },
    [iframeRef],
  );

  // Unified overlay coordinator: opening any React modal/drawer closes all others + all iframe popups!
  const closeAllReactOverlays = useCallback(() => {
    setDrawerOpen(false);
    setLoginModalOpen(false);
    setVillageOpen(false);
  }, []);

  const openLoginModal = useCallback(() => {
    setAuthError('');
    setDrawerOpen(false);
    setVillageOpen(false);
    postToWorld({type: 'SHERU_CLOSE_IFRAME_OVERLAYS'});
    setLoginModalOpen(true);
  }, [postToWorld]);

  const openVillageHub = useCallback(
    (tab: VillageTab) => {
      setDrawerOpen(false);
      setLoginModalOpen(false);
      setLiveAdminToast(null);
      postToWorld({type: 'SHERU_CLOSE_IFRAME_OVERLAYS'});
      setVillageTab(tab);
      setVillageOpen(true);
    },
    [postToWorld],
  );

  const toggleSocialDrawer = useCallback(() => {
    setDrawerOpen((prev) => {
      const next = !prev;
      if (next) {
        setLoginModalOpen(false);
        setVillageOpen(false);
        postToWorld({type: 'SHERU_CLOSE_IFRAME_OVERLAYS'});
      }
      return next;
    });
  }, [postToWorld]);

  // Close SocialHub overlays whenever AdminConsoleModal opens
  useEffect(() => {
    if (adminOpen) {
      closeAllReactOverlays();
    }
  }, [adminOpen, closeAllReactOverlays]);

  // Auto-dismiss liveVillageToast cleanly after 5.5s so it never gets stuck on screen
  useEffect(() => {
    if (!liveVillageToast) return;
    const t = window.setTimeout(() => setLiveVillageToast(''), 5500);
    return () => window.clearTimeout(t);
  }, [liveVillageToast]);

  // Global Escape key closes any open React popup/drawer cleanly
  useEffect(() => {
    if (!drawerOpen && !loginModalOpen && !villageOpen) return;
    const onKeyDown = (ev: KeyboardEvent) => {
      if (ev.key === 'Escape') {
        closeAllReactOverlays();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [drawerOpen, loginModalOpen, villageOpen, closeAllReactOverlays]);

  const apiFetch = useCallback(async (url: string, init?: RequestInit) => {
    const headers: Record<string, string> = {
      ...(init?.headers as Record<string, string> | undefined),
    };
    if (sessionTokenRef.current) {
      headers.Authorization = `Bearer ${sessionTokenRef.current}`;
    }
    return fetch(url, {...init, headers, cache: 'no-store'});
  }, []);

  const refreshProfileAndSocial = useCallback(async () => {
    if (!sessionTokenRef.current) return;
    try {
      const [profRes, frRes, misRes] = await Promise.all([
        apiFetch('/api/profile'),
        apiFetch('/api/friends'),
        apiFetch('/api/missions'),
      ]);
      if (profRes.ok) {
        const data = (await profRes.json()) as {profile?: PlayerProfile};
        if (data.profile) {
          setProfile(data.profile);
          setProfileForm({
            displayName: data.profile.displayName,
            houseHandle: data.profile.houseHandle,
            bio: data.profile.bio,
            avatarShirt: data.profile.avatarShirt,
            avatarPants: data.profile.avatarPants,
            avatarSkin: data.profile.avatarSkin,
            avatarHair: data.profile.avatarHair,
            avatarModelId: data.profile.avatarModelId || 'human_001',
          });
          postToWorld({
            type: 'SHERU_LOCAL_AVATAR_CONFIG',
            config: data.profile,
          });
        }
      }
      if (frRes.ok) {
        const fd = (await frRes.json()) as {
          friends?: FriendItem[];
          incoming?: FriendRequestItem[];
          outgoing?: FriendRequestItem[];
        };
        setFriends(fd.friends || []);
        setIncomingReqs(fd.incoming || []);
        setOutgoingReqs(fd.outgoing || []);
      }
      if (misRes.ok) {
        const md = (await misRes.json()) as {missions?: MissionItem[]; coins?: number; xp?: number};
        setMissions(md.missions || []);
        if (typeof md.coins === 'number') {
          setProfile((prev) => (prev ? {...prev, coins: md.coins!, xp: md.xp ?? prev.xp} : prev));
        }
      }
      const inboxRes = await apiFetch('/api/messages/inbox');
      if (inboxRes.ok) {
        const idata = (await inboxRes.json()) as {messages?: AdminHouseMsg[]; unreadCount?: number};
        const unread = idata.unreadCount || 0;
        setUnreadInboxCount(unread);
        if (unread > 0 && idata.messages) {
          const firstUnread = idata.messages.find((m) => !m.isRead && m.targetHandle !== '__ALL__');
          if (firstUnread) setLiveAdminToast(firstUnread);
        }
      }
    } catch {
      // Retry next open
    }
  }, [apiFetch, postToWorld]);

  const signInWithInstagramHandle = useCallback(
    async (rawHandle: string, spawnAtHouse: boolean) => {
      const cleaned = rawHandle
        .trim()
        .replace(/^@+/, '')
        .replace(/[^a-zA-Z0-9._]/g, '')
        .toLowerCase();
      if (!cleaned) {
        setAuthError('Please enter your Instagram username (e.g. your_insta_name).');
        return false;
      }

      setAuthBusy(true);
      setAuthError('');
      try {
        const res = await fetch('/api/auth/instagram', {
          method: 'POST',
          headers: {'Content-Type': 'application/json'},
          body: JSON.stringify({handle: cleaned}),
        });
        const data = (await res.json().catch(() => ({}))) as {
          ok?: boolean;
          token?: string;
          hasHouse?: boolean;
          handle?: string;
          profile?: PlayerProfile;
          error?: string;
        };
        if (!res.ok || !data.ok || !data.token) {
          setAuthError(data.error || 'Could not sign in with that Instagram username.');
          return false;
        }

        sessionTokenRef.current = data.token;
        const matchedHandle = data.handle || cleaned;
        setSignedInHandle(matchedHandle);
        setHasMatchedHouse(Boolean(data.hasHouse));
        try {
          window.sessionStorage.setItem(LAST_HANDLE_KEY, matchedHandle);
        } catch {
          // Ignore storage error
        }

        if (data.profile) {
          setProfile(data.profile);
          setProfileForm({
            displayName: data.profile.displayName,
            houseHandle: data.profile.houseHandle || matchedHandle,
            bio: data.profile.bio,
            avatarShirt: data.profile.avatarShirt,
            avatarPants: data.profile.avatarPants,
            avatarSkin: data.profile.avatarSkin,
            avatarHair: data.profile.avatarHair,
            avatarModelId: data.profile.avatarModelId || 'human_001',
          });
          postToWorld({type: 'SHERU_LOCAL_AVATAR_CONFIG', config: data.profile});
        }

        if (wsRef.current && wsRef.current.readyState === WebSocket.OPEN) {
          wsRef.current.send(JSON.stringify({type: 'player:join', token: data.token}));
        }

        setLoginModalOpen(false);
        await refreshProfileAndSocial();

        // Auto-apply referral code from ?ref=SHERUXXXXXX invite link if present
        try {
          const refParam = new URLSearchParams(window.location.search).get('ref');
          if (refParam && /^SHERU[A-F0-9]{6}$/i.test(refParam.trim())) {
            const refRes = await apiFetch('/api/referrals/claim', {
              method: 'POST',
              headers: {'Content-Type': 'application/json'},
              body: JSON.stringify({code: refParam.trim().toUpperCase()}),
            });
            if (refRes.ok) {
              const rData = (await refRes.json()) as {bonusCoins?: number};
              if (rData.bonusCoins) {
                setLiveVillageToast(`Welcome referral bonus! +${rData.bonusCoins} Sheru Coins credited.`);
              }
            }
          }
        } catch {
          // Ignore already-claimed or invalid ref
        }

        if (spawnAtHouse) {
          postToWorld({
            type: 'SHERU_SPAWN_AT_HOUSE',
            handle: matchedHandle,
            hasHouse: Boolean(data.hasHouse),
          });
        }
        return true;
      } catch {
        setAuthError('Could not connect to server. Please try again.');
        return false;
      } finally {
        setAuthBusy(false);
      }
    },
    [postToWorld, refreshProfileAndSocial],
  );

  // Load approved realistic 3D human GLB manifest dynamically from server
  useEffect(() => {
    let active = true;
    fetch('/api/avatars/manifest', {cache: 'no-store'})
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (!active || !data || !Array.isArray(data.models)) return;
        const installed = data.models.filter(
          (m: {status?: string; id?: string}) => m && m.status === 'installed' && m.id,
        );
        if (installed.length > 0) {
          setAvatarModels(installed);
          setAvatarManifestCounts({installed: installed.length, total: data.models.length});
        }
      })
      .catch(() => {
        // Keep built-in verified seed list
      });
    return () => {
      active = false;
    };
  }, []);

  // Restore Instagram handle seamlessly OR handle direct ?house=<username> redirect link!
  useEffect(() => {
    try {
      const params = new URLSearchParams(window.location.search);
      const urlHouse = (params.get('house') || params.get('find') || '')
        .trim()
        .replace(/^@+/, '')
        .toLowerCase();
      const prev = window.sessionStorage.getItem(LAST_HANDLE_KEY);

      if (urlHouse && /^[a-z0-9._]{2,32}$/.test(urlHouse)) {
        setInstaInput(urlHouse);
        if (!prev || prev === urlHouse) {
          void signInWithInstagramHandle(urlHouse, true);
          setLiveVillageToast(`Welcome home, @${urlHouse}! You're standing right outside your permanent house.`);
          return;
        }
      }

      if (prev) {
        setInstaInput(prev);
        void signInWithInstagramHandle(prev, false);
      }
    } catch {
      // Ignore storage error
    }
  }, [signInWithInstagramHandle]);

  // Real-time Authoritative WebSocket Multiplayer Client (/ws/world)
  useEffect(() => {
    let closed = false;
    let reconnectTimer: number | null = null;
    let attempt = 0;

    const connect = () => {
      if (closed) return;
      const proto = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
      const ws = new WebSocket(`${proto}//${window.location.host}/ws/world`);
      wsRef.current = ws;

      ws.onopen = () => {
        attempt = 0;
        if (sessionTokenRef.current) {
          ws.send(JSON.stringify({type: 'player:join', token: sessionTokenRef.current}));
        }
      };

      ws.onmessage = (ev) => {
        let msg: Record<string, unknown>;
        try {
          msg = JSON.parse(String(ev.data)) as Record<string, unknown>;
        } catch {
          return;
        }
        const type = String(msg.type || '');

        if (type === 'world:init') {
          const sid = String(msg.selfSessionId || '');
          const list = Array.isArray(msg.players) ? (msg.players as WorldPlayer[]) : [];
          const hist = Array.isArray(msg.messages) ? (msg.messages as ChatMessageItem[]) : [];
          setSelfSessionId(sid);
          setOnlinePlayers(list);
          setMessages((prev) => {
            const merged = new Map<string, ChatMessageItem>();
            for (const m of hist) merged.set(m.id, m);
            for (const m of prev) merged.set(m.id, m);
            return Array.from(merged.values()).slice(-60);
          });
          postToWorld({type: 'SHERU_MP_SNAPSHOT', selfSessionId: sid, players: list});
          return;
        }

        if (type === 'player:self' && msg.player) {
          const me = msg.player as WorldPlayer;
          setOnlinePlayers((prev) => {
            const idx = prev.findIndex((p) => p.sessionId === me.sessionId);
            if (idx === -1) return [...prev, me];
            const copy = [...prev];
            copy[idx] = me;
            return copy;
          });
          postToWorld({type: 'SHERU_LOCAL_AVATAR_CONFIG', config: me});
          return;
        }

        if (type === 'player:joined' && msg.player) {
          const p = msg.player as WorldPlayer;
          setOnlinePlayers((prev) => {
            if (prev.some((x) => x.sessionId === p.sessionId)) {
              return prev.map((x) => (x.sessionId === p.sessionId ? p : x));
            }
            return [...prev, p];
          });
          postToWorld({type: 'SHERU_MP_PLAYER_JOINED', player: p});
          return;
        }

        if (type === 'player:updated' && msg.player) {
          const p = msg.player as WorldPlayer;
          setOnlinePlayers((prev) => prev.map((x) => (x.sessionId === p.sessionId ? p : x)));
          postToWorld({type: 'SHERU_MP_PLAYER_UPDATED', player: p});
          return;
        }

        if (type === 'player:moved') {
          const sid = String(msg.sessionId || '');
          setOnlinePlayers((prev) =>
            prev.map((x) =>
              x.sessionId === sid
                ? {
                    ...x,
                    x: Number(msg.x ?? x.x),
                    y: Number(msg.y ?? x.y),
                    z: Number(msg.z ?? x.z),
                    rotY: Number(msg.rotY ?? x.rotY),
                    mode: String(msg.mode || x.mode),
                    zone: String(msg.zone || x.zone),
                  }
                : x,
            ),
          );
          postToWorld({
            type: 'SHERU_MP_PLAYER_MOVED',
            player: {
              sessionId: sid,
              x: Number(msg.x || 0),
              y: Number(msg.y || 0),
              z: Number(msg.z || 0),
              rotY: Number(msg.rotY || 0),
              mode: String(msg.mode || 'walk'),
            },
          });
          return;
        }

        if (type === 'player:left') {
          const sid = String(msg.sessionId || '');
          setOnlinePlayers((prev) => prev.filter((x) => x.sessionId !== sid));
          postToWorld({type: 'SHERU_MP_PLAYER_LEFT', sessionId: sid});
          return;
        }

        if (type === 'player:emote') {
          postToWorld({
            type: 'SHERU_MP_EMOTE',
            sessionId: String(msg.sessionId || ''),
            emote: String(msg.emote || 'wave'),
          });
          return;
        }

        if (type === 'chat:message' && msg.message) {
          const item = msg.message as ChatMessageItem;
          setMessages((prev) => {
            if (prev.some((m) => m.id === item.id)) return prev;
            return [...prev.slice(-59), item];
          });
          if (!drawerOpenRef.current) {
            setUnreadCount((c) => Math.min(99, c + 1));
          }
          if (item.channel === 'global' || item.channel === 'nearby') {
            postToWorld({
              type: 'SHERU_MP_CHAT_BUBBLE',
              sessionId: item.senderSessionId || '',
              body: item.body,
            });
          }
          return;
        }

        if (type === 'chat:error' && typeof msg.error === 'string') {
          setSocialBanner(msg.error);
          return;
        }

        if (type === 'admin:house_message' && msg.message) {
          const adminMsg = msg.message as AdminHouseMsg;
          setLiveAdminToast(adminMsg);
          setUnreadInboxCount((c) => c + 1);
          return;
        }

        if (type === 'house:knock' && msg.knock) {
          const knock = msg.knock as {visitorName?: string};
          setLiveVillageToast(`Knock knock! ${knock.visitorName || 'A neighbor'} wants to visit your house. Open Village Hub to accept!`);
          return;
        }

        if (type === 'house:knock_response') {
          const status = String(msg.status || '');
          const h = String(msg.houseHandle || '');
          setLiveVillageToast(
            status === 'accepted'
              ? `@${h} accepted your knock! You are welcome to enter their house.`
              : `@${h} is busy right now.`,
          );
          return;
        }

        if (type === 'house:visit') {
          const vName = String(msg.visitorName || 'A neighbor');
          setLiveVillageToast(`${vName} is visiting your house! Total visits: ${String(msg.visitCount || 1)}`);
        }
      };

      ws.onclose = () => {
        if (closed) return;
        const delay = Math.min(8000, 1200 * Math.pow(1.5, attempt));
        attempt += 1;
        reconnectTimer = window.setTimeout(connect, delay);
      };
    };

    connect();
    return () => {
      closed = true;
      if (reconnectTimer !== null) window.clearTimeout(reconnectTimer);
      if (wsRef.current) wsRef.current.close();
    };
  }, [postToWorld]);

  // Listen to outbound events from the 3D iframe
  useEffect(() => {
    const onMsg = (ev: MessageEvent) => {
      if (ev.origin !== window.location.origin) return;
      if (!ev.data || typeof ev.data !== 'object') return;
      const data = ev.data as Record<string, unknown>;

      if (data.type === 'SHERU_MP_LOCAL_STATE') {
        if (wsRef.current && wsRef.current.readyState === WebSocket.OPEN) {
          wsRef.current.send(
            JSON.stringify({
              type: 'player:move',
              x: data.x,
              y: data.y,
              z: data.z,
              rotY: data.rotY,
              mode: data.mode,
              zone: data.zone,
            }),
          );
        }
      } else if (data.type === 'SHERU_MP_LOCAL_EMOTE') {
        if (wsRef.current && wsRef.current.readyState === WebSocket.OPEN) {
          wsRef.current.send(JSON.stringify({type: 'player:emote', emote: data.emote}));
        }
      } else if (data.type === 'SHERU_MISSION_EVENT' && typeof data.missionId === 'string') {
        const mid = data.missionId;
        setUnlockedMissions((prev) => ({...prev, [mid]: true}));
      } else if (data.type === 'SHERU_HOUSE_SCREENSHOT_READY' && typeof data.dataUrl === 'string') {
        setLatestScreenshot({
          handle: String(data.handle || ''),
          purpose: String(data.purpose || 'poster'),
          dataUrl: data.dataUrl,
          villaNumber: Number(data.villaNumber || 0),
          x: Number(data.x || 0),
          z: Number(data.z || 0),
          ts: Date.now(),
        });
      } else if (data.type === 'SHERU_HOUSE_ENTERED' && typeof data.handle === 'string') {
        const h = data.handle;
        void apiFetch(`/api/houses/${encodeURIComponent(h)}/visit`, {
          method: 'POST',
          headers: {'Content-Type': 'application/json'},
          body: JSON.stringify({}),
        });
        void apiFetch(`/api/houses/${encodeURIComponent(h)}`)
          .then((r) => (r.ok ? r.json() : null))
          .then((d: {config?: Record<string, unknown>; adminMessages?: AdminHouseMsg[]} | null) => {
            if (d?.config) {
              const note = d.adminMessages?.[0]?.houseNote || d.adminMessages?.[0]?.title || '';
              postToWorld({
                type: 'SHERU_APPLY_HOUSE_CONFIG',
                config: {...d.config, adminNote: note},
              });
            }
          })
          .catch(() => {});
      } else if (data.type === 'SHERU_JOB_ARRIVED' && typeof data.jobId === 'string') {
        const jId = data.jobId;
        void apiFetch('/api/jobs/complete', {
          method: 'POST',
          headers: {'Content-Type': 'application/json'},
          body: JSON.stringify({jobId: jId}),
        })
          .then((r) => r.json())
          .then((resData: {ok?: boolean; rewardCoins?: number; coins?: number; xp?: number; error?: string}) => {
            if (resData?.ok) {
              setLiveVillageToast(`Job Complete! +${resData.rewardCoins || 150} Sheru Coins credited to your wallet!`);
              if (typeof resData.coins === 'number') {
                setProfile((prev) => (prev ? {...prev, coins: resData.coins!, xp: resData.xp ?? prev.xp} : prev));
              }
            } else if (resData?.error) {
              setLiveVillageToast(resData.error);
            }
          })
          .catch(() => {});
      } else if (data.type === 'SHERU_AWARD_COINS' && typeof data.amount === 'number' && data.amount > 0) {
        const bonus = Math.min(250, Math.round(data.amount));
        setProfile((prev) => (prev ? {...prev, coins: (prev.coins || 0) + bonus, xp: (prev.xp || 0) + Math.round(bonus * 0.4)} : prev));
      } else if (data.type === 'SHERU_DRIVE_UI_STATE') {
        setDrivingUiFocus(Boolean(data.driving || data.racing));
      } else if (data.type === 'SHERU_OVERLAY_UI_STATE') {
        setIframeOverlayOpen(Boolean(data.overlayOpen));
      } else if (data.type === 'SHERU_IFRAME_OVERLAY_OPENED') {
        // User opened a popup/modal/drawer inside the 3D world — immediately close any React popup!
        setDrawerOpen(false);
        setLoginModalOpen(false);
        setVillageOpen(false);
      } else if (data.type === 'SHERU_ACTIVITY_REWARD' && typeof data.activityId === 'string') {
        const actId = data.activityId;
        const detail = typeof data.detail === 'string' ? data.detail : '';
        if (!sessionTokenRef.current) {
          setLiveVillageToast('Awesome activity! Enter your Instagram name to bank your Sheru Coins & XP.');
          return;
        }
        void apiFetch('/api/activities/reward', {
          method: 'POST',
          headers: {'Content-Type': 'application/json'},
          body: JSON.stringify({activityId: actId, detail}),
        })
          .then((r) => r.json())
          .then(
            (resData: {
              ok?: boolean;
              alreadyRecent?: boolean;
              title?: string;
              coinsAwarded?: number;
              xpAwarded?: number;
              coins?: number;
              xp?: number;
              error?: string;
            }) => {
              if (resData?.ok && !resData.alreadyRecent && (resData.coinsAwarded || 0) > 0) {
                setLiveVillageToast(
                  `${resData.title || 'Activity Complete'}! +${resData.coinsAwarded} Sheru Coins & +${resData.xpAwarded || 0} XP!`,
                );
                if (typeof resData.coins === 'number') {
                  setProfile((prev) => (prev ? {...prev, coins: resData.coins!, xp: resData.xp ?? prev.xp} : prev));
                }
              }
            },
          )
          .catch(() => {});
      }
    };
    window.addEventListener('message', onMsg);
    return () => window.removeEventListener('message', onMsg);
  }, [apiFetch, postToWorld]);

  useEffect(() => {
    if (drawerOpen && signedInHandle) {
      refreshProfileAndSocial();
    }
  }, [drawerOpen, signedInHandle, refreshProfileAndSocial]);

  useEffect(() => {
    if (drawerOpen && activeTab === 'chat') {
      chatEndRef.current?.scrollIntoView({behavior: 'smooth'});
    }
  }, [messages, drawerOpen, activeTab, chatChannel]);

  const handleInstaSubmit = async (ev: FormEvent) => {
    ev.preventDefault();
    await signInWithInstagramHandle(instaInput, true);
  };

  const handleSwitchAccount = () => {
    sessionTokenRef.current = '';
    setSignedInHandle('');
    setProfile(null);
    setHasMatchedHouse(false);
    setFriends([]);
    setIncomingReqs([]);
    setOutgoingReqs([]);
    setMissions([]);
    setDmTarget(null);
    setChatChannel('global');
    try {
      window.sessionStorage.removeItem(LAST_HANDLE_KEY);
    } catch {
      // Ignore
    }
    openLoginModal();
  };

  const handleSendChat = (ev: FormEvent) => {
    ev.preventDefault();
    const text = chatInput.trim();
    if (!text) return;
    if (!wsRef.current || wsRef.current.readyState !== WebSocket.OPEN) {
      setSocialBanner('Reconnecting to Sheru City live chat...');
      return;
    }
    if (chatChannel === 'dm' && dmTarget) {
      wsRef.current.send(
        JSON.stringify({type: 'chat:send', channel: 'dm', targetUid: dmTarget.uid, body: text}),
      );
    } else {
      wsRef.current.send(JSON.stringify({type: 'chat:send', channel: chatChannel, body: text}));
    }
    setChatInput('');
  };

  const handleTriggerEmote = (emote: string) => {
    postToWorld({type: 'SHERU_MP_EMOTE', sessionId: selfSessionRef.current, emote});
    if (wsRef.current && wsRef.current.readyState === WebSocket.OPEN) {
      wsRef.current.send(JSON.stringify({type: 'player:emote', emote}));
    }
  };

  const handleOpenDm = async (targetUid: string, targetName: string) => {
    if (!signedInHandle) {
      openLoginModal();
      return;
    }
    setDmTarget({uid: targetUid, name: targetName});
    setChatChannel('dm');
    setActiveTab('chat');
    setLoginModalOpen(false);
    setVillageOpen(false);
    postToWorld({type: 'SHERU_CLOSE_IFRAME_OVERLAYS'});
    setDrawerOpen(true);
    try {
      const res = await apiFetch(`/api/chat/history?dmWith=${encodeURIComponent(targetUid)}`);
      if (res.ok) {
        const data = (await res.json()) as {messages?: ChatMessageItem[]};
        if (data.messages) {
          setMessages((prev) => {
            const map = new Map<string, ChatMessageItem>();
            for (const m of prev) map.set(m.id, m);
            for (const m of data.messages!) map.set(m.id, m);
            return Array.from(map.values()).slice(-80);
          });
        }
      }
    } catch {
      // Fallback to live messages
    }
  };

  const handleAddFriend = async (targetUid: string) => {
    if (!signedInHandle) {
      openLoginModal();
      return;
    }
    const res = await apiFetch('/api/friends/request', {
      method: 'POST',
      headers: {'Content-Type': 'application/json'},
      body: JSON.stringify({targetUid}),
    });
    if (res.ok) {
      setSocialBanner('Friend request sent!');
      await refreshProfileAndSocial();
    } else {
      const d = (await res.json().catch(() => ({}))) as {error?: string};
      setSocialBanner(d.error || 'Could not send friend request.');
    }
  };

  const handleRespondFriend = async (requesterUid: string, accept: boolean) => {
    const res = await apiFetch('/api/friends/respond', {
      method: 'POST',
      headers: {'Content-Type': 'application/json'},
      body: JSON.stringify({requesterUid, accept}),
    });
    if (res.ok) {
      await refreshProfileAndSocial();
    }
  };

  const handleRemoveFriend = async (targetUid: string) => {
    const res = await apiFetch(`/api/friends/${encodeURIComponent(targetUid)}`, {method: 'DELETE'});
    if (res.ok) {
      await refreshProfileAndSocial();
    }
  };

  const handleClaimMission = async (missionId: string) => {
    if (!signedInHandle) {
      openLoginModal();
      return;
    }
    const res = await apiFetch('/api/missions/claim', {
      method: 'POST',
      headers: {'Content-Type': 'application/json'},
      body: JSON.stringify({missionId}),
    });
    if (res.ok) {
      const data = (await res.json()) as {coins?: number; xp?: number; rewardCoins?: number};
      if (data.rewardCoins) {
        setSocialBanner(`Claimed +${data.rewardCoins} Sheru Coins!`);
      }
      await refreshProfileAndSocial();
    }
  };

  const handleSaveProfile = async (ev: FormEvent) => {
    ev.preventDefault();
    if (!signedInHandle) return;
    setSavingProfile(true);
    setProfileSavedMsg('');
    try {
      const res = await apiFetch('/api/profile', {
        method: 'PUT',
        headers: {'Content-Type': 'application/json'},
        body: JSON.stringify(profileForm),
      });
      if (res.ok) {
        const data = (await res.json()) as {profile?: PlayerProfile};
        if (data.profile) {
          setProfile(data.profile);
          postToWorld({type: 'SHERU_LOCAL_AVATAR_CONFIG', config: data.profile});
          setProfileSavedMsg('3D Human Avatar saved!');
        }
      }
    } finally {
      setSavingProfile(false);
    }
  };

  const activeDmChannel =
    chatChannel === 'dm' && dmTarget && profile
      ? `dm:${[profile.uid, dmTarget.uid].sort().join(':')}`
      : '';

  const visibleMessages = messages.filter((m) => {
    if (chatChannel === 'dm') return m.channel === activeDmChannel;
    if (chatChannel === 'nearby') return m.channel === 'nearby';
    return m.channel === 'global';
  });

  const friendUidSet = new Set(friends.map((f) => f.uid));
  const outgoingUidSet = new Set(outgoingReqs.map((o) => o.uid));

  const anyModalBlockingBar =
    drivingUiFocus || iframeOverlayOpen || loginModalOpen || villageOpen || adminOpen;

  return (
    <>
      {/* Unified Single-Row Top-Right Citizen, Hub & Social Bar (Aligned seamlessly beside iframe Menu button on Row 1!) */}
      {!anyModalBlockingBar && (
      <div className="fixed top-2.5 right-[54px] sm:top-3 sm:right-[102px] z-40 flex items-center gap-1 sm:gap-1.5">
        {signedInHandle && profile ? (
          <button
            type="button"
            onClick={() => {
              closeAllReactOverlays();
              postToWorld({type: 'SHERU_CLOSE_IFRAME_OVERLAYS'});
              postToWorld({
                type: 'SHERU_SPAWN_AT_HOUSE',
                handle: profile.houseHandle || signedInHandle,
                hasHouse: hasMatchedHouse,
              });
            }}
            title="Go to your Instagram House"
            className="flex h-9 sm:h-10 items-center gap-1 sm:gap-1.5 rounded-xl border border-amber-400/40 bg-[#0a0f1a]/92 px-2 sm:px-3 text-[11px] sm:text-xs font-bold text-amber-200 shadow-[0_10px_28px_rgba(0,0,0,0.48)] hover:border-amber-400/70 hover:bg-[#111827] transition whitespace-nowrap cursor-pointer"
          >
            <Home className="h-3.5 w-3.5 text-amber-400 shrink-0" />
            <span className="max-w-[54px] sm:max-w-[104px] truncate">@{signedInHandle}</span>
            {hasMatchedHouse && (
              <span title="Verified House Owner" className="inline-flex h-3.5 w-3.5 items-center justify-center rounded-full bg-sky-500 text-[9px] font-black text-white shrink-0">✓</span>
            )}
          </button>
        ) : (
          <button
            type="button"
            onClick={openLoginModal}
            className="flex h-9 sm:h-10 items-center gap-1 sm:gap-1.5 rounded-xl bg-amber-400 px-2.5 sm:px-3 text-[11px] sm:text-xs font-extrabold text-slate-950 shadow-[0_10px_28px_rgba(0,0,0,0.42)] hover:bg-amber-300 transition whitespace-nowrap cursor-pointer"
          >
            <Home className="h-3.5 w-3.5 shrink-0" />
            <span className="sm:hidden">Sign In</span>
            <span className="hidden sm:inline">Enter Name</span>
          </button>
        )}

        <button
          type="button"
          onClick={() => openVillageHub(unreadInboxCount > 0 ? 'inbox' : 'houses')}
          title="Open Sheru Village Hub (Houses, Poster, Daily Rewards, Jobs, Inbox)"
          className="relative flex h-9 sm:h-10 items-center gap-1.5 rounded-xl border border-white/12 bg-[#0a0f1a]/92 px-2.5 sm:px-3 text-[11px] sm:text-xs font-bold text-amber-200 shadow-[0_10px_28px_rgba(0,0,0,0.48)] hover:border-amber-400/55 hover:bg-[#111827] transition whitespace-nowrap cursor-pointer"
        >
          <Crown className="h-3.5 w-3.5 text-amber-400 shrink-0" />
          <span className="hidden md:inline">Village</span>
          {unreadInboxCount > 0 && (
            <span className="flex h-4 min-w-[16px] items-center justify-center rounded-md bg-rose-500 px-1 text-[10px] font-black text-white">
              {unreadInboxCount}
            </span>
          )}
        </button>

        <button
          type="button"
          onClick={toggleSocialDrawer}
          className={`relative flex h-9 sm:h-10 items-center gap-1.5 rounded-xl border px-2.5 sm:px-3 text-[11px] sm:text-xs font-bold shadow-[0_10px_28px_rgba(0,0,0,0.48)] transition whitespace-nowrap cursor-pointer ${
            drawerOpen
              ? 'border-amber-400 bg-amber-400/20 text-amber-200'
              : 'border-white/12 bg-[#0a0f1a]/92 text-slate-100 hover:border-amber-400/50 hover:text-white'
          }`}
        >
          <Users className="h-3.5 w-3.5 text-emerald-400 shrink-0" />
          <span className="tabular-nums">{Math.max(1, onlinePlayers.length)}</span>
          <span className="hidden md:inline">Social</span>
          {(unreadCount > 0 || incomingReqs.length > 0) && (
            <span className="ml-0.5 flex h-4 min-w-[16px] items-center justify-center rounded-md bg-amber-400 px-1 text-[10px] font-black text-slate-950">
              {unreadCount + incomingReqs.length}
            </span>
          )}
        </button>
      </div>
      )}

      {/* Live Personalized House Message Notification from Sheru Admin */}
      {liveAdminToast && !anyModalBlockingBar && !drawerOpen && (
        <div className="fixed top-[104px] sm:top-[62px] left-1/2 z-50 w-[92vw] max-w-md -translate-x-1/2 rounded-2xl border border-amber-400/55 bg-[#0a0f1a]/96 p-3.5 text-slate-100 shadow-2xl">
          <div className="flex items-start justify-between gap-2">
            <div className="flex items-center gap-1.5 text-xs font-extrabold text-amber-300">
              <Mail className="h-4 w-4 text-amber-400 shrink-0" />
              <span>{liveAdminToast.title}</span>
            </div>
            <button
              type="button"
              onClick={() => setLiveAdminToast(null)}
              className="rounded p-0.5 text-slate-400 hover:text-white cursor-pointer"
              aria-label="Dismiss notification"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
          <p className="mt-1 line-clamp-2 text-xs text-slate-200">{liveAdminToast.message}</p>
          <div className="mt-2.5 flex items-center justify-end gap-2">
            <button
              type="button"
              onClick={() => openVillageHub('inbox')}
              className="rounded-lg bg-amber-400 px-3 py-1 text-[11px] font-extrabold text-slate-950 hover:bg-amber-300 cursor-pointer"
            >
              Open House Inbox
            </button>
          </div>
        </div>
      )}

      {/* Live Village Toast (Job Complete / House Visits / Knocks) */}
      {liveVillageToast && !liveAdminToast && !anyModalBlockingBar && !drawerOpen && (
        <div className="fixed top-[104px] sm:top-[62px] left-1/2 z-40 flex max-w-[92vw] sm:max-w-md -translate-x-1/2 items-center gap-2 rounded-xl border border-emerald-400/45 bg-[#0a0f1a]/95 px-3.5 py-2 text-xs font-bold text-emerald-200 shadow-xl">
          <span className="truncate">{liveVillageToast}</span>
          <button type="button" onClick={() => setLiveVillageToast('')} className="text-slate-400 hover:text-white shrink-0 cursor-pointer">
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      )}

      {/* Instant Instagram Username Entry & House Match Modal */}
      {loginModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 p-4"
          onClick={(ev) => {
            if (ev.target === ev.currentTarget) setLoginModalOpen(false);
          }}
        >
          <div className="w-full max-w-sm rounded-2xl border border-white/15 bg-slate-900 p-5 text-slate-100 shadow-2xl">
            <div className="flex items-start justify-between gap-2">
              <div>
                <h2 className="text-base font-extrabold text-white">
                  Enter Your Instagram Name
                </h2>
                <p className="mt-1 text-xs leading-relaxed text-slate-400">
                  Your name will be printed on your outfit and matched to your house in Sheru City.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setLoginModalOpen(false)}
                className="rounded-lg bg-slate-800 p-1.5 text-slate-300 hover:bg-slate-700 hover:text-white"
                aria-label="Close login modal"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={handleInstaSubmit} className="mt-4 space-y-3">
              <div className="flex items-center rounded-xl border border-white/15 bg-slate-950 px-3 focus-within:border-amber-400">
                <span className="text-sm font-black text-amber-400">@</span>
                <input
                  type="text"
                  autoFocus
                  maxLength={32}
                  value={instaInput}
                  onChange={(ev) => setInstaInput(ev.target.value)}
                  placeholder="your_instagram_name"
                  className="w-full bg-transparent px-2 py-2.5 text-sm font-semibold text-white placeholder-slate-500 focus:outline-none"
                />
              </div>

              {authError && (
                <p className="rounded-lg border border-rose-400/30 bg-rose-500/15 px-3 py-2 text-xs text-rose-200">
                  {authError}
                </p>
              )}

              <button
                type="submit"
                disabled={authBusy}
                className="w-full rounded-xl bg-amber-400 px-4 py-2.5 text-sm font-extrabold text-slate-950 transition hover:bg-amber-300 disabled:opacity-60"
              >
                {authBusy ? 'Entering City...' : 'Enter Sheru City'}
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Sheru City Multiplayer Social Hub Drawer (with tap-outside dismiss backdrop) */}
      {drawerOpen && (
        <>
        <div
          className="fixed inset-0 z-40 bg-slate-950/25"
          onClick={() => setDrawerOpen(false)}
          aria-hidden="true"
        />
        <aside className="fixed top-[98px] sm:top-[58px] right-2.5 sm:right-3 z-50 flex h-[68dvh] sm:h-[74dvh] max-h-[580px] w-[92vw] max-w-sm flex-col overflow-hidden rounded-2xl border border-amber-400/35 bg-slate-950/95 text-slate-100 shadow-2xl">
          {/* Header */}
          <div className="flex items-center justify-between border-b border-white/10 px-4 py-3">
            <div className="min-w-0">
              <div className="flex items-center gap-1.5 text-xs font-black tracking-wide text-amber-300">
                <span>🦁 SHERU CITY LIVE</span>
                <span className="rounded bg-emerald-500/20 px-1.5 py-0.5 text-[10px] font-bold text-emerald-300">
                  {Math.max(1, onlinePlayers.length)} Online
                </span>
              </div>
              {profile && (
                <div className="mt-0.5 flex items-center gap-2 text-[11px] text-slate-400">
                  <span className="truncate font-semibold text-slate-200">{profile.displayName}</span>
                  <span className="text-amber-300 font-bold tabular-nums">🪙 {profile.coins}</span>
                  <span className="text-sky-300 font-bold tabular-nums">⭐ {profile.xp} XP</span>
                </div>
              )}
            </div>
            <div className="flex items-center gap-1.5">
              {onOpenAdmin && (
                <button
                  type="button"
                  onClick={() => {
                    setDrawerOpen(false);
                    onOpenAdmin();
                  }}
                  title="Open Admin Console (Custom Follower House Messages & Upload)"
                  className="inline-flex items-center gap-1 rounded-lg border border-amber-400/35 bg-amber-500/15 px-2 py-1 text-[10px] font-extrabold text-amber-300 hover:bg-amber-500/25"
                >
                  <ShieldCheck className="h-3.5 w-3.5" />
                  Admin
                </button>
              )}
              <button
                type="button"
                onClick={() => setDrawerOpen(false)}
                className="rounded-lg bg-slate-800 p-1.5 text-slate-300 hover:bg-slate-700 hover:text-white"
                aria-label="Close social drawer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          </div>

          {/* Tabs */}
          <div className="grid grid-cols-4 border-b border-white/10 bg-slate-900/80 text-[11px] font-bold">
            <button
              type="button"
              onClick={() => setActiveTab('chat')}
              className={`flex items-center justify-center gap-1 py-2.5 transition ${
                activeTab === 'chat'
                  ? 'border-b-2 border-amber-400 text-amber-300'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              <MessageCircle className="h-3.5 w-3.5" />
              Chat
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('people')}
              className={`flex items-center justify-center gap-1 py-2.5 transition ${
                activeTab === 'people'
                  ? 'border-b-2 border-amber-400 text-amber-300'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              <Users className="h-3.5 w-3.5" />
              People
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('missions')}
              className={`flex items-center justify-center gap-1 py-2.5 transition ${
                activeTab === 'missions'
                  ? 'border-b-2 border-amber-400 text-amber-300'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              <Trophy className="h-3.5 w-3.5" />
              Quests
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('profile')}
              className={`flex items-center justify-center gap-1 py-2.5 transition ${
                activeTab === 'profile'
                  ? 'border-b-2 border-amber-400 text-amber-300'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              <Sparkles className="h-3.5 w-3.5" />
              Avatar
            </button>
          </div>

          {socialBanner && (
            <div className="flex items-center justify-between gap-2 border-b border-amber-400/20 bg-amber-500/10 px-3 py-1.5 text-[11px] text-amber-200">
              <span>{socialBanner}</span>
              <button
                type="button"
                onClick={() => setSocialBanner('')}
                className="text-amber-300 hover:text-white"
              >
                ✕
              </button>
            </div>
          )}

          {/* TAB 1: LIVE MULTIPLAYER CHAT */}
          {activeTab === 'chat' && (
            <div className="flex min-h-0 flex-1 flex-col">
              <div className="flex items-center gap-1.5 border-b border-white/10 px-3 py-2 text-[11px]">
                <button
                  type="button"
                  onClick={() => setChatChannel('global')}
                  className={`rounded-lg px-2.5 py-1 font-bold transition ${
                    chatChannel === 'global'
                      ? 'bg-amber-400 text-slate-950'
                      : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
                  }`}
                >
                  🌍 Global
                </button>
                <button
                  type="button"
                  onClick={() => setChatChannel('nearby')}
                  className={`rounded-lg px-2.5 py-1 font-bold transition ${
                    chatChannel === 'nearby'
                      ? 'bg-sky-400 text-slate-950'
                      : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
                  }`}
                >
                  📍 Nearby
                </button>
                {dmTarget && (
                  <button
                    type="button"
                    onClick={() => setChatChannel('dm')}
                    className={`truncate rounded-lg px-2.5 py-1 font-bold transition ${
                      chatChannel === 'dm'
                        ? 'bg-emerald-400 text-slate-950'
                        : 'bg-slate-800 text-emerald-200 hover:bg-slate-700'
                    }`}
                  >
                    🔒 {dmTarget.name}
                  </button>
                )}
              </div>

              <div className="flex-1 space-y-2 overflow-y-auto px-3 py-2.5 text-xs">
                {visibleMessages.length === 0 ? (
                  <div className="py-10 text-center text-slate-400">
                    Say hello to other players exploring Sheru City!
                  </div>
                ) : (
                  visibleMessages.map((m) => {
                    const isMine =
                      (profile && m.senderUid === profile.uid) || m.senderSessionId === selfSessionId;
                    return (
                      <div
                        key={m.id}
                        className={`rounded-xl px-3 py-2 ${
                          isMine
                            ? 'ml-6 border border-amber-400/30 bg-amber-500/15 text-amber-50'
                            : 'mr-6 border border-white/10 bg-slate-900 text-slate-100'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2 text-[10px]">
                          <span className="font-extrabold text-amber-300">{m.senderName}</span>
                          <span className="text-slate-500">
                            {new Date(m.createdAt).toLocaleTimeString([], {
                              hour: '2-digit',
                              minute: '2-digit',
                            })}
                          </span>
                        </div>
                        <p className="mt-0.5 break-words leading-snug text-slate-100">{m.body}</p>
                      </div>
                    );
                  })
                )}
                <div ref={chatEndRef} />
              </div>

              {/* Quick 3D Emotes Row */}
              <div className="flex items-center gap-1 overflow-x-auto border-t border-white/10 bg-slate-900/60 px-2.5 py-1.5">
                {EMOTES.map((em) => (
                  <button
                    key={em.id}
                    type="button"
                    onClick={() => handleTriggerEmote(em.id)}
                    className="shrink-0 rounded-lg border border-white/10 bg-slate-800 px-2 py-1 text-[10px] font-bold text-slate-200 hover:bg-slate-700"
                  >
                    {em.label}
                  </button>
                ))}
              </div>

              <form onSubmit={handleSendChat} className="flex items-center gap-2 border-t border-white/10 p-2.5">
                <input
                  type="text"
                  maxLength={200}
                  value={chatInput}
                  onChange={(ev) => setChatInput(ev.target.value)}
                  placeholder={
                    chatChannel === 'dm' && dmTarget
                      ? `Message ${dmTarget.name}...`
                      : `Chat in ${chatChannel}...`
                  }
                  className="flex-1 rounded-xl border border-white/15 bg-slate-900 px-3 py-2 text-xs text-white placeholder-slate-500 focus:border-amber-400 focus:outline-none"
                />
                <button
                  type="submit"
                  className="rounded-xl bg-amber-400 p-2 text-slate-950 hover:bg-amber-300 transition"
                  aria-label="Send message"
                >
                  <Send className="h-4 w-4" />
                </button>
              </form>
            </div>
          )}

          {/* TAB 2: LIVE ONLINE PLAYERS & FRIENDS */}
          {activeTab === 'people' && (
            <div className="flex-1 space-y-4 overflow-y-auto p-3 text-xs">
              <div>
                <div className="mb-1.5 text-[10px] font-extrabold uppercase tracking-wider text-emerald-300">
                  Online in Sheru City ({onlinePlayers.length})
                </div>
                <div className="space-y-1.5">
                  {onlinePlayers.map((p) => {
                    const isSelf = p.sessionId === selfSessionId;
                    const isFriend = friendUidSet.has(p.uid);
                    const isPending = outgoingUidSet.has(p.uid);
                    return (
                      <div
                        key={p.sessionId}
                        className="flex items-center justify-between gap-2 rounded-xl border border-white/10 bg-slate-900/90 px-3 py-2"
                      >
                        <div className="min-w-0">
                          <div className="flex items-center gap-1.5 font-bold text-white">
                            <span className="h-2 w-2 rounded-full bg-emerald-400" />
                            <span className="truncate">{p.displayName}</span>
                            {isSelf && (
                              <span className="rounded bg-amber-400/20 px-1 text-[9px] text-amber-300">
                                YOU
                              </span>
                            )}
                          </div>
                          <div className="truncate text-[10px] text-slate-400">
                            {p.zone || 'Sheru City'} · {p.mode}
                          </div>
                        </div>
                        {!isSelf && (
                          <div className="flex shrink-0 items-center gap-1">
                            <button
                              type="button"
                              title="Teleport near player"
                              onClick={() => {
                                postToWorld({
                                  type: 'SHERU_TELEPORT_TO',
                                  x: p.x + 6,
                                  z: p.z + 6,
                                  label: p.displayName,
                                  enterRoam: true,
                                });
                                setDrawerOpen(false);
                              }}
                              className="rounded-lg bg-sky-500/20 p-1.5 text-sky-200 hover:bg-sky-500/35"
                            >
                              <Compass className="h-3.5 w-3.5" />
                            </button>
                            {!p.isGuest && (
                              <>
                                <button
                                  type="button"
                                  title="Private message"
                                  onClick={() => handleOpenDm(p.uid, p.displayName)}
                                  className="rounded-lg bg-slate-800 p-1.5 text-slate-200 hover:bg-slate-700"
                                >
                                  <MessageCircle className="h-3.5 w-3.5" />
                                </button>
                                {!isFriend && !isPending && (
                                  <button
                                    type="button"
                                    title="Add Friend"
                                    onClick={() => handleAddFriend(p.uid)}
                                    className="rounded-lg bg-amber-400/20 p-1.5 text-amber-200 hover:bg-amber-400/35"
                                  >
                                    <UserPlus className="h-3.5 w-3.5" />
                                  </button>
                                )}
                              </>
                            )}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>

              {incomingReqs.length > 0 && (
                <div>
                  <div className="mb-1.5 text-[10px] font-extrabold uppercase tracking-wider text-amber-300">
                    Incoming Friend Requests ({incomingReqs.length})
                  </div>
                  <div className="space-y-1.5">
                    {incomingReqs.map((req) => (
                      <div
                        key={req.id}
                        className="flex items-center justify-between gap-2 rounded-xl border border-amber-400/30 bg-amber-500/10 px-3 py-2"
                      >
                        <span className="truncate font-bold text-white">{req.displayName}</span>
                        <div className="flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => handleRespondFriend(req.uid, true)}
                            className="rounded-lg bg-emerald-500 px-2 py-1 text-[10px] font-extrabold text-slate-950"
                          >
                            Accept
                          </button>
                          <button
                            type="button"
                            onClick={() => handleRespondFriend(req.uid, false)}
                            className="rounded-lg bg-slate-800 px-2 py-1 text-[10px] font-bold text-slate-300"
                          >
                            Decline
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              <div>
                <div className="mb-1.5 flex items-center justify-between text-[10px] font-extrabold uppercase tracking-wider text-slate-400">
                  <span>My Friends ({friends.length})</span>
                  {!signedInHandle && (
                    <button
                      type="button"
                      onClick={() => setLoginModalOpen(true)}
                      className="text-amber-300 hover:underline"
                    >
                      Enter Insta ID
                    </button>
                  )}
                </div>
                {friends.length === 0 ? (
                  <div className="rounded-xl border border-white/10 bg-slate-900/60 p-3 text-center text-[11px] text-slate-400">
                    {signedInHandle
                      ? 'Add online players as friends to visit their houses and chat privately.'
                      : 'Enter your Instagram username to save friends and visit houses together.'}
                  </div>
                ) : (
                  <div className="space-y-1.5">
                    {friends.map((f) => (
                      <div
                        key={f.uid}
                        className="flex items-center justify-between gap-2 rounded-xl border border-white/10 bg-slate-900/90 px-3 py-2"
                      >
                        <div className="min-w-0">
                          <div className="flex items-center gap-1.5 font-bold text-white">
                            <span
                              className={`h-2 w-2 rounded-full ${
                                f.online ? 'bg-emerald-400' : 'bg-slate-600'
                              }`}
                            />
                            <span className="truncate">{f.displayName}</span>
                          </div>
                          <div className="truncate text-[10px] text-slate-400">
                            {f.online ? f.zone : 'Offline'}
                            {f.houseHandle ? ` · @${f.houseHandle}` : ''}
                          </div>
                        </div>
                        <div className="flex shrink-0 items-center gap-1">
                          {f.online && (
                            <button
                              type="button"
                              title="Join Friend"
                              onClick={() => {
                                postToWorld({
                                  type: 'SHERU_TELEPORT_TO',
                                  x: f.x + 5,
                                  z: f.z + 5,
                                  label: f.displayName,
                                  enterRoam: true,
                                });
                                setDrawerOpen(false);
                              }}
                              className="rounded-lg bg-sky-500/20 p-1.5 text-sky-200 hover:bg-sky-500/35"
                            >
                              <Compass className="h-3.5 w-3.5" />
                            </button>
                          )}
                          {f.houseHandle && (
                            <button
                              type="button"
                              title="Visit Friend's House"
                              onClick={() => {
                                postToWorld({type: 'SHERU_VISIT_HOUSE', handle: f.houseHandle});
                                setDrawerOpen(false);
                              }}
                              className="rounded-lg bg-amber-400/20 p-1.5 text-amber-200 hover:bg-amber-400/35"
                            >
                              <Home className="h-3.5 w-3.5" />
                            </button>
                          )}
                          <button
                            type="button"
                            title="Private Message"
                            onClick={() => handleOpenDm(f.uid, f.displayName)}
                            className="rounded-lg bg-slate-800 p-1.5 text-slate-200 hover:bg-slate-700"
                          >
                            <MessageCircle className="h-3.5 w-3.5" />
                          </button>
                          <button
                            type="button"
                            title="Remove Friend"
                            onClick={() => handleRemoveFriend(f.uid)}
                            className="rounded-lg bg-rose-500/15 p-1.5 text-rose-300 hover:bg-rose-500/30"
                          >
                            <X className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* TAB 3: DAILY MISSIONS & COIN REWARDS */}
          {activeTab === 'missions' && (
            <div className="flex-1 space-y-2.5 overflow-y-auto p-3 text-xs">
              {!signedInHandle ? (
                <div className="rounded-2xl border border-amber-400/30 bg-slate-900 p-4 text-center">
                  <Trophy className="mx-auto h-7 w-7 text-amber-400" />
                  <h3 className="mt-2 font-extrabold text-white">Daily Sheru City Quests</h3>
                  <p className="mt-1 text-[11px] text-slate-400">
                    Enter your Instagram username to earn Sheru Coins &amp; XP as you explore.
                  </p>
                  <button
                    type="button"
                    onClick={() => setLoginModalOpen(true)}
                    className="mt-3 rounded-xl bg-amber-400 px-4 py-2 text-xs font-extrabold text-slate-950 hover:bg-amber-300"
                  >
                    Enter Instagram Name
                  </button>
                </div>
              ) : (
                missions.map((m) => {
                  const ready = Boolean(unlockedMissions[m.id]);
                  return (
                    <div
                      key={m.id}
                      className={`rounded-xl border p-3 ${
                        m.claimed
                          ? 'border-emerald-400/25 bg-emerald-500/10'
                          : ready
                            ? 'border-amber-400/55 bg-amber-500/15'
                            : 'border-white/10 bg-slate-900'
                      }`}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <div className="font-extrabold text-white">
                            {m.icon} {m.title}
                          </div>
                          <p className="mt-0.5 text-[11px] text-slate-400">{m.description}</p>
                        </div>
                        <span className="shrink-0 rounded-lg bg-slate-950/80 px-2 py-1 text-[10px] font-extrabold text-amber-300">
                          +{m.rewardCoins} 🪙
                        </span>
                      </div>
                      <div className="mt-2 flex items-center justify-end">
                        {m.claimed ? (
                          <span className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-300">
                            <Check className="h-3.5 w-3.5" /> Claimed Today
                          </span>
                        ) : (
                          <button
                            type="button"
                            onClick={() => handleClaimMission(m.id)}
                            className={`rounded-lg px-3 py-1 text-[11px] font-extrabold transition ${
                              ready
                                ? 'bg-amber-400 text-slate-950 hover:bg-amber-300'
                                : 'bg-slate-800 text-amber-200 hover:bg-slate-700'
                            }`}
                          >
                            {ready ? 'Claim Reward!' : 'Claim Coins'}
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          )}

          {/* TAB 4: 3D HUMAN AVATAR & INSTAGRAM HOUSE PROFILE */}
          {activeTab === 'profile' && (
            <div className="flex-1 overflow-y-auto p-3 text-xs">
              {!signedInHandle ? (
                <div className="rounded-2xl border border-amber-400/30 bg-slate-900 p-4 text-center">
                  <UserCheck className="mx-auto h-7 w-7 text-amber-400" />
                  <h3 className="mt-2 font-extrabold text-white">Match Your Instagram House</h3>
                  <p className="mt-1 text-[11px] text-slate-400">
                    Just type your Instagram username — no Google or email needed — to spawn outside your house as a real 3D human!
                  </p>
                  <button
                    type="button"
                    onClick={() => setLoginModalOpen(true)}
                    className="mt-3 rounded-xl bg-amber-400 px-4 py-2 text-xs font-extrabold text-slate-950 hover:bg-amber-300"
                  >
                    Enter Instagram Name
                  </button>
                </div>
              ) : (
                <form onSubmit={handleSaveProfile} className="space-y-3">
                  <div className="rounded-xl border border-amber-400/30 bg-amber-500/10 px-3 py-2 text-[11px]">
                    <div className="font-extrabold text-amber-200">
                      {hasMatchedHouse
                        ? `✅ Matched Villa for @${signedInHandle}`
                        : `🚶 Exploring as @${signedInHandle}`}
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        postToWorld({
                          type: 'SHERU_SPAWN_AT_HOUSE',
                          handle: profileForm.houseHandle || signedInHandle,
                          hasHouse: hasMatchedHouse,
                        });
                        setDrawerOpen(false);
                      }}
                      className="mt-1 text-[11px] font-bold text-sky-300 hover:underline"
                    >
                      🏠 Walk to my villa &amp; explore inside →
                    </button>
                  </div>

                  <div>
                    <label className="text-[10px] font-bold uppercase text-slate-400">Display Name</label>
                    <input
                      type="text"
                      maxLength={32}
                      value={profileForm.displayName}
                      onChange={(ev) =>
                        setProfileForm((f) => ({...f, displayName: ev.target.value}))
                      }
                      className="mt-1 w-full rounded-xl border border-white/15 bg-slate-900 px-3 py-2 text-xs text-white focus:border-amber-400 focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="text-[10px] font-bold uppercase text-slate-400">Bio</label>
                    <input
                      type="text"
                      maxLength={100}
                      value={profileForm.bio}
                      onChange={(ev) => setProfileForm((f) => ({...f, bio: ev.target.value}))}
                      className="mt-1 w-full rounded-xl border border-white/15 bg-slate-900 px-3 py-2 text-xs text-white focus:border-amber-400 focus:outline-none"
                    />
                  </div>

                  <div>
                    <div className="flex items-center justify-between">
                      <div className="text-[10px] font-bold uppercase text-slate-400">
                        Realistic 3D Human Model (GLB)
                      </div>
                      <span className="text-[10px] font-semibold text-emerald-300">
                        {avatarManifestCounts.installed}/{avatarManifestCounts.total} installed
                      </span>
                    </div>
                    <div className="mt-1.5 grid grid-cols-1 gap-1.5">
                      {avatarModels.map((m) => {
                        const selected = (profileForm.avatarModelId || 'human_001') === m.id;
                        return (
                          <button
                            key={m.id}
                            type="button"
                            onClick={() => {
                              const nextForm = {...profileForm, avatarModelId: m.id};
                              setProfileForm(nextForm);
                              postToWorld({
                                type: 'SHERU_LOCAL_AVATAR_CONFIG',
                                config: nextForm,
                              });
                            }}
                            className={`flex items-center justify-between rounded-xl border px-2.5 py-2 text-left text-xs transition ${
                              selected
                                ? 'border-amber-400 bg-amber-400/15 text-amber-200 font-bold'
                                : 'border-white/10 bg-slate-900/80 text-slate-200 hover:border-white/25'
                            }`}
                          >
                            <span className="truncate">{m.name}</span>
                            <span className="ml-2 shrink-0 rounded bg-slate-800 px-1.5 py-0.5 text-[10px] uppercase text-slate-300">
                              {m.gender}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {[
                    {label: 'Shirt / Outfit Tint', key: 'avatarShirt' as const, list: SHIRT_SWATCHES},
                    {label: 'Pants Tint', key: 'avatarPants' as const, list: PANTS_SWATCHES},
                  ].map((group) => (
                    <div key={group.key}>
                      <div className="text-[10px] font-bold uppercase text-slate-400">{group.label}</div>
                      <div className="mt-1.5 flex flex-wrap gap-2">
                        {group.list.map((hex) => (
                          <button
                            key={hex}
                            type="button"
                            onClick={() => {
                              const nextForm = {...profileForm, [group.key]: hex};
                              setProfileForm(nextForm);
                              postToWorld({
                                type: 'SHERU_LOCAL_AVATAR_CONFIG',
                                config: nextForm,
                              });
                            }}
                            className={`h-6 w-6 rounded-full border-2 transition ${
                              profileForm[group.key] === hex
                                ? 'scale-110 border-amber-400'
                                : 'border-white/20'
                            }`}
                            style={{backgroundColor: hex}}
                            aria-label={`Select ${group.label} ${hex}`}
                          />
                        ))}
                      </div>
                    </div>
                  ))}

                  {profileSavedMsg && (
                    <div className="rounded-lg border border-emerald-400/35 bg-emerald-500/15 px-3 py-1.5 text-[11px] font-bold text-emerald-200">
                      {profileSavedMsg}
                    </div>
                  )}

                  <div className="flex items-center gap-2 pt-1">
                    <button
                      type="submit"
                      disabled={savingProfile}
                      className="flex-1 rounded-xl bg-amber-400 py-2 text-xs font-extrabold text-slate-950 hover:bg-amber-300 disabled:opacity-60"
                    >
                      {savingProfile ? 'Saving...' : 'Save 3D Human'}
                    </button>
                    <button
                      type="button"
                      onClick={handleSwitchAccount}
                      className="inline-flex items-center gap-1 rounded-xl border border-white/15 bg-slate-900 px-3 py-2 text-xs font-bold text-slate-300 hover:bg-slate-800"
                    >
                      <LogOut className="h-3.5 w-3.5" />
                      Switch
                    </button>
                  </div>
                </form>
              )}
            </div>
          )}
        </aside>
        </>
      )}

      <VillageHubModal
        open={villageOpen}
        initialTab={villageTab}
        signedInHandle={signedInHandle}
        apiFetch={apiFetch}
        postToWorld={postToWorld}
        onClose={() => setVillageOpen(false)}
        onRequireSignIn={() => {
          openLoginModal();
        }}
        onWalletUpdated={(coins, xp) => {
          if (typeof coins === 'number') {
            setProfile((prev) => (prev ? {...prev, coins, xp: xp ?? prev.xp} : prev));
          }
        }}
        onUnreadInboxChange={(count) => setUnreadInboxCount(count)}
        latestScreenshot={latestScreenshot}
      />
    </>
  );
}

import {useCallback, useEffect, useRef, useState} from 'react';
import type {FormEvent, RefObject} from 'react';
import {
  Check,
  Compass,
  Home,
  LogOut,
  MessageCircle,
  Send,
  Sparkles,
  Trophy,
  UserCheck,
  UserPlus,
  Users,
  X,
} from 'lucide-react';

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
}

const SHIRT_SWATCHES = ['#f59e0b', '#ef4444', '#3b82f6', '#10b981', '#8b5cf6', '#ec4899', '#0f172a', '#f8fafc'];
const PANTS_SWATCHES = ['#1e293b', '#0f172a', '#1e3a8a', '#3f3f46', '#78350f', '#14532d'];
const SKIN_SWATCHES = ['#f5d0b5', '#e6b18a', '#d69a6c', '#b6784e', '#8d5524', '#5c3818'];
const HAIR_SWATCHES = ['#1a1412', '#3b2416', '#78350f', '#eab308', '#94a3b8', '#f8fafc'];

const EMOTES = [
  {id: 'wave', label: '👋 Wave'},
  {id: 'dance', label: '💃 Dance'},
  {id: 'cheer', label: '🙌 Cheer'},
  {id: 'sit', label: '🪑 Chill'},
  {id: 'salute', label: '🫡 Salute'},
];

const LAST_HANDLE_KEY = 'sheru_city_last_ig_handle';

export default function SocialHub({iframeRef}: SocialHubProps) {
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [loginModalOpen, setLoginModalOpen] = useState(false);
  const [activeTab, setActiveTab] = useState<'chat' | 'people' | 'missions' | 'profile'>('chat');

  const [instaInput, setInstaInput] = useState('');
  const [authBusy, setAuthBusy] = useState(false);
  const [authError, setAuthError] = useState('');
  const [hasMatchedHouse, setHasMatchedHouse] = useState(false);
  const sessionTokenRef = useRef<string>('');
  const [signedInHandle, setSignedInHandle] = useState('');

  const [profile, setProfile] = useState<PlayerProfile | null>(null);
  const [profileForm, setProfileForm] = useState({
    displayName: '',
    houseHandle: '',
    bio: '',
    avatarShirt: '#f59e0b',
    avatarPants: '#1e293b',
    avatarSkin: '#d69a6c',
    avatarHair: '#1a1412',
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
          });
          postToWorld({type: 'SHERU_LOCAL_AVATAR_CONFIG', config: data.profile});
        }

        if (wsRef.current && wsRef.current.readyState === WebSocket.OPEN) {
          wsRef.current.send(JSON.stringify({type: 'player:join', token: data.token}));
        }

        setLoginModalOpen(false);
        await refreshProfileAndSocial();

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

  // Restore Instagram handle seamlessly within the browser tab session
  useEffect(() => {
    try {
      const prev = window.sessionStorage.getItem(LAST_HANDLE_KEY);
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
      }
    };
    window.addEventListener('message', onMsg);
    return () => window.removeEventListener('message', onMsg);
  }, []);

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
    setLoginModalOpen(true);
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
      setLoginModalOpen(true);
      return;
    }
    setDmTarget({uid: targetUid, name: targetName});
    setChatChannel('dm');
    setActiveTab('chat');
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
      setLoginModalOpen(true);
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
      setLoginModalOpen(true);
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

  return (
    <>
      {/* Compact Top-Right Instagram Citizen & Live Multiplayer Bar (Positioned beside Menu with zero bottom overlap!) */}
      <div className="fixed top-3 right-[78px] z-40 flex items-center gap-1.5">
        {signedInHandle && profile ? (
          <button
            type="button"
            onClick={() =>
              postToWorld({
                type: 'SHERU_SPAWN_AT_HOUSE',
                handle: profile.houseHandle || signedInHandle,
                hasHouse: hasMatchedHouse,
              })
            }
            title="Go to your Instagram House"
            className="flex items-center gap-1.5 rounded-xl border border-amber-400/45 bg-slate-950/88 px-2.5 sm:px-3 py-2 text-xs font-extrabold text-amber-200 shadow-lg hover:bg-slate-900 transition whitespace-nowrap"
          >
            <Home className="h-3.5 w-3.5 text-amber-400 shrink-0" />
            <span className="max-w-[84px] sm:max-w-[116px] truncate">@{signedInHandle}</span>
          </button>
        ) : (
          <button
            type="button"
            onClick={() => {
              setAuthError('');
              setLoginModalOpen(true);
            }}
            className="flex items-center gap-1.5 rounded-xl bg-amber-400 px-3 py-2 text-xs font-extrabold text-slate-950 shadow-lg hover:bg-amber-300 transition whitespace-nowrap"
          >
            <Home className="h-3.5 w-3.5 shrink-0" />
            <span>Enter Name</span>
          </button>
        )}

        <button
          type="button"
          onClick={() => setDrawerOpen((o) => !o)}
          className="relative flex items-center gap-1.5 rounded-xl border border-white/15 bg-slate-950/88 px-2.5 sm:px-3 py-2 text-xs font-bold text-slate-100 shadow-lg hover:border-amber-400/50 hover:text-white transition whitespace-nowrap"
        >
          <Users className="h-3.5 w-3.5 text-emerald-300 shrink-0" />
          <span className="tabular-nums">{Math.max(1, onlinePlayers.length)}</span>
          <span className="hidden md:inline">Social</span>
          {(unreadCount > 0 || incomingReqs.length > 0) && (
            <span className="ml-0.5 flex h-4 min-w-[16px] items-center justify-center rounded-md bg-amber-400 px-1 text-[10px] font-black text-slate-950">
              {unreadCount + incomingReqs.length}
            </span>
          )}
        </button>
      </div>

      {/* Instant Instagram Username Entry & House Match Modal */}
      {loginModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 p-4">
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

      {/* Sheru City Multiplayer Social Hub Drawer */}
      {drawerOpen && (
        <aside className="fixed top-14 right-3 z-50 flex h-[74vh] max-h-[580px] w-[92vw] max-w-sm flex-col overflow-hidden rounded-2xl border border-amber-400/35 bg-slate-950/95 text-slate-100 shadow-2xl">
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
            <button
              type="button"
              onClick={() => setDrawerOpen(false)}
              className="rounded-lg bg-slate-800 p-1.5 text-slate-300 hover:bg-slate-700 hover:text-white"
              aria-label="Close social drawer"
            >
              <X className="h-4 w-4" />
            </button>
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

                  {[
                    {label: 'Shirt / Jacket', key: 'avatarShirt' as const, list: SHIRT_SWATCHES},
                    {label: 'Pants', key: 'avatarPants' as const, list: PANTS_SWATCHES},
                    {label: 'Skin Tone', key: 'avatarSkin' as const, list: SKIN_SWATCHES},
                    {label: 'Hair Color', key: 'avatarHair' as const, list: HAIR_SWATCHES},
                  ].map((group) => (
                    <div key={group.key}>
                      <div className="text-[10px] font-bold uppercase text-slate-400">{group.label}</div>
                      <div className="mt-1.5 flex flex-wrap gap-2">
                        {group.list.map((hex) => (
                          <button
                            key={hex}
                            type="button"
                            onClick={() => setProfileForm((f) => ({...f, [group.key]: hex}))}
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
      )}
    </>
  );
}

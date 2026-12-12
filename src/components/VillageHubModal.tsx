import {useCallback, useEffect, useRef, useState} from 'react';
import type {FormEvent} from 'react';
import {
  Award,
  Briefcase,
  Camera,
  Check,
  Coins,
  Copy,
  Crown,
  Download,
  Gift,
  Home,
  Mail,
  Paintbrush,
  Plus,
  RefreshCw,
  RotateCw,
  Search,
  Share2,
  Sparkles,
  Star,
  ThumbsUp,
  Trash2,
  UserPlus,
  X,
} from 'lucide-react';

export type VillageTab = 'houses' | 'poster' | 'rewards' | 'jobs' | 'competition' | 'inbox';

export interface AdminHouseMsg {
  id: number;
  targetHandle: string;
  houseId: string;
  title: string;
  message: string;
  houseNote: string;
  badgeType: string;
  ctaLabel: string;
  isRead: boolean;
  createdBy: string;
  createdAt: string;
}

export interface FurnitureItem {
  id: string;
  type: string;
  x: number;
  z: number;
  rotY: number;
  scale: number;
}

interface HouseSummary {
  houseId: string;
  houseHandle: string;
  houseType: string;
  welcomeMessage: string;
  entryPolicy: string;
  wallColor: string;
  floorStyle: string;
  visitCount: number;
  ratingCount: number;
  avgRating: number;
  furnitureCount: number;
}

interface HouseFullResponse {
  config: {
    houseId: string;
    houseHandle: string;
    welcomeMessage: string;
    entryPolicy: string;
    wallColor: string;
    floorStyle: string;
    accentTheme: string;
    visitCount: number;
    ratingCount: number;
    avgRating: number;
    furniture: FurnitureItem[];
  };
  isOwner: boolean;
  existsInVillage: boolean;
  recentVisits: Array<{id: number; visitorName: string; visitedAt: string}>;
  guestbook: Array<{id: number; authorName: string; message: string; rating: number; createdAt: string}>;
  pendingKnocks: Array<{id: number; visitorName: string; note: string; createdAt: string}>;
  adminMessages: AdminHouseMsg[];
}

interface WalletState {
  coins: number;
  xp: number;
  todayKey: string;
  claimedToday: boolean;
  currentStreak: number;
  nextStreakDay: number;
  schedule: Array<{day: number; coins: number; label: string}>;
  transactions: Array<{
    id: number;
    amount: number;
    balanceAfter: number;
    txType: string;
    description: string;
    createdAt: string;
  }>;
}

interface VillageJobItem {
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
  completedCount: number;
  remainingCooldownSec: number;
}

interface CompetitionEntry {
  id: number;
  rank: number;
  houseId: string;
  houseHandle: string;
  ownerName: string;
  category: string;
  caption: string;
  screenshotUrl: string;
  votesCount: number;
  hasVoted: boolean;
}

interface ReferralState {
  referralCode: string;
  alreadyReferred: boolean;
  referredByCode: string;
  totalReferrals: number;
  totalEarned: number;
  history: Array<{id: number; referredHandle: string; rewardCoins: number; createdAt: string}>;
}

interface VillageHubModalProps {
  open: boolean;
  initialTab: VillageTab;
  signedInHandle: string;
  apiFetch: (url: string, init?: RequestInit) => Promise<Response>;
  postToWorld: (payload: Record<string, unknown>) => void;
  onClose: () => void;
  onRequireSignIn: () => void;
  onWalletUpdated: (coins?: number, xp?: number) => void;
  onUnreadInboxChange: (count: number) => void;
  latestScreenshot: {
    handle: string;
    purpose: string;
    dataUrl: string;
    villaNumber: number;
    x: number;
    z: number;
    ts: number;
  } | null;
}

const WALL_SWATCHES = ['#f5efe2', '#e2e8f0', '#fef3c7', '#dcfce7', '#dbeafe', '#fce7f3', '#334155', '#1e1b4b'];
const FLOOR_OPTIONS = [
  {id: 'warm_oak', label: 'Warm Teak Oak'},
  {id: 'marble_ivory', label: 'Ivory Marble'},
  {id: 'slate_modern', label: 'Slate Modern'},
  {id: 'royal_gold', label: 'Royal Aranmanai Gold'},
];
const FURNITURE_CATALOG = [
  {type: 'sofa', label: 'Luxury Sofa'},
  {type: 'king_bed', label: 'King Bed'},
  {type: 'smart_tv', label: 'Smart TV Unit'},
  {type: 'dining_table', label: 'Dining Table'},
  {type: 'floor_lamp', label: 'Gold Floor Lamp'},
  {type: 'indoor_plant', label: 'Indoor Palm'},
  {type: 'lion_statue', label: 'Golden Lion Statue'},
  {type: 'coffee_table', label: 'Glass Coffee Table'},
  {type: 'bookshelf', label: 'Bookshelf'},
  {type: 'gaming_desk', label: 'Gaming Desk'},
];
const COMP_CATEGORIES = [
  {id: 'best_design', label: 'Best Architecture'},
  {id: 'cozy_interior', label: 'Cozy Interior'},
  {id: 'royal_vibes', label: 'Royal Vibes'},
  {id: 'beach_luxury', label: 'Luxury Lifestyle'},
];

export default function VillageHubModal({
  open,
  initialTab,
  signedInHandle,
  apiFetch,
  postToWorld,
  onClose,
  onRequireSignIn,
  onWalletUpdated,
  onUnreadInboxChange,
  latestScreenshot,
}: VillageHubModalProps) {
  const [tab, setTab] = useState<VillageTab>(initialTab);
  const [banner, setBanner] = useState('');

  // Houses & Interior Editor state
  const [houseQuery, setHouseQuery] = useState('');
  const [trendingHouses, setTrendingHouses] = useState<HouseSummary[]>([]);
  const [searchMatches, setSearchMatches] = useState<Array<{handle: string; houseId: string; hasCustomized: boolean}>>([]);
  const [totalFollowersCount, setTotalFollowersCount] = useState(0);
  const [selectedHouse, setSelectedHouse] = useState<HouseFullResponse | null>(null);
  const [loadingHouse, setLoadingHouse] = useState(false);

  const [editWelcome, setEditWelcome] = useState('');
  const [editPolicy, setEditPolicy] = useState('public');
  const [editWall, setEditWall] = useState('#f5efe2');
  const [editFloor, setEditFloor] = useState('warm_oak');
  const [editFurniture, setEditFurniture] = useState<FurnitureItem[]>([]);
  const [newFurnType, setNewFurnType] = useState('sofa');
  const [savingHouse, setSavingHouse] = useState(false);

  const [gbMessage, setGbMessage] = useState('');
  const [gbRating, setGbRating] = useState(5);
  const [knockNote, setKnockNote] = useState('');

  // Poster Studio state
  const [posterBusy, setPosterBusy] = useState(false);
  const [posterUrl, setPosterUrl] = useState('');
  const [posterMeta, setPosterMeta] = useState<{handle: string; houseId: string; villaNumber: number; x: number; z: number} | null>(null);
  const [copiedLink, setCopiedLink] = useState(false);
  const posterCanvasRef = useRef<HTMLCanvasElement | null>(null);

  // Rewards & Wallet state
  const [wallet, setWallet] = useState<WalletState | null>(null);
  const [claimingDaily, setClaimingDaily] = useState(false);

  // Jobs state
  const [jobs, setJobs] = useState<VillageJobItem[]>([]);

  // House of the Week state
  const [compWeekKey, setCompWeekKey] = useState('');
  const [compEntries, setCompEntries] = useState<CompetitionEntry[]>([]);
  const [compCategory, setCompCategory] = useState('best_design');
  const [compCaption, setCompCaption] = useState('');
  const [compScreenshot, setCompScreenshot] = useState('');
  const [submittingComp, setSubmittingComp] = useState(false);

  // Referrals & House Inbox state
  const [referrals, setReferrals] = useState<ReferralState | null>(null);
  const [refCodeInput, setRefCodeInput] = useState('');
  const [inboxMessages, setInboxMessages] = useState<AdminHouseMsg[]>([]);

  useEffect(() => {
    if (open) {
      setTab(initialTab);
      setBanner('');
    }
  }, [open, initialTab]);

  const loadHouseDetails = useCallback(
    async (handle: string) => {
      if (!handle) return;
      setLoadingHouse(true);
      try {
        const res = await apiFetch(`/api/houses/${encodeURIComponent(handle)}`);
        if (res.ok) {
          const data = (await res.json()) as HouseFullResponse;
          setSelectedHouse(data);
          setEditWelcome(data.config.welcomeMessage);
          setEditPolicy(data.config.entryPolicy);
          setEditWall(data.config.wallColor);
          setEditFloor(data.config.floorStyle);
          setEditFurniture(data.config.furniture || []);
        }
      } finally {
        setLoadingHouse(false);
      }
    },
    [apiFetch],
  );

  const loadDiscover = useCallback(
    async (q = '') => {
      try {
        const res = await apiFetch(`/api/houses/discover?q=${encodeURIComponent(q)}`);
        if (res.ok) {
          const data = (await res.json()) as {
            trending?: HouseSummary[];
            searchMatches?: Array<{handle: string; houseId: string; hasCustomized: boolean}>;
            totalFollowersCount?: number;
          };
          setTrendingHouses(data.trending || []);
          setSearchMatches(data.searchMatches || []);
          if (typeof data.totalFollowersCount === 'number') {
            setTotalFollowersCount(data.totalFollowersCount);
          }
        }
      } catch {
        // Ignore transient failure
      }
    },
    [apiFetch],
  );

  const loadWallet = useCallback(async () => {
    if (!signedInHandle) return;
    const res = await apiFetch('/api/wallet');
    if (res.ok) {
      const data = (await res.json()) as WalletState;
      setWallet(data);
      onWalletUpdated(data.coins, data.xp);
    }
  }, [apiFetch, onWalletUpdated, signedInHandle]);

  const loadJobs = useCallback(async () => {
    if (!signedInHandle) return;
    const res = await apiFetch('/api/jobs');
    if (res.ok) {
      const data = (await res.json()) as {jobs?: VillageJobItem[]};
      setJobs(data.jobs || []);
    }
  }, [apiFetch, signedInHandle]);

  const loadCompetition = useCallback(async () => {
    const res = await apiFetch('/api/competition/weekly');
    if (res.ok) {
      const data = (await res.json()) as {weekKey?: string; entries?: CompetitionEntry[]};
      setCompWeekKey(data.weekKey || '');
      setCompEntries(data.entries || []);
    }
  }, [apiFetch]);

  const loadInboxAndReferrals = useCallback(async () => {
    const [inboxRes, refRes] = await Promise.all([
      apiFetch(`/api/messages/inbox?handle=${encodeURIComponent(signedInHandle)}`),
      signedInHandle ? apiFetch('/api/referrals') : Promise.resolve(null),
    ]);
    if (inboxRes.ok) {
      const d = (await inboxRes.json()) as {messages?: AdminHouseMsg[]; unreadCount?: number};
      setInboxMessages(d.messages || []);
      onUnreadInboxChange(d.unreadCount || 0);
    }
    if (refRes && refRes.ok) {
      const r = (await refRes.json()) as ReferralState;
      setReferrals(r);
    }
  }, [apiFetch, onUnreadInboxChange, signedInHandle]);

  useEffect(() => {
    if (!open) return;
    if (tab === 'houses') {
      void loadDiscover(houseQuery);
      if (!selectedHouse && signedInHandle) {
        void loadHouseDetails(signedInHandle);
      }
    } else if (tab === 'rewards') {
      void loadWallet();
    } else if (tab === 'jobs') {
      void loadJobs();
    } else if (tab === 'competition') {
      void loadCompetition();
    } else if (tab === 'inbox') {
      void loadInboxAndReferrals();
    } else if (tab === 'poster' && signedInHandle) {
      void loadInboxAndReferrals();
    }
  }, [
    open,
    tab,
    houseQuery,
    selectedHouse,
    signedInHandle,
    loadDiscover,
    loadHouseDetails,
    loadWallet,
    loadJobs,
    loadCompetition,
    loadInboxAndReferrals,
  ]);

  // Compose high-res 1080x1350 Instagram Poster whenever a real 3D house screenshot arrives!
  useEffect(() => {
    if (!latestScreenshot || !latestScreenshot.dataUrl) return;
    if (latestScreenshot.purpose === 'competition') {
      setCompScreenshot(latestScreenshot.dataUrl);
      setBanner('Captured live 3D screenshot of your house for House of the Week!');
      return;
    }
    if (latestScreenshot.purpose !== 'poster') return;

    const canvas = posterCanvasRef.current || document.createElement('canvas');
    posterCanvasRef.current = canvas;
    canvas.width = 1080;
    canvas.height = 1350;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const img = new Image();
    img.onload = () => {
      // Rich Sheru Village midnight-gold poster backdrop
      const grad = ctx.createLinearGradient(0, 0, 0, 1350);
      grad.addColorStop(0, '#091428');
      grad.addColorStop(0.55, '#0f1f3d');
      grad.addColorStop(1, '#1c1917');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, 1080, 1350);

      // Gold outer border frame
      ctx.strokeStyle = '#f59e0b';
      ctx.lineWidth = 8;
      ctx.strokeRect(28, 28, 1024, 1294);

      // Header branding
      ctx.textAlign = 'center';
      ctx.fillStyle = '#fbbf24';
      ctx.font = '900 42px system-ui, -apple-system, sans-serif';
      ctx.fillText('SHERU VILLAGE 3D', 540, 108);

      ctx.fillStyle = '#cbd5e1';
      ctx.font = '700 22px system-ui, -apple-system, sans-serif';
      ctx.fillText("NOT JUST A CITY. IT'S YOUR WORLD.", 540, 146);

      ctx.fillStyle = '#ffffff';
      ctx.font = '900 58px system-ui, -apple-system, sans-serif';
      ctx.fillText('MY HOUSE IN SHERU VILLAGE', 540, 224);

      // Actual 3D House Screenshot frame (center-cropped cleanly)
      const frameX = 64;
      const frameY = 264;
      const frameW = 952;
      const frameH = 620;
      ctx.save();
      ctx.beginPath();
      ctx.roundRect(frameX, frameY, frameW, frameH, 28);
      ctx.clip();

      const scale = Math.max(frameW / img.width, frameH / img.height);
      const dw = img.width * scale;
      const dh = img.height * scale;
      ctx.drawImage(img, frameX + (frameW - dw) / 2, frameY + (frameH - dh) / 2, dw, dh);
      ctx.restore();

      ctx.strokeStyle = 'rgba(251, 191, 36, 0.85)';
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.roundRect(frameX, frameY, frameW, frameH, 28);
      ctx.stroke();

      // House Owner Identity Card
      const handleLabel = `@${latestScreenshot.handle}`;
      const houseIdStr = selectedHouse?.config?.houseId || `SHV-${latestScreenshot.handle.slice(0, 6).toUpperCase()}`;
      ctx.fillStyle = 'rgba(15, 23, 42, 0.92)';
      ctx.beginPath();
      ctx.roundRect(64, 916, 952, 224, 24);
      ctx.fill();
      ctx.strokeStyle = 'rgba(251, 191, 36, 0.45)';
      ctx.lineWidth = 3;
      ctx.stroke();

      ctx.textAlign = 'left';
      ctx.fillStyle = '#fbbf24';
      ctx.font = '800 24px system-ui, -apple-system, sans-serif';
      ctx.fillText('PERMANENT HOMEOWNER', 102, 968);

      ctx.fillStyle = '#ffffff';
      ctx.font = '900 52px system-ui, -apple-system, sans-serif';
      ctx.fillText(handleLabel, 102, 1030);

      ctx.fillStyle = '#94a3b8';
      ctx.font = '700 26px system-ui, -apple-system, sans-serif';
      const villaMeta =
        latestScreenshot.villaNumber > 0
          ? `House ID: ${houseIdStr}  •  Villa #${latestScreenshot.villaNumber}`
          : `House ID: ${houseIdStr}  •  Verified Citizen`;
      ctx.fillText(villaMeta, 102, 1078);

      const inviteUrl = `${window.location.origin}/?house=${encodeURIComponent(latestScreenshot.handle)}${
        referrals?.referralCode ? `&ref=${encodeURIComponent(referrals.referralCode)}` : ''
      }`;
      ctx.fillStyle = '#38bdf8';
      ctx.font = '700 22px system-ui, -apple-system, sans-serif';
      ctx.fillText(inviteUrl.slice(0, 56), 102, 1118);

      // Deterministic geometric badge on right side of owner card
      const bx = 842;
      const by = 950;
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(bx, by, 140, 140);
      ctx.fillStyle = '#0f172a';
      let seed = 7;
      for (let i = 0; i < handleLabel.length; i++) seed = (seed * 31 + handleLabel.charCodeAt(i)) % 999983;
      for (let r = 0; r < 7; r++) {
        for (let c = 0; c < 7; c++) {
          const corner = (r < 2 && c < 2) || (r < 2 && c > 4) || (r > 4 && c < 2);
          seed = (seed * 1664525 + 1013904223) >>> 0;
          if (corner || (seed & 1) === 1) {
            ctx.fillRect(bx + 12 + c * 16.5, by + 12 + r * 16.5, 14, 14);
          }
        }
      }

      // Footer CTA
      ctx.textAlign = 'center';
      ctx.fillStyle = '#fef3c7';
      ctx.font = '800 32px system-ui, -apple-system, sans-serif';
      ctx.fillText('Visit my house & claim yours in Sheru Village!', 540, 1218);
      ctx.fillStyle = '#94a3b8';
      ctx.font = '600 24px system-ui, -apple-system, sans-serif';
      ctx.fillText('Walk • Drive Cars & Bikes • Customize Rooms • Meet Friends Live', 540, 1264);

      setPosterUrl(canvas.toDataURL('image/png'));
      setPosterMeta({
        handle: latestScreenshot.handle,
        houseId: houseIdStr,
        villaNumber: latestScreenshot.villaNumber,
        x: latestScreenshot.x,
        z: latestScreenshot.z,
      });
      setPosterBusy(false);
    };
    img.src = latestScreenshot.dataUrl;
  }, [latestScreenshot, referrals?.referralCode, selectedHouse?.config?.houseId]);

  if (!open) return null;

  const handleSaveHouseConfig = async (ev: FormEvent) => {
    ev.preventDefault();
    if (!selectedHouse) return;
    if (!signedInHandle) {
      onRequireSignIn();
      return;
    }
    setSavingHouse(true);
    setBanner('');
    try {
      const res = await apiFetch(`/api/houses/${encodeURIComponent(selectedHouse.config.houseHandle)}/config`, {
        method: 'PUT',
        headers: {'Content-Type': 'application/json'},
        body: JSON.stringify({
          welcomeMessage: editWelcome,
          entryPolicy: editPolicy,
          wallColor: editWall,
          floorStyle: editFloor,
          furniture: editFurniture,
        }),
      });
      const data = (await res.json().catch(() => ({}))) as {ok?: boolean; config?: HouseFullResponse['config']; error?: string};
      if (!res.ok || !data.ok) {
        setBanner(data.error || 'Unable to save house customization.');
        return;
      }
      if (data.config) {
        postToWorld({type: 'SHERU_APPLY_HOUSE_CONFIG', config: data.config});
        setSelectedHouse((prev) => (prev ? {...prev, config: data.config!} : prev));
      }
      setBanner('House interior & privacy settings saved permanently!');
    } finally {
      setSavingHouse(false);
    }
  };

  const addFurnitureItem = () => {
    if (editFurniture.length >= 24) {
      setBanner('Maximum 24 custom furniture pieces per house.');
      return;
    }
    const id = `${newFurnType}_${Date.now().toString(36)}`;
    const next: FurnitureItem = {
      id,
      type: newFurnType,
      x: Number(((Math.random() - 0.5) * 14).toFixed(1)),
      z: Number(((Math.random() - 0.5) * 8).toFixed(1)),
      rotY: 0,
      scale: 1,
    };
    const updated = [...editFurniture, next];
    setEditFurniture(updated);
    postToWorld({
      type: 'SHERU_APPLY_HOUSE_CONFIG',
      config: {wallColor: editWall, floorStyle: editFloor, furniture: updated},
    });
  };

  const updateFurnitureItem = (id: string, patch: Partial<FurnitureItem>) => {
    const updated = editFurniture.map((f) => (f.id === id ? {...f, ...patch} : f));
    setEditFurniture(updated);
    postToWorld({
      type: 'SHERU_APPLY_HOUSE_CONFIG',
      config: {wallColor: editWall, floorStyle: editFloor, furniture: updated},
    });
  };

  const removeFurnitureItem = (id: string) => {
    const updated = editFurniture.filter((f) => f.id !== id);
    setEditFurniture(updated);
    postToWorld({
      type: 'SHERU_APPLY_HOUSE_CONFIG',
      config: {wallColor: editWall, floorStyle: editFloor, furniture: updated},
    });
  };

  const handleSignGuestbook = async (ev: FormEvent) => {
    ev.preventDefault();
    if (!selectedHouse) return;
    if (!signedInHandle) {
      onRequireSignIn();
      return;
    }
    const res = await apiFetch(`/api/houses/${encodeURIComponent(selectedHouse.config.houseHandle)}/guestbook`, {
      method: 'POST',
      headers: {'Content-Type': 'application/json'},
      body: JSON.stringify({message: gbMessage, rating: gbRating}),
    });
    if (res.ok) {
      setGbMessage('');
      setBanner('Signed house guestbook!');
      await loadHouseDetails(selectedHouse.config.houseHandle);
    } else {
      const d = (await res.json().catch(() => ({}))) as {error?: string};
      setBanner(d.error || 'Unable to sign guestbook.');
    }
  };

  const handleKnockHouse = async () => {
    if (!selectedHouse) return;
    if (!signedInHandle) {
      onRequireSignIn();
      return;
    }
    const res = await apiFetch(`/api/houses/${encodeURIComponent(selectedHouse.config.houseHandle)}/knock`, {
      method: 'POST',
      headers: {'Content-Type': 'application/json'},
      body: JSON.stringify({note: knockNote || 'Knock knock! Can I check out your house?'}),
    });
    if (res.ok) {
      setKnockNote('');
      setBanner(`Knocked on @${selectedHouse.config.houseHandle}'s door! Owner notified.`);
    }
  };

  const handleRespondKnock = async (knockId: number, accept: boolean) => {
    if (!selectedHouse) return;
    const res = await apiFetch(
      `/api/houses/${encodeURIComponent(selectedHouse.config.houseHandle)}/knock/${knockId}/respond`,
      {
        method: 'POST',
        headers: {'Content-Type': 'application/json'},
        body: JSON.stringify({accept}),
      },
    );
    if (res.ok) {
      setBanner(accept ? 'Visitor invited inside!' : 'Knock request declined.');
      await loadHouseDetails(selectedHouse.config.houseHandle);
    }
  };

  const handleCapturePoster = () => {
    const target = signedInHandle || selectedHouse?.config.houseHandle || 'sheru_team__';
    setPosterBusy(true);
    setBanner('');
    postToWorld({type: 'SHERU_CAPTURE_HOUSE_SCREENSHOT', handle: target, purpose: 'poster'});
  };

  const handleDownloadPoster = () => {
    if (!posterUrl) return;
    const a = document.createElement('a');
    a.href = posterUrl;
    a.download = `sheru-village-house-${posterMeta?.handle || signedInHandle || 'my-house'}.png`;
    a.click();
  };

  const uniqueHouseLink = `${window.location.origin}/?house=${encodeURIComponent(
    posterMeta?.handle || signedInHandle || 'sheru_team__',
  )}${referrals?.referralCode ? `&ref=${encodeURIComponent(referrals.referralCode)}` : ''}`;

  const handleNativeSharePoster = async () => {
    if (!posterUrl) return;
    try {
      const res = await fetch(posterUrl);
      const blob = await res.blob();
      const file = new File([blob], `sheru-village-${signedInHandle || 'house'}.png`, {type: 'image/png'});
      if (navigator.canShare && navigator.canShare({files: [file]})) {
        await navigator.share({
          title: 'My House in Sheru Village 3D',
          text: `Come visit my house in Sheru Village! ${uniqueHouseLink}`,
          files: [file],
        });
        return;
      }
      if (navigator.share) {
        await navigator.share({
          title: 'My House in Sheru Village 3D',
          text: `Come visit my house in Sheru Village!`,
          url: uniqueHouseLink,
        });
        return;
      }
      handleDownloadPoster();
      setBanner('Poster downloaded! Upload it directly to your Instagram Story & paste your house link.');
    } catch {
      // User dismissed share sheet
    }
  };

  const handleCopyLink = async (text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedLink(true);
      window.setTimeout(() => setCopiedLink(false), 2000);
    } catch {
      setBanner('Copy failed — select and copy the link manually.');
    }
  };

  const handleClaimDaily = async () => {
    if (!signedInHandle) {
      onRequireSignIn();
      return;
    }
    setClaimingDaily(true);
    try {
      const res = await apiFetch('/api/rewards/daily/claim', {method: 'POST'});
      const data = (await res.json()) as WalletState & {claimedCoins?: number; alreadyClaimed?: boolean};
      if (res.ok) {
        setWallet(data);
        onWalletUpdated(data.coins, data.xp);
        setBanner(
          data.alreadyClaimed
            ? "You've already claimed today's daily reward!"
            : `Claimed +${data.claimedCoins} Sheru Coins! Day ${data.currentStreak} streak active!`,
        );
      }
    } finally {
      setClaimingDaily(false);
    }
  };

  const handleStartJob = (job: VillageJobItem) => {
    if (!signedInHandle) {
      onRequireSignIn();
      return;
    }
    postToWorld({type: 'SHERU_START_JOB', job});
    onClose();
  };

  const handleSubmitCompetition = async (ev: FormEvent) => {
    ev.preventDefault();
    if (!signedInHandle) {
      onRequireSignIn();
      return;
    }
    setSubmittingComp(true);
    try {
      const res = await apiFetch('/api/competition/enter', {
        method: 'POST',
        headers: {'Content-Type': 'application/json'},
        body: JSON.stringify({
          category: compCategory,
          caption: compCaption,
          screenshotUrl: compScreenshot,
        }),
      });
      const data = (await res.json().catch(() => ({}))) as {ok?: boolean; isUpdate?: boolean; error?: string};
      if (!res.ok || !data.ok) {
        setBanner(data.error || 'Could not submit house entry.');
        return;
      }
      setBanner(
        data.isUpdate
          ? 'Updated your House of the Week submission!'
          : 'Submitted your house to House of the Week (+100 Sheru Coins)!',
      );
      await loadCompetition();
      await loadWallet();
    } finally {
      setSubmittingComp(false);
    }
  };

  const handleVoteHouse = async (entryId: number) => {
    if (!signedInHandle) {
      onRequireSignIn();
      return;
    }
    const res = await apiFetch('/api/competition/vote', {
      method: 'POST',
      headers: {'Content-Type': 'application/json'},
      body: JSON.stringify({entryId}),
    });
    const data = (await res.json().catch(() => ({}))) as {ok?: boolean; error?: string};
    if (!res.ok || !data.ok) {
      setBanner(data.error || 'Vote could not be counted.');
      return;
    }
    setBanner('Vote counted! +25 Sheru Coins voter bonus added.');
    await loadCompetition();
  };

  const handleRedeemReferral = async (ev: FormEvent) => {
    ev.preventDefault();
    if (!signedInHandle) {
      onRequireSignIn();
      return;
    }
    const res = await apiFetch('/api/referrals/claim', {
      method: 'POST',
      headers: {'Content-Type': 'application/json'},
      body: JSON.stringify({code: refCodeInput}),
    });
    const data = (await res.json().catch(() => ({}))) as {ok?: boolean; bonusCoins?: number; referrerName?: string; error?: string};
    if (!res.ok || !data.ok) {
      setBanner(data.error || 'Unable to redeem referral code.');
      return;
    }
    setRefCodeInput('');
    setBanner(`Redeemed! +${data.bonusCoins} Sheru Coins credited from ${data.referrerName}'s invite!`);
    await loadInboxAndReferrals();
    await loadWallet();
  };

  const handleMarkMessageRead = async (id: number) => {
    if (!signedInHandle) return;
    await apiFetch(`/api/messages/${id}/read`, {method: 'POST'});
    await loadInboxAndReferrals();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/90 p-2 sm:p-4"
      onClick={(ev) => {
        if (ev.target === ev.currentTarget) onClose();
      }}
    >
      <div className="flex h-[90dvh] max-h-[760px] w-full max-w-4xl flex-col overflow-hidden rounded-2xl border border-amber-400/35 bg-slate-950/95 text-slate-100 shadow-2xl">
        {/* Top Bar */}
        <div className="flex items-center justify-between border-b border-white/10 px-4 py-3">
          <div>
            <div className="flex items-center gap-2 text-sm font-black tracking-wide text-amber-300">
              <Crown className="h-4 w-4 text-amber-400" />
              <span>SHERU VILLAGE HUB</span>
              <span className="hidden sm:inline text-[10px] font-bold text-slate-400">
                · NOT JUST A CITY. IT&apos;S YOUR WORLD.
              </span>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg bg-slate-800 p-1.5 text-slate-300 hover:bg-slate-700 hover:text-white"
            aria-label="Close Village Hub"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Navigation Tabs */}
        <div className="flex overflow-x-auto border-b border-white/10 bg-slate-900/90 text-xs font-bold">
          {(
            [
              {id: 'houses', label: 'Houses & Editor', icon: Home},
              {id: 'poster', label: 'Share Poster', icon: Share2},
              {id: 'rewards', label: 'Daily & Wallet', icon: Gift},
              {id: 'jobs', label: 'Village Jobs', icon: Briefcase},
              {id: 'competition', label: 'House of Week', icon: Award},
              {id: 'inbox', label: 'Inbox & Invites', icon: Mail},
            ] as const
          ).map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setTab(item.id)}
                className={`flex shrink-0 items-center gap-1.5 px-3.5 py-2.5 transition ${
                  tab === item.id
                    ? 'border-b-2 border-amber-400 bg-amber-400/10 text-amber-300'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                <Icon className="h-3.5 w-3.5" />
                <span>{item.label}</span>
              </button>
            );
          })}
        </div>

        {banner && (
          <div className="flex items-center justify-between gap-2 border-b border-amber-400/25 bg-amber-500/15 px-4 py-2 text-xs text-amber-200">
            <span>{banner}</span>
            <button type="button" onClick={() => setBanner('')} className="text-amber-300 hover:text-white">
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        )}

        {/* TAB CONTENT */}
        <div className="flex-1 overflow-y-auto p-4">
          {/* 1. HOUSES DISCOVERY & INTERIOR EDITOR */}
          {tab === 'houses' && (
            <div className="grid gap-4 lg:grid-cols-12">
              <div className="space-y-3 lg:col-span-5">
                <div className="rounded-xl border border-white/10 bg-slate-900/80 p-3">
                  <div className="flex items-center justify-between text-[11px] font-extrabold uppercase tracking-wider text-amber-300">
                    <span>Find Any House</span>
                    <span className="text-slate-400">{totalFollowersCount.toLocaleString()} Homes</span>
                  </div>
                  <div className="mt-2 flex items-center gap-1.5">
                    <div className="flex flex-1 items-center rounded-lg border border-white/15 bg-slate-950 px-2.5">
                      <Search className="h-3.5 w-3.5 text-slate-400" />
                      <input
                        type="text"
                        value={houseQuery}
                        onChange={(ev) => {
                          setHouseQuery(ev.target.value);
                          void loadDiscover(ev.target.value);
                        }}
                        placeholder="Search Instagram username..."
                        className="w-full bg-transparent px-2 py-2 text-xs text-white placeholder-slate-500 focus:outline-none"
                      />
                    </div>
                    {signedInHandle && (
                      <button
                        type="button"
                        onClick={() => void loadHouseDetails(signedInHandle)}
                        className="rounded-lg bg-amber-400 px-2.5 py-2 text-xs font-extrabold text-slate-950 hover:bg-amber-300"
                      >
                        My House
                      </button>
                    )}
                  </div>

                  {searchMatches.length > 0 && (
                    <div className="mt-2 max-h-44 space-y-1 overflow-y-auto">
                      {searchMatches.map((m) => (
                        <button
                          key={m.handle}
                          type="button"
                          onClick={() => void loadHouseDetails(m.handle)}
                          className="flex w-full items-center justify-between rounded-lg border border-white/10 bg-slate-950/70 px-2.5 py-1.5 text-left text-xs hover:border-amber-400/50"
                        >
                          <span className="font-bold text-white">@{m.handle}</span>
                          <span className="text-[10px] font-mono text-amber-300">{m.houseId}</span>
                        </button>
                      ))}
                    </div>
                  )}
                </div>

                <div className="rounded-xl border border-white/10 bg-slate-900/80 p-3">
                  <div className="mb-2 text-[11px] font-extrabold uppercase tracking-wider text-emerald-300">
                    Trending & Customized Houses
                  </div>
                  {trendingHouses.length === 0 ? (
                    <p className="text-xs text-slate-400">
                      Visit or customize your house to appear on the Trending Houses board!
                    </p>
                  ) : (
                    <div className="space-y-1.5">
                      {trendingHouses.map((h) => (
                        <button
                          key={h.houseHandle}
                          type="button"
                          onClick={() => void loadHouseDetails(h.houseHandle)}
                          className="flex w-full items-center justify-between rounded-lg border border-white/10 bg-slate-950/75 px-3 py-2 text-left hover:border-amber-400/50"
                        >
                          <div className="min-w-0">
                            <div className="truncate text-xs font-extrabold text-white">@{h.houseHandle}</div>
                            <div className="text-[10px] text-slate-400">
                              {h.houseId} · {h.visitCount} visits · ★ {h.avgRating}
                            </div>
                          </div>
                          <span className="rounded bg-slate-800 px-2 py-0.5 text-[10px] font-bold text-amber-300">
                            Open
                          </span>
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              </div>

              <div className="space-y-3 lg:col-span-7">
                {loadingHouse ? (
                  <div className="flex items-center justify-center gap-2 rounded-xl border border-white/10 bg-slate-900/60 py-16 text-xs text-slate-300">
                    <RefreshCw className="h-4 w-4 animate-spin text-amber-300" />
                    Loading house record...
                  </div>
                ) : !selectedHouse ? (
                  <div className="rounded-xl border border-white/10 bg-slate-900/60 p-6 text-center text-xs text-slate-300">
                    Select any house on the left or click <strong className="text-amber-300">My House</strong> to
                    view its permanent ID, customize rooms &amp; 3D furniture, sign the guestbook, or visit in 3D!
                  </div>
                ) : (
                  <>
                    {/* House Header Card */}
                    <div className="rounded-xl border border-amber-400/30 bg-slate-900/90 p-4">
                      <div className="flex flex-wrap items-start justify-between gap-2">
                        <div>
                          <div className="flex items-center gap-2">
                            <h3 className="text-base font-black text-white">@{selectedHouse.config.houseHandle}</h3>
                            <span className="rounded bg-amber-400/20 px-2 py-0.5 font-mono text-[10px] font-bold text-amber-300">
                              {selectedHouse.config.houseId}
                            </span>
                          </div>
                          <p className="mt-1 text-xs text-slate-300">{selectedHouse.config.welcomeMessage}</p>
                          <div className="mt-1.5 flex flex-wrap gap-3 text-[11px] text-slate-400">
                            <span>👀 {selectedHouse.config.visitCount} visits</span>
                            <span>★ {selectedHouse.config.avgRating} ({selectedHouse.config.ratingCount})</span>
                            <span>🔒 {selectedHouse.config.entryPolicy}</span>
                          </div>
                        </div>
                        <div className="flex flex-wrap gap-1.5">
                          <button
                            type="button"
                            onClick={() => {
                              postToWorld({type: 'SHERU_APPLY_HOUSE_CONFIG', config: selectedHouse.config});
                              postToWorld({
                                type: 'SHERU_SPAWN_AT_HOUSE',
                                handle: selectedHouse.config.houseHandle,
                                hasHouse: selectedHouse.existsInVillage,
                              });
                              onClose();
                            }}
                            className="rounded-lg bg-amber-400 px-3 py-1.5 text-xs font-extrabold text-slate-950 hover:bg-amber-300"
                          >
                            Visit in 3D
                          </button>
                          {!selectedHouse.isOwner && (
                            <button
                              type="button"
                              onClick={handleKnockHouse}
                              className="rounded-lg border border-sky-400/40 bg-sky-500/20 px-3 py-1.5 text-xs font-bold text-sky-200 hover:bg-sky-500/30"
                            >
                              Knock Knock
                            </button>
                          )}
                        </div>
                      </div>

                      {selectedHouse.adminMessages.length > 0 && (
                        <div className="mt-3 rounded-lg border border-amber-400/35 bg-amber-500/10 p-2.5 text-xs">
                          <div className="font-extrabold text-amber-300">
                            👑 Sheru Admin Note: {selectedHouse.adminMessages[0].title}
                          </div>
                          <p className="mt-0.5 text-amber-100/90">{selectedHouse.adminMessages[0].message}</p>
                        </div>
                      )}
                    </div>

                    {/* Owner-Only Interior & Furniture Editor */}
                    {selectedHouse.isOwner && (
                      <form onSubmit={handleSaveHouseConfig} className="space-y-3 rounded-xl border border-emerald-400/30 bg-slate-900/90 p-4">
                        <div className="flex items-center gap-1.5 text-xs font-extrabold text-emerald-300">
                          <Paintbrush className="h-4 w-4" />
                          <span>House Interior Editor (Saved Permanently)</span>
                        </div>

                        <div className="grid gap-2.5 sm:grid-cols-2">
                          <div>
                            <label className="text-[10px] font-bold uppercase text-slate-400">Welcome Message</label>
                            <input
                              type="text"
                              maxLength={140}
                              value={editWelcome}
                              onChange={(ev) => setEditWelcome(ev.target.value)}
                              className="mt-1 w-full rounded-lg border border-white/15 bg-slate-950 px-2.5 py-1.5 text-xs text-white focus:border-amber-400 focus:outline-none"
                            />
                          </div>
                          <div>
                            <label className="text-[10px] font-bold uppercase text-slate-400">Visitor Privacy</label>
                            <select
                              value={editPolicy}
                              onChange={(ev) => setEditPolicy(ev.target.value)}
                              className="mt-1 w-full rounded-lg border border-white/15 bg-slate-950 px-2.5 py-1.5 text-xs text-white focus:border-amber-400 focus:outline-none"
                            >
                              <option value="public">Public Open House</option>
                              <option value="friends">Friends Only</option>
                              <option value="knock">Knock-Knock Approval</option>
                            </select>
                          </div>
                        </div>

                        <div className="grid gap-2.5 sm:grid-cols-2">
                          <div>
                            <label className="text-[10px] font-bold uppercase text-slate-400">Wall Paint Color</label>
                            <div className="mt-1 flex flex-wrap gap-1.5">
                              {WALL_SWATCHES.map((hex) => (
                                <button
                                  key={hex}
                                  type="button"
                                  onClick={() => setEditWall(hex)}
                                  style={{backgroundColor: hex}}
                                  className={`h-6 w-6 rounded-md border-2 ${
                                    editWall === hex ? 'border-amber-400 scale-110' : 'border-white/25'
                                  }`}
                                  aria-label={`Wall color ${hex}`}
                                />
                              ))}
                            </div>
                          </div>
                          <div>
                            <label className="text-[10px] font-bold uppercase text-slate-400">Floor Style</label>
                            <select
                              value={editFloor}
                              onChange={(ev) => setEditFloor(ev.target.value)}
                              className="mt-1 w-full rounded-lg border border-white/15 bg-slate-950 px-2.5 py-1.5 text-xs text-white focus:border-amber-400 focus:outline-none"
                            >
                              {FLOOR_OPTIONS.map((fl) => (
                                <option key={fl.id} value={fl.id}>
                                  {fl.label}
                                </option>
                              ))}
                            </select>
                          </div>
                        </div>

                        {/* 3D Furniture Placement Controls */}
                        <div className="rounded-lg border border-white/10 bg-slate-950/70 p-2.5">
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <span className="text-[11px] font-bold text-amber-200">
                              3D Room Furniture ({editFurniture.length}/24)
                            </span>
                            <div className="flex items-center gap-1.5">
                              <select
                                value={newFurnType}
                                onChange={(ev) => setNewFurnType(ev.target.value)}
                                className="rounded-lg border border-white/15 bg-slate-900 px-2 py-1 text-[11px] text-white"
                              >
                                {FURNITURE_CATALOG.map((c) => (
                                  <option key={c.type} value={c.type}>
                                    {c.label}
                                  </option>
                                ))}
                              </select>
                              <button
                                type="button"
                                onClick={addFurnitureItem}
                                className="flex items-center gap-1 rounded-lg bg-emerald-400 px-2.5 py-1 text-[11px] font-extrabold text-slate-950 hover:bg-emerald-300"
                              >
                                <Plus className="h-3 w-3" /> Place
                              </button>
                            </div>
                          </div>

                          {editFurniture.length > 0 && (
                            <div className="mt-2 max-h-36 space-y-1.5 overflow-y-auto">
                              {editFurniture.map((item) => (
                                <div
                                  key={item.id}
                                  className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-white/10 bg-slate-900 px-2.5 py-1.5 text-[11px]"
                                >
                                  <span className="font-bold text-white capitalize">
                                    {item.type.replace('_', ' ')}
                                  </span>
                                  <div className="flex items-center gap-1.5">
                                    <label className="text-[10px] text-slate-400">
                                      X
                                      <input
                                        type="number"
                                        step={1}
                                        min={-15}
                                        max={15}
                                        value={item.x}
                                        onChange={(ev) => updateFurnitureItem(item.id, {x: Number(ev.target.value)})}
                                        className="ml-1 w-12 rounded bg-slate-950 px-1 py-0.5 text-center text-white"
                                      />
                                    </label>
                                    <label className="text-[10px] text-slate-400">
                                      Z
                                      <input
                                        type="number"
                                        step={1}
                                        min={-10}
                                        max={10}
                                        value={item.z}
                                        onChange={(ev) => updateFurnitureItem(item.id, {z: Number(ev.target.value)})}
                                        className="ml-1 w-12 rounded bg-slate-950 px-1 py-0.5 text-center text-white"
                                      />
                                    </label>
                                    <button
                                      type="button"
                                      title="Rotate 45 deg"
                                      onClick={() =>
                                        updateFurnitureItem(item.id, {
                                          rotY: Number(((item.rotY + Math.PI / 4) % (Math.PI * 2)).toFixed(2)),
                                        })
                                      }
                                      className="rounded bg-slate-800 p-1 text-slate-200 hover:bg-slate-700"
                                    >
                                      <RotateCw className="h-3 w-3" />
                                    </button>
                                    <button
                                      type="button"
                                      title="Remove"
                                      onClick={() => removeFurnitureItem(item.id)}
                                      className="rounded bg-rose-500/20 p-1 text-rose-300 hover:bg-rose-500/35"
                                    >
                                      <Trash2 className="h-3 w-3" />
                                    </button>
                                  </div>
                                </div>
                              ))}
                            </div>
                          )}
                        </div>

                        <button
                          type="submit"
                          disabled={savingHouse}
                          className="w-full rounded-xl bg-emerald-400 px-4 py-2 text-xs font-extrabold text-slate-950 hover:bg-emerald-300 disabled:opacity-60"
                        >
                          {savingHouse ? 'Saving House...' : 'Save Interior & Apply to 3D House'}
                        </button>
                      </form>
                    )}

                    {/* Pending Knock Requests (Owner View) */}
                    {selectedHouse.isOwner && selectedHouse.pendingKnocks.length > 0 && (
                      <div className="rounded-xl border border-sky-400/35 bg-sky-500/10 p-3">
                        <div className="mb-2 text-xs font-extrabold text-sky-300">
                          Knock-Knock Visitors ({selectedHouse.pendingKnocks.length})
                        </div>
                        <div className="space-y-1.5">
                          {selectedHouse.pendingKnocks.map((k) => (
                            <div
                              key={k.id}
                              className="flex items-center justify-between gap-2 rounded-lg bg-slate-950/80 px-3 py-2 text-xs"
                            >
                              <div>
                                <div className="font-bold text-white">{k.visitorName}</div>
                                <div className="text-[11px] text-slate-400">{k.note}</div>
                              </div>
                              <div className="flex gap-1">
                                <button
                                  type="button"
                                  onClick={() => void handleRespondKnock(k.id, true)}
                                  className="rounded-lg bg-emerald-400 px-2.5 py-1 text-[11px] font-extrabold text-slate-950"
                                >
                                  Accept
                                </button>
                                <button
                                  type="button"
                                  onClick={() => void handleRespondKnock(k.id, false)}
                                  className="rounded-lg bg-slate-800 px-2.5 py-1 text-[11px] font-bold text-slate-300"
                                >
                                  Decline
                                </button>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* House Guestbook & Rating */}
                    <div className="rounded-xl border border-white/10 bg-slate-900/80 p-3">
                      <div className="mb-2 text-xs font-extrabold text-amber-300">House Guestbook &amp; Ratings</div>
                      <form onSubmit={handleSignGuestbook} className="mb-3 flex flex-wrap gap-2">
                        <input
                          type="text"
                          maxLength={180}
                          value={gbMessage}
                          onChange={(ev) => setGbMessage(ev.target.value)}
                          placeholder="Leave a friendly message for the homeowner..."
                          className="flex-1 rounded-lg border border-white/15 bg-slate-950 px-3 py-1.5 text-xs text-white focus:border-amber-400 focus:outline-none"
                        />
                        <select
                          value={gbRating}
                          onChange={(ev) => setGbRating(Number(ev.target.value))}
                          className="rounded-lg border border-white/15 bg-slate-950 px-2 py-1.5 text-xs text-amber-300"
                        >
                          {[5, 4, 3, 2, 1].map((s) => (
                            <option key={s} value={s}>
                              {s} ★
                            </option>
                          ))}
                        </select>
                        <button
                          type="submit"
                          className="rounded-lg bg-amber-400 px-3 py-1.5 text-xs font-extrabold text-slate-950 hover:bg-amber-300"
                        >
                          Sign
                        </button>
                      </form>
                      <div className="max-h-40 space-y-1.5 overflow-y-auto">
                        {selectedHouse.guestbook.length === 0 ? (
                          <p className="text-xs text-slate-400">No guestbook notes yet — be the first visitor!</p>
                        ) : (
                          selectedHouse.guestbook.map((g) => (
                            <div key={g.id} className="rounded-lg border border-white/10 bg-slate-950/70 px-3 py-2 text-xs">
                              <div className="flex items-center justify-between text-[10px]">
                                <span className="font-bold text-amber-300">{g.authorName}</span>
                                <span className="text-amber-400">{'★'.repeat(g.rating)}</span>
                              </div>
                              <p className="mt-0.5 text-slate-200">{g.message}</p>
                            </div>
                          ))
                        )}
                      </div>
                    </div>
                  </>
                )}
              </div>
            </div>
          )}

          {/* 2. INSTAGRAM HOUSE POSTER STUDIO (REAL 3D HOUSE SCREENSHOT) */}
          {tab === 'poster' && (
            <div className="grid gap-4 md:grid-cols-12">
              <div className="space-y-3 md:col-span-5">
                <div className="rounded-xl border border-amber-400/35 bg-slate-900/90 p-4 space-y-3">
                  <div className="flex items-center gap-2 text-sm font-black text-amber-300">
                    <Camera className="h-4 w-4" />
                    <span>Instagram House Poster</span>
                  </div>
                  <p className="text-xs leading-relaxed text-slate-300">
                    Generates a high-resolution poster using an <strong>actual live 3D screenshot</strong> of your
                    real house in Sheru Village — complete with your username, permanent House ID, and unique visit
                    link.
                  </p>

                  <button
                    type="button"
                    onClick={handleCapturePoster}
                    disabled={posterBusy}
                    className="flex w-full items-center justify-center gap-2 rounded-xl bg-amber-400 px-4 py-2.5 text-xs font-extrabold text-slate-950 hover:bg-amber-300 disabled:opacity-60"
                  >
                    {posterBusy ? <RefreshCw className="h-4 w-4 animate-spin" /> : <Camera className="h-4 w-4" />}
                    {posterBusy ? 'Capturing Live 3D House...' : 'Capture Real 3D House Poster'}
                  </button>

                  {posterUrl && (
                    <div className="grid grid-cols-2 gap-2">
                      <button
                        type="button"
                        onClick={handleDownloadPoster}
                        className="flex items-center justify-center gap-1.5 rounded-xl border border-white/15 bg-slate-800 px-3 py-2 text-xs font-bold text-white hover:bg-slate-700"
                      >
                        <Download className="h-3.5 w-3.5" /> Download PNG
                      </button>
                      <button
                        type="button"
                        onClick={() => void handleNativeSharePoster()}
                        className="flex items-center justify-center gap-1.5 rounded-xl bg-gradient-to-r from-pink-500 to-amber-500 px-3 py-2 text-xs font-extrabold text-white hover:opacity-95"
                      >
                        <Share2 className="h-3.5 w-3.5" /> Share Story
                      </button>
                    </div>
                  )}

                  <div className="rounded-lg border border-white/10 bg-slate-950 p-2.5">
                    <div className="text-[10px] font-bold uppercase text-slate-400">Your Unique House Link</div>
                    <div className="mt-1 flex items-center gap-1.5">
                      <input
                        type="text"
                        readOnly
                        value={uniqueHouseLink}
                        className="flex-1 truncate bg-transparent text-[11px] text-sky-300 focus:outline-none"
                      />
                      <button
                        type="button"
                        onClick={() => void handleCopyLink(uniqueHouseLink)}
                        className="flex items-center gap-1 rounded bg-slate-800 px-2 py-1 text-[10px] font-bold text-white hover:bg-slate-700"
                      >
                        {copiedLink ? <Check className="h-3 w-3 text-emerald-400" /> : <Copy className="h-3 w-3" />}
                        {copiedLink ? 'Copied' : 'Copy'}
                      </button>
                    </div>
                  </div>
                </div>
              </div>

              <div className="flex items-center justify-center rounded-xl border border-white/10 bg-slate-900/60 p-4 md:col-span-7">
                {posterUrl ? (
                  <img
                    src={posterUrl}
                    alt="My House in Sheru Village Poster"
                    className="max-h-[520px] w-auto rounded-xl border border-amber-400/40 shadow-2xl"
                  />
                ) : (
                  <div className="py-16 text-center text-xs text-slate-400">
                    Tap <strong className="text-amber-300">Capture Real 3D House Poster</strong> to snap a crisp
                    photo of your actual house directly from the 3D world!
                  </div>
                )}
              </div>
            </div>
          )}

          {/* 3. DAILY REWARDS & SERVER-VALIDATED WALLET */}
          {tab === 'rewards' && (
            <div className="space-y-4">
              {!signedInHandle ? (
                <div className="rounded-xl border border-amber-400/30 bg-slate-900/80 p-6 text-center">
                  <p className="text-xs text-slate-300">
                    Enter your Instagram username to unlock Daily Login Streaks and your Sheru Coin Wallet!
                  </p>
                  <button
                    type="button"
                    onClick={onRequireSignIn}
                    className="mt-3 rounded-xl bg-amber-400 px-4 py-2 text-xs font-extrabold text-slate-950"
                  >
                    Enter Instagram Name
                  </button>
                </div>
              ) : (
                <>
                  <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-amber-400/35 bg-gradient-to-r from-amber-500/15 to-slate-900 p-4">
                    <div>
                      <div className="text-[11px] font-bold uppercase text-amber-300">Virtual Coin Wallet</div>
                      <div className="mt-1 flex items-baseline gap-3">
                        <span className="text-2xl font-black text-white tabular-nums">
                          🪙 {(wallet?.coins ?? 0).toLocaleString()}
                        </span>
                        <span className="text-xs font-bold text-sky-300 tabular-nums">
                          ⭐ {(wallet?.xp ?? 0).toLocaleString()} XP
                        </span>
                      </div>
                      <div className="mt-0.5 text-[11px] text-slate-400">
                        Login Streak: Day {wallet?.currentStreak ?? 0} · Server-verified ledger
                      </div>
                    </div>
                    <button
                      type="button"
                      disabled={claimingDaily || wallet?.claimedToday}
                      onClick={() => void handleClaimDaily()}
                      className="rounded-xl bg-amber-400 px-4 py-2.5 text-xs font-extrabold text-slate-950 hover:bg-amber-300 disabled:bg-slate-800 disabled:text-slate-400"
                    >
                      {wallet?.claimedToday
                        ? 'Claimed Today ✓'
                        : claimingDaily
                          ? 'Claiming...'
                          : `Claim Day ${wallet?.nextStreakDay ?? 1} Reward`}
                    </button>
                  </div>

                  {/* 7-Day Calendar */}
                  <div className="grid grid-cols-2 gap-2 sm:grid-cols-7">
                    {(wallet?.schedule || []).map((day) => {
                      const active = day.day === wallet?.nextStreakDay && !wallet?.claimedToday;
                      const done = (wallet?.currentStreak ?? 0) >= day.day && wallet?.claimedToday;
                      return (
                        <div
                          key={day.day}
                          className={`rounded-xl border p-2.5 text-center ${
                            active
                              ? 'border-amber-400 bg-amber-400/15'
                              : done
                                ? 'border-emerald-400/40 bg-emerald-500/10'
                                : 'border-white/10 bg-slate-900/70'
                          }`}
                        >
                          <div className="text-[10px] font-bold text-slate-400">Day {day.day}</div>
                          <div className="mt-1 text-sm font-black text-amber-300">+{day.coins}</div>
                          <div className="mt-0.5 text-[9px] text-slate-300">{done ? 'Claimed' : active ? 'Today' : 'Coins'}</div>
                        </div>
                      );
                    })}
                  </div>

                  {/* Transaction History */}
                  <div className="rounded-xl border border-white/10 bg-slate-900/80 p-3">
                    <div className="mb-2 flex items-center gap-1.5 text-xs font-extrabold text-slate-200">
                      <Coins className="h-3.5 w-3.5 text-amber-400" />
                      Recent Wallet Transactions
                    </div>
                    <div className="max-h-52 space-y-1.5 overflow-y-auto">
                      {!wallet || wallet.transactions.length === 0 ? (
                        <p className="text-xs text-slate-400">
                          Claim your Daily Reward, complete Village Jobs, or invite friends to see transactions here.
                        </p>
                      ) : (
                        wallet.transactions.map((tx) => (
                          <div
                            key={tx.id}
                            className="flex items-center justify-between rounded-lg border border-white/5 bg-slate-950/70 px-3 py-2 text-xs"
                          >
                            <div className="min-w-0">
                              <div className="truncate font-semibold text-white">{tx.description}</div>
                              <div className="text-[10px] text-slate-500">
                                {new Date(tx.createdAt).toLocaleString()} · Balance: {tx.balanceAfter}
                              </div>
                            </div>
                            <span className={`font-black tabular-nums ${tx.amount >= 0 ? 'text-emerald-400' : 'text-rose-400'}`}>
                              {tx.amount >= 0 ? `+${tx.amount}` : tx.amount}
                            </span>
                          </div>
                        ))
                      )}
                    </div>
                  </div>
                </>
              )}
            </div>
          )}

          {/* 4. INTERACTIVE VILLAGE ACTIVITIES & JOBS */}
          {tab === 'jobs' && (
            <div className="space-y-4">
              {!signedInHandle && (
                <div className="rounded-xl border border-amber-400/30 bg-amber-500/10 p-3 text-xs text-amber-200">
                  Sign in with your Instagram username to save Sheru Coins &amp; XP from Activities and Jobs!
                </div>
              )}

              {/* Live Open-World Interactive 3D Activities */}
              <div className="rounded-xl border border-sky-400/30 bg-slate-900/90 p-3.5 space-y-2.5">
                <div className="flex items-center justify-between gap-2">
                  <div>
                    <div className="text-xs font-black uppercase tracking-wider text-sky-300">
                      Live 3D Open-World Activities
                    </div>
                    <p className="text-[11px] text-slate-400">
                      Jump straight into playable Sea, River, Forest &amp; City mini-games for instant Sheru Coins!
                    </p>
                  </div>
                </div>
                <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
                  {[
                    {
                      id: 'fishing_river',
                      icon: '🎣',
                      title: 'River Pier Fishing',
                      desc: 'Cast into the flowing Sheru River & reel in Rohu or Golden Koi!',
                      reward: '+75 Coins / catch',
                    },
                    {
                      id: 'fishing_sea',
                      icon: '🏝️',
                      title: 'Tropical Sea Fishing',
                      desc: 'Fish off the Yacht Marina Pier for Silver Pomfret & King Tuna.',
                      reward: '+75 Coins / catch',
                    },
                    {
                      id: 'boat_ring_race',
                      icon: '🚤',
                      title: 'Ocean Boat Ring Rush',
                      desc: 'Pilot a Speedboat through 8 golden ocean rings around the Islands!',
                      reward: '+220 Coins · 65 XP',
                    },
                    {
                      id: 'forest_safari',
                      icon: '💎',
                      title: 'Forest Treasure & Safari',
                      desc: 'Find 5 hidden forest chests near the Waterfall & snap Wildlife photos!',
                      reward: '+200 Coins · +90/Photo',
                    },
                    {
                      id: 'city_stunt_dash',
                      icon: '🏎️',
                      title: 'City Highway Boost Dash',
                      desc: 'Race your Car or Superbike through 10 neon highway rings!',
                      reward: '+190 Coins · 55 XP',
                    },
                  ].map((act) => (
                    <div
                      key={act.id}
                      className="flex flex-col justify-between rounded-xl border border-white/10 bg-slate-950/80 p-3"
                    >
                      <div>
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-lg">{act.icon}</span>
                          <span className="rounded bg-amber-400/15 px-1.5 py-0.5 text-[10px] font-bold text-amber-300">
                            {act.reward}
                          </span>
                        </div>
                        <div className="mt-1.5 text-xs font-extrabold text-white">{act.title}</div>
                        <p className="mt-0.5 text-[11px] leading-relaxed text-slate-400">{act.desc}</p>
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          postToWorld({type: 'SHERU_START_ACTIVITY', activityId: act.id});
                          onClose();
                        }}
                        className="mt-2.5 w-full rounded-lg bg-sky-400 px-3 py-1.5 text-[11px] font-extrabold text-slate-950 hover:bg-sky-300 transition"
                      >
                        Play Now in 3D
                      </button>
                    </div>
                  ))}
                </div>
              </div>

              {/* Village Delivery & Exploration Jobs */}
              <div className="text-xs font-extrabold uppercase tracking-wider text-amber-300">
                Village Jobs &amp; Routes
              </div>
              <div className="grid gap-3 sm:grid-cols-2">
                {jobs.map((job) => (
                  <div
                    key={job.id}
                    className="flex flex-col justify-between rounded-xl border border-white/10 bg-slate-900/90 p-3.5"
                  >
                    <div>
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex items-center gap-2">
                          <span className="text-xl">{job.icon}</span>
                          <div>
                            <div className="text-xs font-extrabold text-white">{job.title}</div>
                            <div className="text-[10px] font-bold text-amber-300">{job.role}</div>
                          </div>
                        </div>
                        <span className="rounded bg-amber-400/15 px-2 py-0.5 text-[11px] font-black text-amber-300">
                          +{job.rewardCoins} 🪙
                        </span>
                      </div>
                      <p className="mt-2 text-xs text-slate-300">{job.description}</p>
                      <div className="mt-2 text-[10px] text-slate-400">
                        Destination: {job.targetLabel} · Completed: {job.completedCount}x
                      </div>
                    </div>
                    <button
                      type="button"
                      disabled={job.remainingCooldownSec > 0}
                      onClick={() => handleStartJob(job)}
                      className="mt-3 w-full rounded-lg bg-amber-400 px-3 py-2 text-xs font-extrabold text-slate-950 hover:bg-amber-300 disabled:bg-slate-800 disabled:text-slate-400"
                    >
                      {job.remainingCooldownSec > 0
                        ? `Cooldown (${job.remainingCooldownSec}s)`
                        : `Start Job (${job.vehicleHint.toUpperCase()})`}
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* 5. HOUSE OF THE WEEK COMPETITION */}
          {tab === 'competition' && (
            <div className="space-y-4">
              <div className="rounded-xl border border-amber-400/30 bg-slate-900/90 p-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h3 className="flex items-center gap-1.5 text-sm font-black text-amber-300">
                      <Star className="h-4 w-4" />
                      House of the Week ({compWeekKey || 'Current Week'})
                    </h3>
                    <p className="text-xs text-slate-400">
                      Submit your real 3D house screenshot and vote for neighbors (server anti-fraud protected).
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      if (!signedInHandle) {
                        onRequireSignIn();
                        return;
                      }
                      postToWorld({
                        type: 'SHERU_CAPTURE_HOUSE_SCREENSHOT',
                        handle: signedInHandle,
                        purpose: 'competition',
                      });
                    }}
                    className="flex items-center gap-1.5 rounded-lg border border-amber-400/40 bg-amber-400/15 px-3 py-1.5 text-xs font-bold text-amber-200 hover:bg-amber-400/25"
                  >
                    <Camera className="h-3.5 w-3.5" /> Snap My 3D House
                  </button>
                </div>

                {signedInHandle && (
                  <form onSubmit={handleSubmitCompetition} className="mt-3 grid gap-2 sm:grid-cols-12">
                    <select
                      value={compCategory}
                      onChange={(ev) => setCompCategory(ev.target.value)}
                      className="rounded-lg border border-white/15 bg-slate-950 px-2.5 py-2 text-xs text-white sm:col-span-3"
                    >
                      {COMP_CATEGORIES.map((c) => (
                        <option key={c.id} value={c.id}>
                          {c.label}
                        </option>
                      ))}
                    </select>
                    <input
                      type="text"
                      maxLength={140}
                      value={compCaption}
                      onChange={(ev) => setCompCaption(ev.target.value)}
                      placeholder="Describe what makes your house special..."
                      className="rounded-lg border border-white/15 bg-slate-950 px-3 py-2 text-xs text-white sm:col-span-6"
                    />
                    <button
                      type="submit"
                      disabled={submittingComp}
                      className="rounded-lg bg-amber-400 px-3 py-2 text-xs font-extrabold text-slate-950 hover:bg-amber-300 disabled:opacity-60 sm:col-span-3"
                    >
                      {submittingComp ? 'Submitting...' : 'Submit House (+100 🪙)'}
                    </button>
                  </form>
                )}
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                {compEntries.length === 0 ? (
                  <div className="col-span-2 rounded-xl border border-white/10 bg-slate-900/60 p-6 text-center text-xs text-slate-400">
                    Be the first citizen to submit your house for this week&apos;s House of the Week!
                  </div>
                ) : (
                  compEntries.map((entry) => (
                    <div
                      key={entry.id}
                      className="overflow-hidden rounded-xl border border-white/10 bg-slate-900/90"
                    >
                      {entry.screenshotUrl ? (
                        <img
                          src={entry.screenshotUrl}
                          alt={`@${entry.houseHandle} house`}
                          className="h-36 w-full object-cover"
                        />
                      ) : (
                        <div className="flex h-28 items-center justify-center bg-slate-950 text-xs text-slate-500">
                          3D House Preview · {entry.houseId}
                        </div>
                      )}
                      <div className="p-3">
                        <div className="flex items-center justify-between gap-2">
                          <div className="font-extrabold text-white text-xs">
                            #{entry.rank} @{entry.houseHandle}
                          </div>
                          <span className="rounded bg-amber-400/20 px-2 py-0.5 text-[10px] font-black text-amber-300">
                            {entry.votesCount} Votes
                          </span>
                        </div>
                        <p className="mt-1 text-[11px] text-slate-300">{entry.caption}</p>
                        <div className="mt-2.5 flex gap-1.5">
                          <button
                            type="button"
                            disabled={entry.hasVoted}
                            onClick={() => void handleVoteHouse(entry.id)}
                            className="flex flex-1 items-center justify-center gap-1 rounded-lg bg-emerald-400 px-2.5 py-1.5 text-[11px] font-extrabold text-slate-950 hover:bg-emerald-300 disabled:bg-slate-800 disabled:text-slate-400"
                          >
                            <ThumbsUp className="h-3 w-3" /> {entry.hasVoted ? 'Voted ✓' : 'Vote (+25 🪙)'}
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              postToWorld({type: 'SHERU_SPAWN_AT_HOUSE', handle: entry.houseHandle, hasHouse: true});
                              onClose();
                            }}
                            className="rounded-lg bg-slate-800 px-2.5 py-1.5 text-[11px] font-bold text-slate-200 hover:bg-slate-700"
                          >
                            Visit
                          </button>
                        </div>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}

          {/* 6. FOLLOWER HOUSE MESSAGES INBOX & REFERRALS */}
          {tab === 'inbox' && (
            <div className="grid gap-4 md:grid-cols-12">
              <div className="space-y-3 md:col-span-7">
                <div className="rounded-xl border border-amber-400/35 bg-slate-900/90 p-4">
                  <div className="mb-2 flex items-center gap-2 text-xs font-black uppercase tracking-wider text-amber-300">
                    <Sparkles className="h-4 w-4" />
                    <span>Messages from Sheru Admin About Your House</span>
                  </div>
                  {inboxMessages.length === 0 ? (
                    <p className="py-6 text-center text-xs text-slate-400">
                      No custom house messages yet. When Sheru Admin sends a special note about your house, it
                      appears right here!
                    </p>
                  ) : (
                    <div className="space-y-2.5">
                      {inboxMessages.map((msg) => (
                        <div
                          key={msg.id}
                          className={`rounded-xl border p-3 ${
                            !msg.isRead && msg.targetHandle !== '__ALL__'
                              ? 'border-amber-400/60 bg-amber-500/15'
                              : 'border-white/10 bg-slate-950/75'
                          }`}
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-xs font-black text-amber-300">{msg.title}</span>
                            <span className="rounded bg-slate-800 px-1.5 py-0.5 text-[10px] font-bold uppercase text-slate-300">
                              {msg.targetHandle === '__ALL__' ? 'Village News' : msg.badgeType}
                            </span>
                          </div>
                          <p className="mt-1.5 whitespace-pre-wrap text-xs leading-relaxed text-slate-100">
                            {msg.message}
                          </p>
                          {msg.houseNote && (
                            <div className="mt-2 rounded-lg border border-amber-400/25 bg-slate-900 px-2.5 py-1.5 text-[11px] text-amber-200">
                              🏡 House Plaque: {msg.houseNote}
                            </div>
                          )}
                          <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2 text-[10px] text-slate-400">
                            <span>
                              From {msg.createdBy} · {new Date(msg.createdAt).toLocaleDateString()}
                            </span>
                            <div className="flex gap-1.5">
                              {!msg.isRead && msg.targetHandle !== '__ALL__' && (
                                <button
                                  type="button"
                                  onClick={() => void handleMarkMessageRead(msg.id)}
                                  className="rounded bg-slate-800 px-2 py-1 font-bold text-slate-200 hover:bg-slate-700"
                                >
                                  Mark Read
                                </button>
                              )}
                              <button
                                type="button"
                                onClick={() => {
                                  const target = msg.targetHandle === '__ALL__' ? signedInHandle || 'sheru_team__' : msg.targetHandle;
                                  postToWorld({type: 'SHERU_SPAWN_AT_HOUSE', handle: target, hasHouse: true});
                                  onClose();
                                }}
                                className="rounded bg-amber-400 px-2.5 py-1 font-extrabold text-slate-950 hover:bg-amber-300"
                              >
                                {msg.ctaLabel || 'Visit My House'}
                              </button>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>

              <div className="space-y-3 md:col-span-5">
                <div className="rounded-xl border border-white/10 bg-slate-900/90 p-4 space-y-3">
                  <div className="flex items-center gap-1.5 text-xs font-black uppercase text-emerald-300">
                    <UserPlus className="h-4 w-4" />
                    <span>Invite Friends (+250 Coins Each)</span>
                  </div>
                  {!signedInHandle ? (
                    <button
                      type="button"
                      onClick={onRequireSignIn}
                      className="w-full rounded-lg bg-amber-400 py-2 text-xs font-extrabold text-slate-950"
                    >
                      Enter Instagram Name for Referral Code
                    </button>
                  ) : (
                    <>
                      <div className="rounded-lg border border-emerald-400/30 bg-slate-950 p-3 text-center">
                        <div className="text-[10px] text-slate-400">YOUR REFERRAL CODE</div>
                        <div className="mt-1 font-mono text-lg font-black tracking-widest text-emerald-300">
                          {referrals?.referralCode || '...'}
                        </div>
                        <button
                          type="button"
                          onClick={() => void handleCopyLink(uniqueHouseLink)}
                          className="mt-2 inline-flex items-center gap-1 rounded-lg bg-emerald-400 px-3 py-1 text-[11px] font-extrabold text-slate-950"
                        >
                          <Copy className="h-3 w-3" /> Copy Invite Link
                        </button>
                      </div>

                      <div className="grid grid-cols-2 gap-2 text-center text-xs">
                        <div className="rounded-lg bg-slate-950 p-2">
                          <div className="text-lg font-black text-white">{referrals?.totalReferrals ?? 0}</div>
                          <div className="text-[10px] text-slate-400">Friends Joined</div>
                        </div>
                        <div className="rounded-lg bg-slate-950 p-2">
                          <div className="text-lg font-black text-amber-300">+{referrals?.totalEarned ?? 0}</div>
                          <div className="text-[10px] text-slate-400">Coins Earned</div>
                        </div>
                      </div>

                      {!referrals?.alreadyReferred && (
                        <form onSubmit={handleRedeemReferral} className="space-y-1.5 pt-2 border-t border-white/10">
                          <label className="text-[10px] font-bold uppercase text-slate-400">
                            Have a friend&apos;s invite code? (+150 Coins)
                          </label>
                          <div className="flex gap-1.5">
                            <input
                              type="text"
                              value={refCodeInput}
                              onChange={(ev) => setRefCodeInput(ev.target.value)}
                              placeholder="SHERUXXXXXX"
                              className="flex-1 rounded-lg border border-white/15 bg-slate-950 px-2.5 py-1.5 font-mono text-xs text-white uppercase"
                            />
                            <button
                              type="submit"
                              className="rounded-lg bg-amber-400 px-3 py-1.5 text-xs font-extrabold text-slate-950"
                            >
                              Redeem
                            </button>
                          </div>
                        </form>
                      )}
                    </>
                  )}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

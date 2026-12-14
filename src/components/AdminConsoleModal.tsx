import {useCallback, useEffect, useMemo, useRef, useState} from 'react';
import type {ChangeEvent, FormEvent} from 'react';
import {
  Camera,
  Check,
  CheckCircle2,
  Copy,
  Download,
  ExternalLink,
  FileSpreadsheet,
  FolderUp,
  Lock,
  LogOut,
  Mail,
  Play,
  RefreshCw,
  Search,
  Send,
  Share2,
  ShieldCheck,
  Sparkles,
  Square,
  Trash2,
  Users,
  X,
} from 'lucide-react';
import type {AdminHouseMsg} from './VillageHubModal';

interface AdminStatus {
  mode: 'env' | 'claimed' | 'needs_setup' | 'vercel_needs_env';
  authenticated: boolean;
  githubConfigured: boolean;
}

interface UploadResult {
  ok: boolean;
  count?: number;
  filesCount?: number;
  earliestDate?: string;
  latestDate?: string;
  localSaved?: boolean;
  githubSynced?: boolean;
  commitSha?: string;
  githubNote?: string;
  error?: string;
}

interface SelectedFileState {
  name: string;
  sizeBytes: number;
  rawText: string;
  parsedJson: unknown;
  previewCount: number;
}

export interface CapturedHouseShot {
  handle: string;
  houseId: string;
  directLink: string;
  dataUrl: string;
  villaNumber: number;
  found: boolean;
}

interface BatchFollowerItem {
  index: number;
  handle: string;
  houseId: string;
  houseLink: string;
}

interface AutoOutreachCard extends BatchFollowerItem {
  dataUrl: string;
  villaNumber: number;
  found: boolean;
  defaultMessage: string;
  inboxDelivered: boolean;
}

interface AdminConsoleModalProps {
  open: boolean;
  onClose: () => void;
  onFollowersUploaded: (parsedJson: unknown) => void;
  onCaptureHousePhoto?: (handle: string, houseId?: string) => Promise<CapturedHouseShot>;
  onPreviewHouse?: (handle: string) => void;
}

const MESSAGE_TEMPLATES = [
  {
    id: 'house_ready',
    label: 'House Ready Welcome',
    badgeType: 'welcome',
    title: 'Your Permanent House is Ready in Sheru Village!',
    message:
      'Hey {{username}}! Your permanent house ({{house_id}}) with your own car & bike is live in Sheru Village 3D. Click your house link to spawn right outside your gate and walk inside: {{house_link}}',
    houseNote: 'Official Sheru Village Founding Homeowner',
    ctaLabel: 'Visit My House',
  },
  {
    id: 'featured_house',
    label: 'Featured House Spotlight',
    badgeType: 'featured',
    title: 'Your House is Featured in Sheru Village!',
    message:
      'Congrats {{username}}! Your villa ({{house_id}}) has been selected for the Sheru Village Spotlight! Enter House of the Week and invite your Instagram friends to visit: {{house_link}}',
    houseNote: 'Featured House Spotlight Winner',
    ctaLabel: 'Open My Spotlight House',
  },
  {
    id: 'vip_upgrade',
    label: 'VIP House Upgrade',
    badgeType: 'upgrade',
    title: 'New Modern Upgrades Added to Your House!',
    message:
      'Hey {{username}}! We upgraded your house {{house_id}} with a modern carport, personal bike bay, and custom 3D furniture studio. Step inside and decorate your space: {{house_link}}',
    houseNote: 'Upgraded Modern Villa Edition',
    ctaLabel: 'Customize My House',
  },
  {
    id: 'village_event',
    label: 'Sheru Bhai Event Invite',
    badgeType: 'event',
    title: 'Sheru Bhai Invites You to Sheru Village!',
    message:
      'Hello {{username}}! Join Sheru Bhai at Royal Aranmanai & Sheru Anna Tea Kadai today. Start right outside your house {{house_id}} here: {{house_link}}',
    houseNote: 'VIP Guest of Sheru Bhai',
    ctaLabel: 'Join Village Event',
  },
];

async function parseJsonResponse<T>(res: Response): Promise<{data: T | null; fallbackError: string}> {
  const text = await res.text();
  try {
    return {data: JSON.parse(text) as T, fallbackError: ''};
  } catch {
    if (res.status === 413) {
      return {data: null, fallbackError: 'JSON file is too large for the server upload limit.'};
    }
    return {data: null, fallbackError: `Server returned an unexpected response (HTTP ${res.status}).`};
  }
}

interface MergedFollowerItem {
  title: string;
  media_list_data: unknown[];
  string_list_data: Array<{href: string; value: string; timestamp: number}>;
}

function mergeFollowerJsonSources(sources: unknown[]): {
  mergedJson: MergedFollowerItem[];
  uniqueCount: number;
  rawTotal: number;
} {
  const byHandle = new Map<string, {handle: string; ts: number; href: string}>();
  let rawTotal = 0;

  const record = (rawH: unknown, rawTs: unknown, rawHref?: unknown) => {
    const h = String(rawH || '')
      .trim()
      .replace(/^@+/, '')
      .replace(/[^a-zA-Z0-9._]/g, '')
      .toLowerCase();
    if (!h || h === 'sheru_team__') return;
    rawTotal++;
    let ts = Number(rawTs) || 0;
    if (!Number.isFinite(ts) || ts <= 0) ts = 0;
    else if (ts > 1e12) ts = Math.floor(ts / 1000);
    else ts = Math.floor(ts);
    const href = typeof rawHref === 'string' && rawHref ? rawHref : `https://www.instagram.com/${h}`;
    const prev = byHandle.get(h);
    if (!prev) {
      byHandle.set(h, {handle: h, ts, href});
    } else if (ts > 0 && (prev.ts === 0 || ts < prev.ts)) {
      prev.ts = ts;
    }
  };

  for (const data of sources) {
    if (!data) continue;
    let list: unknown[] | null = null;
    if (Array.isArray(data)) list = data;
    else if (typeof data === 'object' && data !== null) {
      const obj = data as Record<string, unknown>;
      if (Array.isArray(obj.relationships_followers)) list = obj.relationships_followers;
      else if (Array.isArray(obj.followers)) list = obj.followers;
      else if (Array.isArray(obj.items)) list = obj.items;
      else if (Array.isArray(obj.data)) list = obj.data;
    }
    if (!list) continue;
    for (const item of list) {
      if (!item) continue;
      if (Array.isArray(item)) {
        record(item[0], item[1]);
      } else if (typeof item === 'string') {
        record(item, 0);
      } else if (typeof item === 'object') {
        const rec = item as Record<string, unknown>;
        if (Array.isArray(rec.string_list_data)) {
          for (const sld of rec.string_list_data) {
            if (!sld || typeof sld !== 'object') continue;
            const s = sld as Record<string, unknown>;
            const hrefMatch =
              typeof s.href === 'string'
                ? s.href.match(/instagram\.com\/(?:_u\/)?([a-zA-Z0-9._]{1,40})\/?/i)
                : null;
            record(s.value || rec.title || hrefMatch?.[1], s.timestamp, s.href);
          }
        } else {
          const hrefMatch =
            typeof rec.href === 'string'
              ? rec.href.match(/instagram\.com\/(?:_u\/)?([a-zA-Z0-9._]{1,40})\/?/i)
              : null;
          record(
            rec.handle || rec.username || rec.value || rec.title || hrefMatch?.[1],
            rec.timestamp || rec.followedTs || rec.followed_at,
            rec.href,
          );
        }
      }
    }
  }

  const mergedJson: MergedFollowerItem[] = Array.from(byHandle.values())
    .sort((a, b) => (b.ts || 0) - (a.ts || 0))
    .map((entry) => ({
      title: '',
      media_list_data: [],
      string_list_data: [{href: entry.href, value: entry.handle, timestamp: entry.ts}],
    }));

  return {mergedJson, uniqueCount: byHandle.size, rawTotal};
}

function countFollowersPreview(data: unknown): number {
  return mergeFollowerJsonSources([data]).uniqueCount;
}

function expandOutreachText(template: string, handle: string, houseId: string, houseLink: string) {
  return template
    .replace(/\{\{\s*username\s*\}\}/gi, `@${handle}`)
    .replace(/\{\{\s*handle\s*\}\}/gi, handle)
    .replace(/\{\{\s*house_id\s*\}\}/gi, houseId)
    .replace(/\{\{\s*house_link\s*\}\}/gi, houseLink);
}

function csvEscape(value: string) {
  const s = String(value ?? '').replace(/"/g, '""');
  return `"${s}"`;
}

function triggerDataUrlDownload(dataUrl: string, filename: string) {
  const a = document.createElement('a');
  a.href = dataUrl;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
}

export default function AdminConsoleModal({
  open,
  onClose,
  onFollowersUploaded,
  onCaptureHousePhoto,
  onPreviewHouse,
}: AdminConsoleModalProps) {
  const [adminTab, setAdminTab] = useState<'auto' | 'messages' | 'upload'>('auto');
  const [adminToken, setAdminToken] = useState('');
  const [adminStatus, setAdminStatus] = useState<AdminStatus | null>(null);
  const [statusLoading, setStatusLoading] = useState(false);

  const [passwordInput, setPasswordInput] = useState('');
  const [authBusy, setAuthBusy] = useState(false);
  const [authError, setAuthError] = useState('');

  // Upload tab state (supports single & multiple Instagram follower JSON files!)
  const [selectedFiles, setSelectedFiles] = useState<SelectedFileState[]>([]);
  const [fileError, setFileError] = useState('');
  const [uploading, setUploading] = useState(false);
  const [uploadResult, setUploadResult] = useState<UploadResult | null>(null);

  // Follower Custom House Messages state
  const [followerQuery, setFollowerQuery] = useState('');
  const [followerMatches, setFollowerMatches] = useState<Array<{handle: string; houseId: string}>>([]);
  const [totalFollowers, setTotalFollowers] = useState(0);
  const [broadcastAll, setBroadcastAll] = useState(false);
  const [selectedHandles, setSelectedHandles] = useState<string[]>([]);

  const [msgTitle, setMsgTitle] = useState(MESSAGE_TEMPLATES[0].title);
  const [msgBody, setMsgBody] = useState(MESSAGE_TEMPLATES[0].message);
  const [msgHouseNote, setMsgHouseNote] = useState(MESSAGE_TEMPLATES[0].houseNote);
  const [msgBadge, setMsgBadge] = useState(MESSAGE_TEMPLATES[0].badgeType);
  const [msgCta, setMsgCta] = useState(MESSAGE_TEMPLATES[0].ctaLabel);
  const [sendingMsg, setSendingMsg] = useState(false);
  const [msgFeedback, setMsgFeedback] = useState('');
  const [sentMessages, setSentMessages] = useState<AdminHouseMsg[]>([]);
  const [copiedId, setCopiedId] = useState<number | null>(null);

  // Automated Front-Side House Photo + Direct Link Outreach Studio state
  const [batchStart, setBatchStart] = useState(1);
  const [batchSize, setBatchSize] = useState(10);
  const [batchSearch, setBatchSearch] = useState('');
  const [batchItems, setBatchItems] = useState<BatchFollowerItem[]>([]);
  const [batchFilteredTotal, setBatchFilteredTotal] = useState(0);
  const [batchLoading, setBatchLoading] = useState(false);
  const [allFollowersLoaded, setAllFollowersLoaded] = useState(false);
  const [selectAllLoading, setSelectAllLoading] = useState(false);
  const [autoSendInbox, setAutoSendInbox] = useState(true);
  const [autoTemplate, setAutoTemplate] = useState(MESSAGE_TEMPLATES[0].message);
  const [autoTitle, setAutoTitle] = useState(MESSAGE_TEMPLATES[0].title);
  const [autoRunning, setAutoRunning] = useState(false);
  const [autoProgress, setAutoProgress] = useState({done: 0, total: 0, currentHandle: ''});
  const [autoCards, setAutoCards] = useState<AutoOutreachCard[]>([]);
  const [autoStatusNote, setAutoStatusNote] = useState('');
  const [copiedCardHandle, setCopiedCardHandle] = useState('');
  const stopAutoRef = useRef(false);

  const fetchAdminStatus = useCallback(
    async (tokenOverride?: string) => {
      setStatusLoading(true);
      try {
        const activeToken = tokenOverride !== undefined ? tokenOverride : adminToken;
        const headers: Record<string, string> = {};
        if (activeToken) headers.Authorization = `Bearer ${activeToken}`;
        const res = await fetch('/api/admin/status', {cache: 'no-store', headers});
        const {data, fallbackError} = await parseJsonResponse<AdminStatus>(res);
        if (res.ok && data) {
          setAdminStatus(data);
          if (!data.authenticated && activeToken) setAdminToken('');
        } else {
          setAuthError(fallbackError || `Admin status check failed (HTTP ${res.status}).`);
        }
      } catch {
        setAuthError('Could not reach server.');
      } finally {
        setStatusLoading(false);
      }
    },
    [adminToken],
  );

  const loadAdminMessagesAndFollowers = useCallback(
    async (token: string, query = '') => {
      if (!token) return;
      const headers = {Authorization: `Bearer ${token}`};
      const [mRes, fRes] = await Promise.all([
        fetch('/api/admin/messages', {cache: 'no-store', headers}),
        fetch(`/api/admin/followers/search?q=${encodeURIComponent(query)}`, {cache: 'no-store', headers}),
      ]);
      if (mRes.ok) {
        const md = (await mRes.json()) as {messages?: AdminHouseMsg[]};
        setSentMessages(md.messages || []);
      }
      if (fRes.ok) {
        const fd = (await fRes.json()) as {totalFollowers?: number; matches?: Array<{handle: string; houseId: string}>};
        setFollowerMatches(fd.matches || []);
        setTotalFollowers(fd.totalFollowers || 0);
      }
    },
    [],
  );

  const handleSelectAllFollowers = async () => {
    if (!adminToken || selectAllLoading) return;
    setSelectAllLoading(true);
    setAllFollowersLoaded(false);
    try {
      const all: BatchFollowerItem[] = [];
      let offset = 0;
      let total = 0;
      const headers = {Authorization: `Bearer ${adminToken}`};
      do {
        const res = await fetch(
          `/api/admin/followers/batch?offset=${offset}&limit=50&q=${encodeURIComponent(batchSearch)}`,
          {cache: 'no-store', headers},
        );
        if (!res.ok) throw new Error('Unable to load the complete follower list.');
        const data = (await res.json()) as {filteredTotal?: number; items?: BatchFollowerItem[]};
        total = data.filteredTotal || 0;
        const page = data.items || [];
        all.push(...page);
        offset += page.length;
        if (page.length === 0) break;
      } while (offset < total);
      setBatchItems(all);
      setBatchFilteredTotal(total);
      setBatchStart(1);
      setAllFollowersLoaded(true);
      setAutoStatusNote(`Selected all ${all.length.toLocaleString()} matching followers. House photo cards and personalized links are ready to generate.`);
    } catch (err) {
      setAutoStatusNote(err instanceof Error ? err.message : 'Could not load all followers.');
    } finally {
      setSelectAllLoading(false);
    }
  };

  const loadFollowerBatch = useCallback(
    async (token: string, startIndex: number, limit: number, q: string) => {
      if (!token) return;
      setBatchLoading(true);
      try {
        const offset = Math.max(0, startIndex - 1);
        const res = await fetch(
          `/api/admin/followers/batch?offset=${offset}&limit=${limit}&q=${encodeURIComponent(q)}`,
          {cache: 'no-store', headers: {Authorization: `Bearer ${token}`}},
        );
        if (res.ok) {
          const d = (await res.json()) as {
            totalFollowers?: number;
            filteredTotal?: number;
            items?: BatchFollowerItem[];
          };
          setTotalFollowers(d.totalFollowers || 0);
          setBatchFilteredTotal(d.filteredTotal || 0);
          setBatchItems(d.items || []);
        }
      } finally {
        setBatchLoading(false);
      }
    },
    [],
  );

  useEffect(() => {
    if (open) {
      void fetchAdminStatus();
    }
  }, [open, fetchAdminStatus]);

  useEffect(() => {
    if (open && adminToken && adminStatus?.authenticated) {
      void loadAdminMessagesAndFollowers(adminToken, followerQuery);
    }
  }, [open, adminToken, adminStatus?.authenticated, followerQuery, loadAdminMessagesAndFollowers]);

  useEffect(() => {
    if (open && adminToken && adminStatus?.authenticated && adminTab === 'auto' && !allFollowersLoaded) {
      void loadFollowerBatch(adminToken, batchStart, batchSize, batchSearch);
    }
  }, [open, adminToken, adminStatus?.authenticated, adminTab, batchStart, batchSize, batchSearch, allFollowersLoaded, loadFollowerBatch]);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (ev: KeyboardEvent) => {
      if (ev.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  const isAuthenticated = Boolean(adminToken && adminStatus?.authenticated);

  const handleAdminAuthSubmit = async (ev: FormEvent) => {
    ev.preventDefault();
    setAuthError('');
    const pwd = passwordInput.trim();
    if (!pwd) {
      setAuthError('Please enter a password.');
      return;
    }
    setAuthBusy(true);
    try {
      const endpoint = adminStatus?.mode === 'needs_setup' ? '/api/admin/setup' : '/api/admin/login';
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: {'Content-Type': 'application/json'},
        body: JSON.stringify({password: pwd}),
      });
      const {data: payload, fallbackError} = await parseJsonResponse<{
        ok?: boolean;
        token?: string;
        error?: string;
      }>(res);
      if (!res.ok || !payload?.ok || !payload.token) {
        setAuthError(payload?.error || fallbackError || 'Authentication failed.');
        return;
      }
      setAdminToken(payload.token);
      setPasswordInput('');
      await fetchAdminStatus(payload.token);
      await loadAdminMessagesAndFollowers(payload.token, '');
      await loadFollowerBatch(payload.token, batchStart, batchSize, '');
    } catch {
      setAuthError('Could not reach server. Please try again.');
    } finally {
      setAuthBusy(false);
    }
  };

  const handleLogout = async () => {
    stopAutoRef.current = true;
    if (adminToken) {
      try {
        await fetch('/api/admin/logout', {
          method: 'POST',
          headers: {Authorization: `Bearer ${adminToken}`},
        });
      } catch {
        // Ignore
      }
    }
    setAdminToken('');
    setSelectedFiles([]);
    setUploadResult(null);
    await fetchAdminStatus('');
  };

  const handleFileChange = async (ev: ChangeEvent<HTMLInputElement>) => {
    setFileError('');
    setUploadResult(null);
    const picked = ev.target.files ? Array.from(ev.target.files) : [];
    ev.target.value = '';
    if (picked.length === 0) return;

    const sortedPicked = [...picked].sort((a, b) =>
      a.name.localeCompare(b.name, undefined, {numeric: true, sensitivity: 'base'}),
    );

    const parsedBatch: SelectedFileState[] = [];
    const errors: string[] = [];

    for (const file of sortedPicked) {
      if (file.size > 20 * 1024 * 1024) {
        errors.push(`${file.name} exceeds 20 MB.`);
        continue;
      }
      try {
        const rawText = await file.text();
        const parsedJson = JSON.parse(rawText);
        const previewCount = countFollowersPreview(parsedJson);
        if (previewCount === 0) {
          errors.push(`${file.name} has no follower usernames.`);
          continue;
        }
        parsedBatch.push({name: file.name, sizeBytes: file.size, rawText, parsedJson, previewCount});
      } catch {
        errors.push(`${file.name} is not valid JSON.`);
      }
    }

    if (parsedBatch.length === 0) {
      setFileError(errors.join(' ') || 'No valid Instagram follower JSON files found.');
      return;
    }

    setSelectedFiles((prev) => {
      const byName = new Map<string, SelectedFileState>();
      for (const existing of prev) byName.set(existing.name, existing);
      for (const next of parsedBatch) byName.set(next.name, next);
      return Array.from(byName.values()).sort((a, b) =>
        a.name.localeCompare(b.name, undefined, {numeric: true, sensitivity: 'base'}),
      );
    });

    if (errors.length > 0) {
      setFileError(`Skipped some files: ${errors.join(' ')}`);
    }
  };

  const removeSelectedFile = (name: string) => {
    setFileError('');
    setUploadResult(null);
    setSelectedFiles((prev) => prev.filter((f) => f.name !== name));
  };

  const mergedUploadPreview = useMemo(() => {
    if (selectedFiles.length === 0) return {mergedJson: [], uniqueCount: 0, totalSizeBytes: 0};
    const {mergedJson, uniqueCount} = mergeFollowerJsonSources(selectedFiles.map((f) => f.parsedJson));
    const totalSizeBytes = selectedFiles.reduce((acc, f) => acc + f.sizeBytes, 0);
    return {mergedJson, uniqueCount, totalSizeBytes};
  }, [selectedFiles]);

  const handleUploadSubmit = async () => {
    if (selectedFiles.length === 0 || !adminToken) return;
    setUploading(true);
    setFileError('');
    setUploadResult(null);
    try {
      const {mergedJson, uniqueCount} = mergedUploadPreview;
      if (uniqueCount === 0) {
        setFileError('No Instagram follower usernames found in the selected files.');
        return;
      }
      const rawJsonPayload = JSON.stringify(mergedJson);
      const res = await fetch('/api/followers/upload', {
        method: 'POST',
        headers: {'Content-Type': 'application/json', Authorization: `Bearer ${adminToken}`},
        body: JSON.stringify({
          rawJsonText: rawJsonPayload,
          filesCount: selectedFiles.length,
        }),
      });
      const {data, fallbackError} = await parseJsonResponse<UploadResult>(res);
      if (!res.ok || !data?.ok) {
        if (res.status === 401) {
          setAdminToken('');
          await fetchAdminStatus('');
        }
        setFileError(data?.error || fallbackError || 'Failed to update followers list.');
        return;
      }
      onFollowersUploaded(mergedJson);
      setUploadResult(data);
    } catch {
      setFileError('Network error while uploading file(s).');
    } finally {
      setUploading(false);
    }
  };

  const toggleFollowerSelection = (handle: string) => {
    setBroadcastAll(false);
    setSelectedHandles((prev) =>
      prev.includes(handle) ? prev.filter((h) => h !== handle) : [...prev.slice(0, 49), handle],
    );
  };

  const applyTemplate = (tpl: (typeof MESSAGE_TEMPLATES)[number]) => {
    setMsgTitle(tpl.title);
    setMsgBody(tpl.message);
    setMsgHouseNote(tpl.houseNote);
    setMsgBadge(tpl.badgeType);
    setMsgCta(tpl.ctaLabel);
  };

  const previewHandle = broadcastAll
    ? 'villager'
    : selectedHandles[0] || followerQuery.trim().replace(/^@+/, '') || 'follower_name';
  const previewHouseId =
    followerMatches.find((m) => m.handle === previewHandle)?.houseId || `SHV-${previewHandle.slice(0, 6).toUpperCase()}`;
  const previewLink = `${window.location.origin}/?house=${encodeURIComponent(previewHandle)}`;
  const previewExpandedMessage = expandOutreachText(msgBody, previewHandle, previewHouseId, previewLink);

  const handleSendCustomMessage = async (ev: FormEvent) => {
    ev.preventDefault();
    if (!adminToken) return;
    setMsgFeedback('');
    const targets = broadcastAll
      ? ['__ALL__']
      : selectedHandles.length > 0
        ? selectedHandles
        : followerQuery.trim()
          ? [followerQuery.trim()]
          : [];

    if (targets.length === 0) {
      setMsgFeedback('Select at least one follower username (or enable Broadcast to All Followers).');
      return;
    }

    setSendingMsg(true);
    try {
      const res = await fetch('/api/admin/messages', {
        method: 'POST',
        headers: {'Content-Type': 'application/json', Authorization: `Bearer ${adminToken}`},
        body: JSON.stringify({
          targetHandles: targets,
          title: msgTitle,
          message: msgBody,
          houseNote: msgHouseNote,
          badgeType: msgBadge,
          ctaLabel: msgCta,
        }),
      });
      const data = (await res.json().catch(() => ({}))) as {ok?: boolean; count?: number; error?: string};
      if (!res.ok || !data.ok) {
        setMsgFeedback(data.error || 'Could not send custom house message.');
        return;
      }
      setMsgFeedback(
        broadcastAll
          ? 'Village-wide custom house message sent live to all citizens!'
          : `Sent personalized house message to ${data.count} follower${data.count === 1 ? '' : 's'} (saved to their House Inbox & pushed live)!`,
      );
      setSelectedHandles([]);
      await loadAdminMessagesAndFollowers(adminToken, followerQuery);
    } finally {
      setSendingMsg(false);
    }
  };

  const handleDeleteMessage = async (id: number) => {
    if (!adminToken) return;
    const res = await fetch(`/api/admin/messages/${id}`, {
      method: 'DELETE',
      headers: {Authorization: `Bearer ${adminToken}`},
    });
    if (res.ok) {
      await loadAdminMessagesAndFollowers(adminToken, followerQuery);
    }
  };

  const handleCopyIgText = async (msg: AdminHouseMsg) => {
    const text = `${msg.title}\n\n${msg.message}`;
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(msg.id);
      window.setTimeout(() => setCopiedId(null), 1800);
    } catch {
      // Ignore
    }
  };

  // --- AUTOMATED FRONT-SIDE HOUSE PHOTO + NAME BADGE + DIRECT LINK BATCH ENGINE ---
  const handleRunAutoBatch = async () => {
    if (!onCaptureHousePhoto || !adminToken || batchItems.length === 0) return;
    stopAutoRef.current = false;
    setAutoRunning(true);
    setAutoCards([]);
    setAutoStatusNote('');
    setAutoProgress({done: 0, total: batchItems.length, currentHandle: batchItems[0]?.handle || ''});

    const generated: AutoOutreachCard[] = [];
    for (let i = 0; i < batchItems.length; i++) {
      if (stopAutoRef.current) break;
      const item = batchItems[i];
      setAutoProgress({done: i, total: batchItems.length, currentHandle: item.handle});

      // 1. Capture live Front-Side 3D House Photo with Stamped Name Badge
      const shot = await onCaptureHousePhoto(item.handle, item.houseId);
      const directLink = `${window.location.origin}/?house=${encodeURIComponent(item.handle)}`;
      const personalizedMsg = expandOutreachText(autoTemplate, item.handle, item.houseId, directLink);

      // 2. Optionally deliver personalized default house message + link to follower's Cloud SQL House Inbox
      let inboxDelivered = false;
      if (autoSendInbox) {
        try {
          const res = await fetch('/api/admin/messages', {
            method: 'POST',
            headers: {'Content-Type': 'application/json', Authorization: `Bearer ${adminToken}`},
            body: JSON.stringify({
              targetHandles: [item.handle],
              title: autoTitle,
              message: autoTemplate,
              houseNote: `Permanent Homeowner @${item.handle} (${item.houseId})`,
              badgeType: 'welcome',
              ctaLabel: 'Visit My House',
            }),
          });
          inboxDelivered = res.ok;
        } catch {
          inboxDelivered = false;
        }
      }

      const card: AutoOutreachCard = {
        ...item,
        houseLink: directLink,
        dataUrl: shot.dataUrl,
        villaNumber: shot.villaNumber,
        found: shot.found,
        defaultMessage: personalizedMsg,
        inboxDelivered,
      };
      generated.push(card);
      setAutoCards([...generated]);
      setAutoProgress({done: i + 1, total: batchItems.length, currentHandle: item.handle});

      // Small yield so WebGL canvas stays smooth
      await new Promise((r) => window.setTimeout(r, 120));
    }

    setAutoRunning(false);
    setAutoStatusNote(
      stopAutoRef.current
        ? `Stopped after generating ${generated.length} front-side house photo cards.`
        : `Completed ${generated.length} front-side house photos with Name Badges & direct redirect links!`,
    );
    if (autoSendInbox) {
      void loadAdminMessagesAndFollowers(adminToken, followerQuery);
    }
  };

  const handleExportOutreachCsv = () => {
    if (autoCards.length === 0) return;
    const header = ['index', 'username', 'house_id', 'villa_number', 'direct_house_link', 'default_message', 'photo_filename'];
    const rows = autoCards.map((c) => [
      String(c.index),
      `@${c.handle}`,
      c.houseId,
      c.villaNumber ? String(c.villaNumber) : '',
      c.houseLink,
      c.defaultMessage,
      `sheru-house-${c.handle}.jpg`,
    ]);
    const csv = [header.map(csvEscape).join(','), ...rows.map((r) => r.map(csvEscape).join(','))].join('\n');
    const blob = new Blob([csv], {type: 'text/csv;charset=utf-8;'});
    const url = URL.createObjectURL(blob);
    triggerDataUrlDownload(url, `sheru-village-outreach-${batchStart}-${batchStart + autoCards.length - 1}.csv`);
    window.setTimeout(() => URL.revokeObjectURL(url), 4000);
  };

  const handleDownloadAllPhotos = async () => {
    const valid = autoCards.filter((c) => Boolean(c.dataUrl));
    for (let i = 0; i < valid.length; i++) {
      triggerDataUrlDownload(valid[i].dataUrl, `sheru-house-${valid[i].handle}.jpg`);
      await new Promise((r) => window.setTimeout(r, 260));
    }
  };

  const handleCopyCardMessage = async (card: AutoOutreachCard) => {
    try {
      await navigator.clipboard.writeText(card.defaultMessage);
      setCopiedCardHandle(card.handle);
      window.setTimeout(() => setCopiedCardHandle(''), 1800);
    } catch {
      // Ignore
    }
  };

  const handleShareCard = async (card: AutoOutreachCard) => {
    try {
      if (navigator.share) {
        if (card.dataUrl) {
          const blob = await (await fetch(card.dataUrl)).blob();
          const file = new File([blob], `sheru-house-${card.handle}.jpg`, {type: 'image/jpeg'});
          if (navigator.canShare && navigator.canShare({files: [file]})) {
            await navigator.share({
              title: `${card.handle}'s Sheru Village House`,
              text: card.defaultMessage,
              files: [file],
            });
            return;
          }
        }
        await navigator.share({
          title: `${card.handle}'s Sheru Village House`,
          text: card.defaultMessage,
          url: card.houseLink,
        });
        return;
      }
      await handleCopyCardMessage(card);
    } catch {
      // Ignore share cancellation
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/92 p-2 sm:p-4"
      onClick={(ev) => {
        if (ev.target === ev.currentTarget) onClose();
      }}
    >
      <div className="flex max-h-[92dvh] w-full max-w-5xl flex-col overflow-hidden rounded-2xl border border-amber-400/35 bg-slate-900/95 text-slate-100 shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-white/10 px-5 py-3.5">
          <div className="flex items-center gap-2 text-sm font-black text-amber-300">
            <ShieldCheck className="h-5 w-5" />
            <span>SHERU VILLAGE ADMIN CONSOLE</span>
          </div>
          <div className="flex items-center gap-2">
            {isAuthenticated && (
              <button
                type="button"
                onClick={handleLogout}
                className="flex items-center gap-1 rounded-lg bg-slate-800 px-2.5 py-1.5 text-[11px] font-bold text-slate-300 hover:bg-slate-700 hover:text-white"
              >
                <LogOut className="h-3.5 w-3.5" /> Lock
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg bg-slate-800 p-1.5 text-slate-300 hover:bg-slate-700 hover:text-white"
              aria-label="Close Admin Console"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-5">
          {statusLoading && !adminStatus ? (
            <div className="flex items-center justify-center gap-2 py-12 text-xs text-slate-300">
              <RefreshCw className="h-4 w-4 animate-spin text-amber-300" />
              Checking admin status...
            </div>
          ) : !isAuthenticated ? (
            <form onSubmit={handleAdminAuthSubmit} className="mx-auto max-w-md space-y-3 py-4">
              <div className="rounded-xl border border-white/10 bg-slate-950/60 p-3.5 text-xs text-slate-300">
                <div className="flex items-center gap-1.5 font-bold text-amber-200">
                  <Lock className="h-3.5 w-3.5" />
                  {adminStatus?.mode === 'needs_setup'
                    ? 'Set Admin Password (One-Time Setup)'
                    : adminStatus?.mode === 'vercel_needs_env'
                      ? 'Admin Password Setup Required'
                      : 'Admin Unlock Required'}
                </div>
                <p className="mt-1 text-[11px] leading-relaxed text-slate-400">
                  {adminStatus?.mode === 'needs_setup'
                    ? 'Create an admin password to run automated front-side house photos, send personalized house links, and manage followers.'
                    : adminStatus?.mode === 'vercel_needs_env'
                      ? 'Add ADMIN_PASSCODE in your deployment Environment Variables and redeploy.'
                      : 'Enter your admin password to open the Automated House Photo & Link Studio or upload followers JSON.'}
                </p>
              </div>

              <input
                type="password"
                value={passwordInput}
                onChange={(ev) => setPasswordInput(ev.target.value)}
                placeholder={adminStatus?.mode === 'needs_setup' ? 'Create password (min 6 chars)' : 'Enter admin password'}
                autoComplete={adminStatus?.mode === 'needs_setup' ? 'new-password' : 'current-password'}
                className="w-full rounded-xl border border-white/15 bg-slate-950 px-3 py-2.5 text-sm text-white placeholder-slate-500 focus:border-amber-400 focus:outline-none"
              />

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
                {authBusy
                  ? 'Verifying...'
                  : adminStatus?.mode === 'needs_setup'
                    ? 'Save Admin Password & Unlock'
                    : 'Unlock Admin Console'}
              </button>
            </form>
          ) : (
            <div className="space-y-4">
              {/* Admin Tabs */}
              <div className="flex flex-wrap gap-2 border-b border-white/10 pb-3">
                <button
                  type="button"
                  onClick={() => setAdminTab('auto')}
                  className={`flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-extrabold transition ${
                    adminTab === 'auto'
                      ? 'bg-amber-400 text-slate-950'
                      : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
                  }`}
                >
                  <Camera className="h-4 w-4" />
                  Auto House Photos &amp; Links
                </button>
                <button
                  type="button"
                  onClick={() => setAdminTab('messages')}
                  className={`flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-extrabold transition ${
                    adminTab === 'messages'
                      ? 'bg-amber-400 text-slate-950'
                      : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
                  }`}
                >
                  <Mail className="h-4 w-4" />
                  Custom House Messages
                </button>
                <button
                  type="button"
                  onClick={() => setAdminTab('upload')}
                  className={`flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-extrabold transition ${
                    adminTab === 'upload'
                      ? 'bg-amber-400 text-slate-950'
                      : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
                  }`}
                >
                  <FolderUp className="h-4 w-4" />
                  Upload Followers JSON
                </button>
              </div>

              {/* TAB 1: AUTOMATED FRONT-SIDE HOUSE PHOTO + NAME BADGE + DIRECT LINK OUTREACH STUDIO */}
              {adminTab === 'auto' && (
                <div className="space-y-4">
                  <div className="rounded-xl border border-amber-400/35 bg-amber-500/10 p-3.5 text-xs text-amber-100">
                    <div className="flex items-center gap-1.5 font-extrabold text-amber-300">
                      <Sparkles className="h-4 w-4" />
                      Automated Front-Side House Photo + Name Badge + Direct House Redirect Link
                    </div>
                    <p className="mt-1 text-[11px] leading-relaxed text-amber-100/90">
                      Load and select your complete followers list ({totalFollowers.toLocaleString()} followers) or work page by page. For each selected follower, Sheru City captures the house from the <strong>Front Side</strong> with their stamped{' '}
                      <strong>@username &amp; House ID Name Badge</strong>, generates their direct redirect link (
                      <code className="rounded bg-slate-950/60 px-1 py-0.5 text-sky-300">/?house=username</code> — spawns
                      them straight outside their gate), saves their default message to their in-game House Inbox, and
                      exports ready-to-send Instagram photo cards &amp; CSV!
                    </p>
                  </div>

                  {/* Batch Controls & Default Message Template */}
                  <div className="grid gap-4 lg:grid-cols-12">
                    <div className="space-y-3 rounded-xl border border-white/10 bg-slate-950/70 p-4 lg:col-span-5">
                      <div className="flex items-center justify-between text-xs font-extrabold text-amber-300">
                        <span>1. Select Followers</span>
                        <span className="text-[10px] text-slate-400">
                          {batchFilteredTotal.toLocaleString()} matching
                        </span>
                      </div>

                      <div className="flex items-center rounded-lg border border-white/15 bg-slate-900 px-2.5">
                        <Search className="h-3.5 w-3.5 text-slate-400" />
                        <input
                          type="text"
                          value={batchSearch}
                          onChange={(ev) => {
                            setBatchSearch(ev.target.value);
                            setBatchStart(1);
                            setAllFollowersLoaded(false);
                          }}
                          placeholder="Filter follower handle (optional)..."
                          className="w-full bg-transparent px-2 py-2 text-xs text-white placeholder-slate-500 focus:outline-none"
                        />
                      </div>

                      <div className="flex flex-wrap gap-2">
                        <button
                          type="button"
                          disabled={selectAllLoading || batchLoading || batchFilteredTotal === 0}
                          onClick={() => void handleSelectAllFollowers()}
                          className="flex-1 rounded-lg border border-amber-400/40 bg-amber-400/10 px-3 py-2 text-[11px] font-extrabold text-amber-200 hover:bg-amber-400/20 disabled:opacity-50"
                        >
                          {selectAllLoading ? 'Loading every follower…' : `Select All ${batchFilteredTotal.toLocaleString()} Followers`}
                        </button>
                        {allFollowersLoaded && (
                          <button
                            type="button"
                            onClick={() => {
                              setAllFollowersLoaded(false);
                              setAutoStatusNote('Showing the current follower page.');
                            }}
                            className="rounded-lg bg-slate-800 px-3 py-2 text-[11px] font-bold text-slate-200 hover:bg-slate-700"
                          >
                            Clear All
                          </button>
                        )}
                      </div>

                      <div className="grid grid-cols-2 gap-2.5">
                        <div>
                          <label className="text-[10px] font-bold uppercase text-slate-400">Start Follower #</label>
                          <input
                            type="number"
                            min={1}
                            max={Math.max(1, batchFilteredTotal || 99999)}
                            value={batchStart}
                            onChange={(ev) => setBatchStart(Math.max(1, Number(ev.target.value) || 1))}
                            className="mt-1 w-full rounded-lg border border-white/15 bg-slate-900 px-2.5 py-2 text-xs text-white"
                          />
                        </div>
                        <div>
                          <label className="text-[10px] font-bold uppercase text-slate-400">Batch Count</label>
                          <select
                            value={batchSize}
                            onChange={(ev) => setBatchSize(Number(ev.target.value))}
                            className="mt-1 w-full rounded-lg border border-white/15 bg-slate-900 px-2.5 py-2 text-xs text-white"
                          >
                            <option value={5}>5 Followers</option>
                            <option value={10}>10 Followers</option>
                            <option value={20}>20 Followers</option>
                            <option value={30}>30 Followers</option>
                          </select>
                        </div>
                      </div>

                      <div className="flex items-center justify-between gap-2">
                        <button
                          type="button"
                          disabled={batchStart <= 1 || batchLoading}
                          onClick={() => setBatchStart((s) => Math.max(1, s - batchSize))}
                          className="rounded-lg bg-slate-800 px-2.5 py-1.5 text-[11px] font-bold text-slate-200 hover:bg-slate-700 disabled:opacity-40"
                        >
                          ← Previous Batch
                        </button>
                        <button
                          type="button"
                          disabled={batchStart + batchSize > batchFilteredTotal || batchLoading}
                          onClick={() => setBatchStart((s) => s + batchSize)}
                          className="rounded-lg bg-slate-800 px-2.5 py-1.5 text-[11px] font-bold text-slate-200 hover:bg-slate-700 disabled:opacity-40"
                        >
                          Next Batch →
                        </button>
                      </div>

                      <div className="max-h-36 space-y-1 overflow-y-auto rounded-lg border border-white/5 bg-slate-900/70 p-2">
                        {batchLoading ? (
                          <div className="py-4 text-center text-[11px] text-slate-400">Loading followers...</div>
                        ) : batchItems.length === 0 ? (
                          <div className="py-4 text-center text-[11px] text-slate-400">No followers in this range.</div>
                        ) : (
                          batchItems.map((it) => (
                            <div
                              key={it.handle}
                              className="flex items-center justify-between rounded px-2 py-1 text-[11px] text-slate-200 odd:bg-slate-950/40"
                            >
                              <span className="truncate font-semibold">
                                <span className="mr-1.5 font-mono text-[10px] text-slate-500">#{it.index}</span>@
                                {it.handle}
                              </span>
                              <span className="font-mono text-[10px] text-amber-300">{it.houseId}</span>
                            </div>
                          ))
                        )}
                      </div>
                    </div>

                    <div className="space-y-3 rounded-xl border border-white/10 bg-slate-950/70 p-4 lg:col-span-7">
                      <div className="text-xs font-extrabold text-amber-300">
                        2. Default House Message &amp; Automation Runner
                      </div>

                      <div>
                        <label className="text-[10px] font-bold uppercase text-slate-400">Default Title</label>
                        <input
                          type="text"
                          value={autoTitle}
                          onChange={(ev) => setAutoTitle(ev.target.value)}
                          className="mt-1 w-full rounded-lg border border-white/15 bg-slate-900 px-3 py-2 text-xs text-white focus:border-amber-400 focus:outline-none"
                        />
                      </div>

                      <div>
                        <div className="flex items-center justify-between text-[10px] font-bold uppercase text-slate-400">
                          <span>Default Message Sent With Each House Photo &amp; Link</span>
                          <span className="font-mono text-amber-300/80">
                            {'{{username}}'} {'{{house_id}}'} {'{{house_link}}'}
                          </span>
                        </div>
                        <textarea
                          rows={3}
                          value={autoTemplate}
                          onChange={(ev) => setAutoTemplate(ev.target.value)}
                          className="mt-1 w-full rounded-lg border border-white/15 bg-slate-900 px-3 py-2 text-xs text-white focus:border-amber-400 focus:outline-none"
                        />
                      </div>

                      <label className="flex cursor-pointer items-center gap-2 rounded-lg border border-white/10 bg-slate-900/80 px-3 py-2 text-xs text-slate-200">
                        <input
                          type="checkbox"
                          checked={autoSendInbox}
                          onChange={(ev) => setAutoSendInbox(ev.target.checked)}
                          className="accent-amber-400"
                        />
                        Auto-deliver default house message + link to each follower&apos;s in-game House Inbox
                      </label>

                      <div className="flex flex-wrap gap-2">
                        {!autoRunning ? (
                          <button
                            type="button"
                            disabled={batchItems.length === 0 || !onCaptureHousePhoto}
                            onClick={() => void handleRunAutoBatch()}
                            className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-amber-400 px-4 py-2.5 text-xs font-black text-slate-950 hover:bg-amber-300 disabled:opacity-50"
                          >
                            <Play className="h-4 w-4" />
                            Auto-Capture {batchItems.length} Front-Side House Photos &amp; Links
                          </button>
                        ) : (
                          <button
                            type="button"
                            onClick={() => {
                              stopAutoRef.current = true;
                            }}
                            className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-rose-500 px-4 py-2.5 text-xs font-black text-white hover:bg-rose-400"
                          >
                            <Square className="h-4 w-4" />
                            Stop Batch ({autoProgress.done}/{autoProgress.total})
                          </button>
                        )}
                      </div>

                      {autoRunning && (
                        <div className="space-y-1.5 rounded-lg border border-amber-400/30 bg-slate-900 p-2.5">
                          <div className="flex items-center justify-between text-[11px] font-bold text-amber-200">
                            <span>Capturing front-side photo for @{autoProgress.currentHandle}...</span>
                            <span>
                              {autoProgress.done} / {autoProgress.total}
                            </span>
                          </div>
                          <div className="h-2 w-full overflow-hidden rounded-full bg-slate-800">
                            <div
                              className="h-full bg-amber-400 transition-all"
                              style={{
                                width: `${autoProgress.total ? Math.round((autoProgress.done / autoProgress.total) * 100) : 0}%`,
                              }}
                            />
                          </div>
                        </div>
                      )}

                      {autoStatusNote && (
                        <div className="rounded-lg border border-emerald-400/35 bg-emerald-500/15 px-3 py-2 text-xs text-emerald-200">
                          {autoStatusNote}
                        </div>
                      )}

                      <p className="text-[10px] leading-relaxed text-slate-400">
                        Note: Instagram&apos;s official API does not permit unsolicited bulk DMs from web apps. This
                        automation handles 100% of front-side photo capture, name badge stamping, direct house redirect
                        links, in-game inbox delivery, and 1-tap Instagram Share / Copy / CSV export.
                      </p>
                    </div>
                  </div>

                  {/* Generated Front-Side House Photo Cards Gallery */}
                  {autoCards.length > 0 && (
                    <div className="space-y-3 rounded-xl border border-white/10 bg-slate-950/70 p-4">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="text-xs font-black text-amber-300">
                          Generated Front-Side House Cards ({autoCards.length})
                        </div>
                        <div className="flex flex-wrap gap-2">
                          <button
                            type="button"
                            onClick={handleExportOutreachCsv}
                            className="flex items-center gap-1.5 rounded-lg bg-emerald-500 px-3 py-1.5 text-[11px] font-extrabold text-slate-950 hover:bg-emerald-400"
                          >
                            <FileSpreadsheet className="h-3.5 w-3.5" />
                            Export Outreach CSV (Links + Messages)
                          </button>
                          <button
                            type="button"
                            onClick={() => void handleDownloadAllPhotos()}
                            className="flex items-center gap-1.5 rounded-lg bg-sky-400 px-3 py-1.5 text-[11px] font-extrabold text-slate-950 hover:bg-sky-300"
                          >
                            <Download className="h-3.5 w-3.5" />
                            Download All Photos ({autoCards.filter((c) => c.dataUrl).length})
                          </button>
                        </div>
                      </div>

                      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                        {autoCards.map((card) => (
                          <div
                            key={card.handle}
                            className="overflow-hidden rounded-xl border border-white/10 bg-slate-900 flex flex-col"
                          >
                            {card.dataUrl ? (
                              <img
                                src={card.dataUrl}
                                alt={`Front view of @${card.handle}'s house`}
                                className="aspect-video w-full object-cover bg-slate-950"
                              />
                            ) : (
                              <div className="flex aspect-video w-full items-center justify-center bg-slate-950 text-xs text-slate-500">
                                Preview unavailable
                              </div>
                            )}
                            <div className="flex flex-1 flex-col justify-between p-3 space-y-2">
                              <div>
                                <div className="flex items-center justify-between gap-1">
                                  <span className="truncate text-xs font-black text-white">@{card.handle}</span>
                                  <span className="font-mono text-[10px] font-bold text-amber-300">{card.houseId}</span>
                                </div>
                                <div className="mt-0.5 truncate text-[10px] text-sky-300">{card.houseLink}</div>
                                <p className="mt-1 line-clamp-2 text-[10px] text-slate-400">{card.defaultMessage}</p>
                              </div>

                              <div className="grid grid-cols-2 gap-1.5 pt-1">
                                <button
                                  type="button"
                                  disabled={!card.dataUrl}
                                  onClick={() =>
                                    triggerDataUrlDownload(card.dataUrl, `sheru-house-${card.handle}.jpg`)
                                  }
                                  className="flex items-center justify-center gap-1 rounded-lg bg-slate-800 px-2 py-1.5 text-[10px] font-bold text-slate-100 hover:bg-slate-700 disabled:opacity-40"
                                >
                                  <Download className="h-3 w-3" /> Photo
                                </button>
                                <button
                                  type="button"
                                  onClick={() => void handleCopyCardMessage(card)}
                                  className="flex items-center justify-center gap-1 rounded-lg bg-slate-800 px-2 py-1.5 text-[10px] font-bold text-sky-300 hover:bg-slate-700"
                                >
                                  {copiedCardHandle === card.handle ? (
                                    <Check className="h-3 w-3 text-emerald-400" />
                                  ) : (
                                    <Copy className="h-3 w-3" />
                                  )}
                                  {copiedCardHandle === card.handle ? 'Copied!' : 'Copy Msg'}
                                </button>
                                <button
                                  type="button"
                                  onClick={() => void handleShareCard(card)}
                                  className="flex items-center justify-center gap-1 rounded-lg bg-amber-400/20 px-2 py-1.5 text-[10px] font-bold text-amber-200 hover:bg-amber-400/30"
                                >
                                  <Share2 className="h-3 w-3" /> Share IG
                                </button>
                                <button
                                  type="button"
                                  onClick={() => onPreviewHouse?.(card.handle)}
                                  className="flex items-center justify-center gap-1 rounded-lg bg-emerald-500/20 px-2 py-1.5 text-[10px] font-bold text-emerald-200 hover:bg-emerald-500/30"
                                >
                                  <ExternalLink className="h-3 w-3" /> Visit 3D
                                </button>
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              )}

              {/* TAB 2: FOLLOWER CUSTOM HOUSE MESSAGES STUDIO */}
              {adminTab === 'messages' && (
                <div className="grid gap-4 lg:grid-cols-12">
                  {/* Left: Target Follower Picker */}
                  <div className="space-y-3 lg:col-span-5">
                    <div className="rounded-xl border border-white/10 bg-slate-950/70 p-3.5 space-y-2.5">
                      <div className="flex items-center justify-between text-xs font-extrabold text-amber-300">
                        <span className="flex items-center gap-1.5">
                          <Users className="h-3.5 w-3.5" /> Select Follower(s)
                        </span>
                        <span className="text-[10px] text-slate-400">{totalFollowers.toLocaleString()} Total</span>
                      </div>

                      <label className="flex cursor-pointer items-center gap-2 rounded-lg border border-amber-400/30 bg-amber-500/10 px-3 py-2 text-xs font-bold text-amber-200">
                        <input
                          type="checkbox"
                          checked={broadcastAll}
                          onChange={(ev) => {
                            setBroadcastAll(ev.target.checked);
                            if (ev.target.checked) setSelectedHandles([]);
                          }}
                          className="accent-amber-400"
                        />
                        Broadcast to ALL Village Followers
                      </label>

                      {!broadcastAll && (
                        <>
                          <div className="flex items-center rounded-lg border border-white/15 bg-slate-900 px-2.5">
                            <Search className="h-3.5 w-3.5 text-slate-400" />
                            <input
                              type="text"
                              value={followerQuery}
                              onChange={(ev) => setFollowerQuery(ev.target.value)}
                              placeholder="Search Instagram handle..."
                              className="w-full bg-transparent px-2 py-2 text-xs text-white placeholder-slate-500 focus:outline-none"
                            />
                          </div>

                          {selectedHandles.length > 0 && (
                            <div className="flex flex-wrap gap-1">
                              {selectedHandles.map((h) => (
                                <button
                                  key={h}
                                  type="button"
                                  onClick={() => toggleFollowerSelection(h)}
                                  className="inline-flex items-center gap-1 rounded bg-amber-400/20 px-2 py-0.5 text-[10px] font-bold text-amber-200"
                                >
                                  @{h} <X className="h-2.5 w-2.5" />
                                </button>
                              ))}
                            </div>
                          )}

                          <div className="max-h-52 space-y-1 overflow-y-auto">
                            {followerMatches.map((f) => {
                              const picked = selectedHandles.includes(f.handle);
                              return (
                                <button
                                  key={f.handle}
                                  type="button"
                                  onClick={() => toggleFollowerSelection(f.handle)}
                                  className={`flex w-full items-center justify-between rounded-lg border px-2.5 py-1.5 text-left text-xs transition ${
                                    picked
                                      ? 'border-amber-400 bg-amber-400/20 text-white'
                                      : 'border-white/5 bg-slate-900 text-slate-200 hover:border-white/20'
                                  }`}
                                >
                                  <span className="truncate font-bold">@{f.handle}</span>
                                  <span className="font-mono text-[10px] text-amber-300">{f.houseId}</span>
                                </button>
                              );
                            })}
                          </div>
                        </>
                      )}
                    </div>

                    {/* Sent History */}
                    <div className="rounded-xl border border-white/10 bg-slate-950/70 p-3.5">
                      <div className="mb-2 text-xs font-extrabold text-slate-200">
                        Sent House Messages ({sentMessages.length})
                      </div>
                      <div className="max-h-60 space-y-2 overflow-y-auto">
                        {sentMessages.length === 0 ? (
                          <p className="text-[11px] text-slate-400">No messages sent yet.</p>
                        ) : (
                          sentMessages.map((m) => (
                            <div
                              key={m.id}
                              className="rounded-lg border border-white/10 bg-slate-900 p-2.5 text-[11px]"
                            >
                              <div className="flex items-center justify-between gap-2">
                                <span className="font-extrabold text-amber-300">
                                  {m.targetHandle === '__ALL__' ? '📢 ALL CITIZENS' : `@${m.targetHandle}`}
                                </span>
                                <span
                                  className={`rounded px-1.5 py-0.5 text-[9px] font-bold ${
                                    m.isRead
                                      ? 'bg-emerald-500/20 text-emerald-300'
                                      : 'bg-slate-800 text-slate-400'
                                  }`}
                                >
                                  {m.targetHandle === '__ALL__' ? 'Broadcast' : m.isRead ? 'Read' : 'Delivered'}
                                </span>
                              </div>
                              <div className="mt-0.5 font-bold text-white">{m.title}</div>
                              <p className="mt-0.5 line-clamp-2 text-slate-400">{m.message}</p>
                              <div className="mt-2 flex items-center justify-between">
                                <button
                                  type="button"
                                  onClick={() => void handleCopyIgText(m)}
                                  className="inline-flex items-center gap-1 rounded bg-slate-800 px-2 py-1 text-[10px] font-bold text-sky-300 hover:bg-slate-700"
                                >
                                  {copiedId === m.id ? (
                                    <Check className="h-3 w-3 text-emerald-400" />
                                  ) : (
                                    <Copy className="h-3 w-3" />
                                  )}
                                  {copiedId === m.id ? 'Copied for IG' : 'Copy for IG DM'}
                                </button>
                                <button
                                  type="button"
                                  onClick={() => void handleDeleteMessage(m.id)}
                                  className="rounded bg-rose-500/15 p-1 text-rose-300 hover:bg-rose-500/30"
                                  title="Delete message"
                                >
                                  <Trash2 className="h-3 w-3" />
                                </button>
                              </div>
                            </div>
                          ))
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Right: Message Composer & Live Template Preview */}
                  <form onSubmit={handleSendCustomMessage} className="space-y-3 lg:col-span-7">
                    <div className="rounded-xl border border-white/10 bg-slate-950/70 p-4 space-y-3">
                      <div className="text-xs font-extrabold text-amber-300">Quick House Templates</div>
                      <div className="flex flex-wrap gap-1.5">
                        {MESSAGE_TEMPLATES.map((tpl) => (
                          <button
                            key={tpl.id}
                            type="button"
                            onClick={() => applyTemplate(tpl)}
                            className="rounded-lg border border-white/15 bg-slate-900 px-2.5 py-1 text-[11px] font-bold text-slate-200 hover:border-amber-400/50 hover:text-amber-300"
                          >
                            {tpl.label}
                          </button>
                        ))}
                      </div>

                      <div className="grid gap-2.5 sm:grid-cols-3">
                        <div className="sm:col-span-2">
                          <label className="text-[10px] font-bold uppercase text-slate-400">Message Title</label>
                          <input
                            type="text"
                            maxLength={100}
                            value={msgTitle}
                            onChange={(ev) => setMsgTitle(ev.target.value)}
                            className="mt-1 w-full rounded-lg border border-white/15 bg-slate-900 px-3 py-2 text-xs text-white focus:border-amber-400 focus:outline-none"
                          />
                        </div>
                        <div>
                          <label className="text-[10px] font-bold uppercase text-slate-400">Badge Style</label>
                          <select
                            value={msgBadge}
                            onChange={(ev) => setMsgBadge(ev.target.value)}
                            className="mt-1 w-full rounded-lg border border-white/15 bg-slate-900 px-2.5 py-2 text-xs text-white"
                          >
                            <option value="welcome">Welcome</option>
                            <option value="featured">Featured</option>
                            <option value="vip">VIP</option>
                            <option value="upgrade">Upgrade</option>
                            <option value="event">Event</option>
                          </select>
                        </div>
                      </div>

                      <div>
                        <div className="flex items-center justify-between text-[10px] font-bold uppercase text-slate-400">
                          <span>Customized Message Body</span>
                          <span className="font-mono text-amber-300/80">
                            Vars: {'{{username}}'} {'{{house_id}}'} {'{{house_link}}'}
                          </span>
                        </div>
                        <textarea
                          rows={4}
                          maxLength={600}
                          value={msgBody}
                          onChange={(ev) => setMsgBody(ev.target.value)}
                          className="mt-1 w-full rounded-lg border border-white/15 bg-slate-900 px-3 py-2 text-xs text-white focus:border-amber-400 focus:outline-none"
                        />
                      </div>

                      <div className="grid gap-2.5 sm:grid-cols-2">
                        <div>
                          <label className="text-[10px] font-bold uppercase text-slate-400">
                            House Plaque Note (Shown Inside House)
                          </label>
                          <input
                            type="text"
                            maxLength={140}
                            value={msgHouseNote}
                            onChange={(ev) => setMsgHouseNote(ev.target.value)}
                            placeholder="Optional special house plaque message..."
                            className="mt-1 w-full rounded-lg border border-white/15 bg-slate-900 px-3 py-2 text-xs text-white focus:border-amber-400 focus:outline-none"
                          />
                        </div>
                        <div>
                          <label className="text-[10px] font-bold uppercase text-slate-400">Action Button Label</label>
                          <input
                            type="text"
                            maxLength={40}
                            value={msgCta}
                            onChange={(ev) => setMsgCta(ev.target.value)}
                            className="mt-1 w-full rounded-lg border border-white/15 bg-slate-900 px-3 py-2 text-xs text-white focus:border-amber-400 focus:outline-none"
                          />
                        </div>
                      </div>

                      {/* Live Preview */}
                      <div className="rounded-lg border border-amber-400/30 bg-amber-500/10 p-3 text-xs">
                        <div className="text-[10px] font-extrabold uppercase text-amber-300">
                          Live Preview for @{previewHandle} ({previewHouseId})
                        </div>
                        <div className="mt-1 font-bold text-white">{msgTitle}</div>
                        <p className="mt-0.5 whitespace-pre-wrap text-[11px] text-amber-100/90">
                          {previewExpandedMessage}
                        </p>
                      </div>

                      {msgFeedback && (
                        <div className="rounded-lg border border-emerald-400/35 bg-emerald-500/15 px-3 py-2 text-xs text-emerald-200">
                          {msgFeedback}
                        </div>
                      )}

                      <button
                        type="submit"
                        disabled={sendingMsg}
                        className="flex w-full items-center justify-center gap-2 rounded-xl bg-amber-400 px-4 py-2.5 text-xs font-extrabold text-slate-950 hover:bg-amber-300 disabled:opacity-60"
                      >
                        <Send className="h-4 w-4" />
                        {sendingMsg
                          ? 'Delivering Custom Message...'
                          : broadcastAll
                            ? 'Send Village-Wide House Message'
                            : selectedHandles.length > 1
                              ? `Send Personalized Messages to ${selectedHandles.length} Followers`
                              : 'Send Custom House Message'}
                      </button>
                    </div>
                  </form>
                </div>
              )}

              {/* TAB 3: MULTI-FILE FOLLOWERS JSON UPLOAD */}
              {adminTab === 'upload' && (
                <div className="mx-auto max-w-md space-y-3 py-2">
                  <label className="flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed border-amber-400/40 bg-slate-950/60 px-4 py-6 text-center transition hover:border-amber-300 hover:bg-slate-950">
                    <FolderUp className="h-7 w-7 text-amber-300" />
                    <span className="mt-2 text-xs font-bold text-white">
                      {selectedFiles.length > 0
                        ? `${selectedFiles.length} file${selectedFiles.length === 1 ? '' : 's'} selected · Add more JSON files`
                        : 'Choose followers_1.json, followers_2.json, ... (1 or multiple files)'}
                    </span>
                    <span className="mt-1 text-[11px] text-slate-400">
                      {selectedFiles.length > 0
                        ? `${mergedUploadPreview.uniqueCount.toLocaleString()} unique followers combined (${(mergedUploadPreview.totalSizeBytes / 1024).toFixed(0)} KB)`
                        : 'Select multiple Instagram export files at once — automatically merges, deduplicates & preserves dates'}
                    </span>
                    <input
                      type="file"
                      accept=".json,application/json"
                      multiple
                      onChange={handleFileChange}
                      className="hidden"
                    />
                  </label>

                  {selectedFiles.length > 0 && (
                    <div className="space-y-1.5 rounded-xl border border-white/10 bg-slate-950/75 p-2.5">
                      <div className="flex items-center justify-between text-[11px]">
                        <span className="font-bold text-amber-300">
                          Combined: {mergedUploadPreview.uniqueCount.toLocaleString()} unique followers
                        </span>
                        <button
                          type="button"
                          onClick={() => {
                            setSelectedFiles([]);
                            setFileError('');
                            setUploadResult(null);
                          }}
                          className="text-[10px] font-bold text-slate-400 hover:text-rose-300"
                        >
                          Clear all
                        </button>
                      </div>
                      <div className="max-h-36 space-y-1 overflow-y-auto pr-1">
                        {selectedFiles.map((f) => (
                          <div
                            key={f.name}
                            className="flex items-center justify-between gap-2 rounded-lg border border-white/10 bg-slate-900/90 px-2.5 py-1.5 text-[11px]"
                          >
                            <div className="min-w-0">
                              <div className="truncate font-bold text-white">{f.name}</div>
                              <div className="text-[10px] text-slate-400">
                                {f.previewCount.toLocaleString()} followers · {(f.sizeBytes / 1024).toFixed(0)} KB
                              </div>
                            </div>
                            <button
                              type="button"
                              onClick={() => removeSelectedFile(f.name)}
                              className="shrink-0 rounded-md border border-white/10 px-1.5 py-0.5 text-[10px] font-bold text-slate-300 hover:border-rose-400/50 hover:text-rose-300"
                            >
                              Remove
                            </button>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {fileError && (
                    <p className="rounded-lg border border-rose-400/30 bg-rose-500/15 px-3 py-2 text-xs text-rose-200">
                      {fileError}
                    </p>
                  )}

                  {uploadResult?.ok && (
                    <div className="space-y-1.5 rounded-xl border border-emerald-400/35 bg-emerald-500/15 p-3 text-xs text-emerald-100">
                      <div className="flex items-center gap-1.5 font-extrabold text-emerald-300">
                        <CheckCircle2 className="h-4 w-4 shrink-0" />
                        Rebuilt {uploadResult.count?.toLocaleString()} Houses
                        {uploadResult.filesCount && uploadResult.filesCount > 1
                          ? ` (from ${uploadResult.filesCount} files)`
                          : ''}
                        !
                      </div>
                      {uploadResult.earliestDate && uploadResult.latestDate && (
                        <p className="text-[11px] text-emerald-100/90">
                          Follow dates: {uploadResult.earliestDate} – {uploadResult.latestDate}
                        </p>
                      )}
                      {uploadResult.githubNote && <p className="text-[11px] text-amber-200">{uploadResult.githubNote}</p>}
                    </div>
                  )}

                  <button
                    type="button"
                    disabled={selectedFiles.length === 0 || uploading}
                    onClick={handleUploadSubmit}
                    className="flex w-full items-center justify-center gap-2 rounded-xl bg-amber-400 px-4 py-2.5 text-sm font-extrabold text-slate-950 transition hover:bg-amber-300 disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    {uploading ? (
                      <>
                        <RefreshCw className="h-4 w-4 animate-spin" />
                        Merging &amp; Rebuilding...
                      </>
                    ) : selectedFiles.length > 1 ? (
                      `Merge ${selectedFiles.length} Files & Rebuild Village`
                    ) : (
                      'Upload & Rebuild Village'
                    )}
                  </button>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

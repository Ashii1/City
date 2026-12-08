/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import {useEffect, useRef, useState} from 'react';
import type {ChangeEvent, FormEvent} from 'react';
import {CheckCircle2, FolderUp, Lock, LogOut, RefreshCw, ShieldCheck, X} from 'lucide-react';
import bundledFollowers from 'virtual:followers-json';
import SocialHub from './components/SocialHub';

interface AdminStatus {
  mode: 'env' | 'claimed' | 'needs_setup' | 'vercel_needs_env';
  authenticated: boolean;
  githubConfigured: boolean;
}

interface UploadResult {
  ok: boolean;
  count?: number;
  earliestDate?: string;
  latestDate?: string;
  localSaved?: boolean;
  githubSynced?: boolean;
  commitSha?: string;
  githubNote?: string;
  error?: string;
}

async function parseJsonResponse<T>(res: Response): Promise<{data: T | null; fallbackError: string}> {
  const text = await res.text();
  try {
    return {data: JSON.parse(text) as T, fallbackError: ''};
  } catch {
    if (res.status === 413) {
      return {data: null, fallbackError: 'JSON file is too large for the server upload limit (max ~4.5 MB on Vercel).'};
    }
    if (res.status === 404) {
      return {data: null, fallbackError: 'Upload API endpoint was not found on this deployment. Please redeploy the latest code.'};
    }
    return {
      data: null,
      fallbackError: `Server returned an unexpected response (HTTP ${res.status}).`,
    };
  }
}

interface SelectedFileState {
  name: string;
  sizeBytes: number;
  rawText: string;
  parsedJson: unknown;
  previewCount: number;
}

function countFollowersPreview(data: unknown): number {
  if (!data) return 0;
  let list: unknown[] | null = null;
  if (Array.isArray(data)) {
    list = data;
  } else if (typeof data === 'object' && data !== null) {
    const obj = data as Record<string, unknown>;
    if (Array.isArray(obj.relationships_followers)) list = obj.relationships_followers;
    else if (Array.isArray(obj.followers)) list = obj.followers;
    else if (Array.isArray(obj.items)) list = obj.items;
    else if (Array.isArray(obj.data)) list = obj.data;
  }
  if (!list) return 0;
  const seen = new Set<string>();
  for (const item of list) {
    if (!item) continue;
    if (Array.isArray(item)) {
      const h = String(item[0] || '').trim().replace(/^@+/, '').toLowerCase();
      if (h && h !== 'sheru_team__') seen.add(h);
    } else if (typeof item === 'string') {
      const h = item.trim().replace(/^@+/, '').toLowerCase();
      if (h && h !== 'sheru_team__') seen.add(h);
    } else if (typeof item === 'object') {
      const rec = item as Record<string, unknown>;
      if (Array.isArray(rec.string_list_data)) {
        for (const sld of rec.string_list_data) {
          if (!sld || typeof sld !== 'object') continue;
          const s = sld as Record<string, unknown>;
          const h = String(s.value || rec.title || '').trim().replace(/^@+/, '').toLowerCase();
          if (h && h !== 'sheru_team__') seen.add(h);
        }
      } else {
        const h = String(rec.handle || rec.username || rec.value || rec.title || '')
          .trim()
          .replace(/^@+/, '')
          .toLowerCase();
        if (h && h !== 'sheru_team__') seen.add(h);
      }
    }
  }
  return seen.size;
}

export default function App() {
  const iframeRef = useRef<HTMLIFrameElement | null>(null);
  const liveFollowersRef = useRef<unknown>(null);

  const [uploadOpen, setUploadOpen] = useState(false);
  const [adminToken, setAdminToken] = useState('');
  const [adminStatus, setAdminStatus] = useState<AdminStatus | null>(null);
  const [statusLoading, setStatusLoading] = useState(false);

  const [passwordInput, setPasswordInput] = useState('');
  const [authBusy, setAuthBusy] = useState(false);
  const [authError, setAuthError] = useState('');

  const [selectedFile, setSelectedFile] = useState<SelectedFileState | null>(null);
  const [fileError, setFileError] = useState('');
  const [uploading, setUploading] = useState(false);
  const [uploadResult, setUploadResult] = useState<UploadResult | null>(null);

  const search = typeof window !== 'undefined' ? window.location.search : '';
  const src = `/assets/aistudio/Sheru_Bhai_Village_3D_6753_Followers_bc7c5266.html${search}`;

  const sendFollowersToIframe = (data: unknown, isLive: boolean, replaceAll = false) => {
    const win = iframeRef.current?.contentWindow;
    if (!win || !data) return;
    win.postMessage(
      {
        type: 'SHERU_FOLLOWERS_DATA',
        data,
        isLive,
        replaceAll,
      },
      window.location.origin,
    );
  };

  const fetchAdminStatus = async (tokenOverride?: string) => {
    setStatusLoading(true);
    try {
      const activeToken = tokenOverride !== undefined ? tokenOverride : adminToken;
      const headers: Record<string, string> = {};
      if (activeToken) {
        headers.Authorization = `Bearer ${activeToken}`;
      }
      const res = await fetch('/api/admin/status', {cache: 'no-store', headers});
      const {data, fallbackError} = await parseJsonResponse<AdminStatus>(res);
      if (res.ok && data) {
        setAdminStatus(data);
        if (!data.authenticated && activeToken) {
          setAdminToken('');
        }
      } else {
        setAuthError(fallbackError || `Admin status check failed (HTTP ${res.status}).`);
      }
    } catch {
      setAuthError('Could not reach server. Please check your connection or deployment.');
    } finally {
      setStatusLoading(false);
    }
  };

  useEffect(() => {
    let cancelled = false;

    const loadLiveJson = async () => {
      try {
        const res = await fetch('/followers_1.json', {cache: 'no-store'});
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const data = await res.json();
        if (!cancelled && data) {
          liveFollowersRef.current = data;
          sendFollowersToIframe(data, true, false);
        }
      } catch {
        if (!cancelled && bundledFollowers.length > 0) {
          sendFollowersToIframe(bundledFollowers, false, false);
        }
      }
    };

    const handleMessage = (ev: MessageEvent) => {
      if (ev.origin !== window.location.origin) return;
      if (!ev.data || typeof ev.data !== 'object') return;
      if (ev.data.type === 'SHERU_REQUEST_FOLLOWERS') {
        if (liveFollowersRef.current) {
          sendFollowersToIframe(liveFollowersRef.current, true, false);
        } else if (bundledFollowers.length > 0) {
          sendFollowersToIframe(bundledFollowers, false, false);
        }
      } else if (ev.data.type === 'SHERU_OPEN_UPLOAD_MODAL') {
        setUploadOpen(true);
        setUploadResult(null);
        setFileError('');
        setAuthError('');
      }
    };

    window.addEventListener('message', handleMessage);
    loadLiveJson();

    return () => {
      cancelled = true;
      window.removeEventListener('message', handleMessage);
    };
  }, []);

  useEffect(() => {
    if (uploadOpen) {
      fetchAdminStatus();
    }
  }, [uploadOpen]);

  const handleIframeLoad = () => {
    if (liveFollowersRef.current) {
      sendFollowersToIframe(liveFollowersRef.current, true, false);
    } else if (bundledFollowers.length > 0) {
      sendFollowersToIframe(bundledFollowers, false, false);
    }
  };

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
    } catch {
      setAuthError('Could not reach server. Please try again.');
    } finally {
      setAuthBusy(false);
    }
  };

  const handleLogout = async () => {
    if (adminToken) {
      try {
        await fetch('/api/admin/logout', {
          method: 'POST',
          headers: {Authorization: `Bearer ${adminToken}`},
        });
      } catch {
        // Best-effort revoke
      }
    }
    setAdminToken('');
    setSelectedFile(null);
    setUploadResult(null);
    await fetchAdminStatus('');
  };

  const handleFileChange = (ev: ChangeEvent<HTMLInputElement>) => {
    setFileError('');
    setUploadResult(null);
    const file = ev.target.files?.[0];
    ev.target.value = '';
    if (!file) return;

    if (file.size > 14 * 1024 * 1024) {
      setFileError('File is too large (max 14 MB).');
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      const rawText = String(reader.result || '');
      try {
        const parsedJson = JSON.parse(rawText);
        const previewCount = countFollowersPreview(parsedJson);
        if (previewCount === 0) {
          setFileError('No Instagram follower usernames found in this JSON file.');
          setSelectedFile(null);
          return;
        }
        setSelectedFile({
          name: file.name,
          sizeBytes: file.size,
          rawText,
          parsedJson,
          previewCount,
        });
      } catch {
        setFileError('Invalid JSON file. Please select a valid Instagram export.');
        setSelectedFile(null);
      }
    };
    reader.readAsText(file);
  };

  const handleUploadSubmit = async () => {
    if (!selectedFile || !adminToken) return;
    setUploading(true);
    setFileError('');
    setUploadResult(null);
    try {
      // Compact JSON if pretty-printed text is large so it stays safely within serverless body limits
      const rawJsonPayload =
        selectedFile.rawText.length > 3_800_000
          ? JSON.stringify(selectedFile.parsedJson)
          : selectedFile.rawText;

      const res = await fetch('/api/followers/upload', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${adminToken}`,
        },
        body: JSON.stringify({rawJsonText: rawJsonPayload}),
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

      liveFollowersRef.current = selectedFile.parsedJson;
      sendFollowersToIframe(selectedFile.parsedJson, true, true);
      setUploadResult(data);
    } catch {
      setFileError('Network error while uploading file.');
    } finally {
      setUploading(false);
    }
  };

  const isAuthenticated = Boolean(adminToken && adminStatus?.authenticated);

  return (
    <main className="fixed inset-0 w-screen h-screen overflow-hidden bg-[#081226]">
      <iframe
        ref={iframeRef}
        title="Sheru City 3D"
        src={src}
        onLoad={handleIframeLoad}
        className="block w-full h-full border-0"
        allow="fullscreen"
      />

      <SocialHub iframeRef={iframeRef} />

      {uploadOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 p-4 backdrop-blur-sm">
          <div className="w-full max-w-md rounded-2xl border border-amber-400/35 bg-slate-900/95 p-5 text-slate-100 shadow-2xl">
            <div className="flex items-start justify-between gap-3">
              <div>
                <h2 className="flex items-center gap-2 text-base font-extrabold text-amber-300">
                  <FolderUp className="h-5 w-5" />
                  Upload Followers
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setUploadOpen(false)}
                className="rounded-lg bg-slate-800 p-1.5 text-slate-300 hover:bg-slate-700 hover:text-white"
                aria-label="Close upload dialog"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {statusLoading && !adminStatus ? (
              <div className="mt-5 flex items-center justify-center gap-2 py-6 text-xs text-slate-300">
                <RefreshCw className="h-4 w-4 animate-spin text-amber-300" />
                Loading...
              </div>
            ) : !isAuthenticated ? (
              <form onSubmit={handleAdminAuthSubmit} className="mt-4 space-y-3">
                <div className="rounded-xl border border-white/10 bg-slate-950/60 p-3 text-xs text-slate-300">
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
                      ? 'Create an admin password to protect uploading new follower lists.'
                      : adminStatus?.mode === 'vercel_needs_env'
                        ? 'Add ADMIN_PASSCODE in your Vercel Project Settings -> Environment Variables and redeploy.'
                        : 'Enter your admin password to upload a new followers list.'}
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
                      : 'Unlock Upload'}
                </button>
              </form>
            ) : (
              <div className="mt-4 space-y-3">
                <div className="flex items-center justify-between rounded-xl border border-emerald-400/30 bg-emerald-500/10 px-3 py-2 text-xs">
                  <span className="flex items-center gap-1.5 font-bold text-emerald-300">
                    <ShieldCheck className="h-4 w-4" />
                    Admin Unlocked
                  </span>
                  <button
                    type="button"
                    onClick={handleLogout}
                    className="flex items-center gap-1 text-[11px] font-semibold text-slate-300 hover:text-white"
                  >
                    <LogOut className="h-3.5 w-3.5" />
                    Lock
                  </button>
                </div>

                <label className="flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed border-amber-400/40 bg-slate-950/60 px-4 py-5 text-center transition hover:border-amber-300 hover:bg-slate-950">
                  <FolderUp className="h-7 w-7 text-amber-300" />
                  <span className="mt-2 text-xs font-bold text-white">
                    {selectedFile ? selectedFile.name : 'Choose JSON file'}
                  </span>
                  <span className="mt-1 text-[11px] text-slate-400">
                    {selectedFile
                      ? `${selectedFile.previewCount.toLocaleString()} followers detected (${(selectedFile.sizeBytes / 1024).toFixed(0)} KB)`
                      : 'Rebuilds all follower houses in chronological order'}
                  </span>
                  <input
                    type="file"
                    accept=".json,application/json"
                    onChange={handleFileChange}
                    className="hidden"
                  />
                </label>

                {fileError && (
                  <p className="rounded-lg border border-rose-400/30 bg-rose-500/15 px-3 py-2 text-xs text-rose-200">
                    {fileError}
                  </p>
                )}

                {uploadResult?.ok && (
                  <div className="space-y-1.5 rounded-xl border border-emerald-400/35 bg-emerald-500/15 p-3 text-xs text-emerald-100">
                    <div className="flex items-center gap-1.5 font-extrabold text-emerald-300">
                      <CheckCircle2 className="h-4 w-4 shrink-0" />
                      Rebuilt {uploadResult.count?.toLocaleString()} Houses!
                    </div>
                    {uploadResult.earliestDate && uploadResult.latestDate && (
                      <p className="text-[11px] text-emerald-100/90">
                        Follow dates: {uploadResult.earliestDate} – {uploadResult.latestDate} (+ 5 new sites under construction)
                      </p>
                    )}
                    {uploadResult.githubSynced ? (
                      <p className="text-[11px] text-emerald-200">
                        Saved and synced successfully.
                      </p>
                    ) : uploadResult.githubNote ? (
                      <p className="text-[11px] text-amber-200">
                        {uploadResult.githubNote}
                      </p>
                    ) : null}
                  </div>
                )}

                <button
                  type="button"
                  disabled={!selectedFile || uploading}
                  onClick={handleUploadSubmit}
                  className="flex w-full items-center justify-center gap-2 rounded-xl bg-amber-400 px-4 py-2.5 text-sm font-extrabold text-slate-950 transition hover:bg-amber-300 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {uploading ? (
                    <>
                      <RefreshCw className="h-4 w-4 animate-spin" />
                      Uploading &amp; Rebuilding...
                    </>
                  ) : (
                    'Upload & Rebuild City'
                  )}
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </main>
  );
}

/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import {useCallback, useEffect, useRef, useState} from 'react';
import bundledFollowers from 'virtual:followers-json';
import AdminConsoleModal, {type CapturedHouseShot} from './components/AdminConsoleModal';
import SocialHub from './components/SocialHub';

export default function App() {
  const iframeRef = useRef<HTMLIFrameElement | null>(null);
  const liveFollowersRef = useRef<unknown>(null);
  const pendingShotsRef = useRef<
    Map<
      string,
      {
        resolve: (shot: CapturedHouseShot) => void;
        timer: number;
      }
    >
  >(new Map());
  const [adminOpen, setAdminOpen] = useState(false);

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

  const captureHouseFrontPhoto = useCallback(
    (handle: string, houseId?: string): Promise<CapturedHouseShot> => {
      return new Promise((resolve) => {
        const win = iframeRef.current?.contentWindow;
        const clean = handle.trim().replace(/^@+/, '').toLowerCase();
        const directLink = `${window.location.origin}/?house=${encodeURIComponent(clean)}`;
        if (!win || !clean) {
          resolve({
            handle: clean,
            houseId: houseId || '',
            directLink,
            dataUrl: '',
            villaNumber: 0,
            found: false,
          });
          return;
        }
        const requestId = `shot_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
        const timer = window.setTimeout(() => {
          pendingShotsRef.current.delete(requestId);
          resolve({
            handle: clean,
            houseId: houseId || '',
            directLink,
            dataUrl: '',
            villaNumber: 0,
            found: false,
          });
        }, 9000);
        pendingShotsRef.current.set(requestId, {resolve, timer});
        win.postMessage(
          {
            type: 'SHERU_CAPTURE_HOUSE_SCREENSHOT',
            handle: clean,
            houseId: houseId || '',
            purpose: 'admin_auto',
            requestId,
          },
          window.location.origin,
        );
      });
    },
    [],
  );

  const previewHouseInWorld = useCallback((handle: string) => {
    const win = iframeRef.current?.contentWindow;
    if (!win) return;
    win.postMessage(
      {
        type: 'SHERU_SPAWN_AT_HOUSE',
        handle: handle.trim().replace(/^@+/, '').toLowerCase(),
        hasHouse: true,
      },
      window.location.origin,
    );
    setAdminOpen(false);
  }, []);

  const openAdminConsole = useCallback(() => {
    const win = iframeRef.current?.contentWindow;
    if (win) {
      win.postMessage({type: 'SHERU_CLOSE_IFRAME_OVERLAYS'}, window.location.origin);
    }
    setAdminOpen(true);
  }, []);

  useEffect(() => {
    let cancelled = false;

    const loadLiveJson = async () => {
      try {
        const res = await fetch('/followers_1.json', {cache: 'no-store'});
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const firstData = await res.json();
        const serverMerged = res.headers.get('x-sheru-followers-merged') === 'true';

        let combined: unknown = firstData;
        if (!serverMerged && Array.isArray(firstData)) {
          const mergedList: unknown[] = [...firstData];
          for (let part = 2; part <= 12; part++) {
            try {
              const partRes = await fetch(`/followers_${part}.json`, {cache: 'no-store'});
              if (!partRes.ok) break;
              const ct = partRes.headers.get('content-type') || '';
              if (ct && !ct.includes('json') && !ct.includes('text/plain')) break;
              const partData = await partRes.json();
              if (Array.isArray(partData) && partData.length > 0) {
                mergedList.push(...partData);
              } else {
                break;
              }
            } catch {
              break;
            }
          }
          combined = mergedList;
        }

        if (!cancelled && combined) {
          liveFollowersRef.current = combined;
          sendFollowersToIframe(combined, true, false);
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
      const data = ev.data as Record<string, unknown>;
      if (data.type === 'SHERU_REQUEST_FOLLOWERS') {
        if (liveFollowersRef.current) {
          sendFollowersToIframe(liveFollowersRef.current, true, false);
        } else if (bundledFollowers.length > 0) {
          sendFollowersToIframe(bundledFollowers, false, false);
        }
      } else if (data.type === 'SHERU_OPEN_UPLOAD_MODAL') {
        openAdminConsole();
      } else if (data.type === 'SHERU_IFRAME_OVERLAY_OPENED') {
        setAdminOpen(false);
      } else if (data.type === 'SHERU_HOUSE_SCREENSHOT_READY' && typeof data.requestId === 'string' && data.requestId) {
        const pending = pendingShotsRef.current.get(data.requestId);
        if (pending) {
          window.clearTimeout(pending.timer);
          pendingShotsRef.current.delete(data.requestId);
          pending.resolve({
            handle: String(data.handle || ''),
            houseId: String(data.houseId || ''),
            directLink: String(data.directLink || `${window.location.origin}/?house=${encodeURIComponent(String(data.handle || ''))}`),
            dataUrl: String(data.dataUrl || ''),
            villaNumber: Number(data.villaNumber || 0),
            found: Boolean(data.found),
          });
        }
      }
    };

    window.addEventListener('message', handleMessage);
    loadLiveJson();

    return () => {
      cancelled = true;
      window.removeEventListener('message', handleMessage);
      for (const entry of pendingShotsRef.current.values()) {
        window.clearTimeout(entry.timer);
      }
      pendingShotsRef.current.clear();
    };
  }, [openAdminConsole]);

  const handleIframeLoad = () => {
    if (liveFollowersRef.current) {
      sendFollowersToIframe(liveFollowersRef.current, true, false);
    } else if (bundledFollowers.length > 0) {
      sendFollowersToIframe(bundledFollowers, false, false);
    }
  };

  return (
    <main className="fixed inset-0 w-screen h-[100dvh] overflow-hidden bg-[#081226]">
      <iframe
        ref={iframeRef}
        title="Sheru Village 3D"
        src={src}
        onLoad={handleIframeLoad}
        className="block w-full h-full border-0"
        allow="fullscreen"
      />

      <SocialHub iframeRef={iframeRef} adminOpen={adminOpen} onOpenAdmin={openAdminConsole} />

      <AdminConsoleModal
        open={adminOpen}
        onClose={() => setAdminOpen(false)}
        onCaptureHousePhoto={captureHouseFrontPhoto}
        onPreviewHouse={previewHouseInWorld}
        onFollowersUploaded={(parsedJson) => {
          liveFollowersRef.current = parsedJson;
          sendFollowersToIframe(parsedJson, true, true);
        }}
      />
    </main>
  );
}

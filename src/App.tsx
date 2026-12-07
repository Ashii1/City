/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import {useEffect, useRef} from 'react';
import bundledFollowers from 'virtual:followers-json';

export default function App() {
  const iframeRef = useRef<HTMLIFrameElement | null>(null);
  const liveFollowersRef = useRef<unknown>(null);

  const search = typeof window !== 'undefined' ? window.location.search : '';
  const src = `/assets/aistudio/Sheru_Bhai_Village_3D_6753_Followers_bc7c5266.html${search}`;

  const sendFollowersToIframe = (data: unknown, isLive: boolean) => {
    const win = iframeRef.current?.contentWindow;
    if (!win || !data) return;
    win.postMessage(
      {
        type: 'SHERU_FOLLOWERS_DATA',
        data,
        isLive,
      },
      window.location.origin,
    );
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
          sendFollowersToIframe(data, true);
        }
      } catch {
        if (!cancelled && bundledFollowers.length > 0) {
          sendFollowersToIframe(bundledFollowers, false);
        }
      }
    };

    const handleMessage = (ev: MessageEvent) => {
      if (ev.origin !== window.location.origin) return;
      if (!ev.data || ev.data.type !== 'SHERU_REQUEST_FOLLOWERS') return;
      if (liveFollowersRef.current) {
        sendFollowersToIframe(liveFollowersRef.current, true);
      } else if (bundledFollowers.length > 0) {
        sendFollowersToIframe(bundledFollowers, false);
      }
    };

    window.addEventListener('message', handleMessage);
    loadLiveJson();

    return () => {
      cancelled = true;
      window.removeEventListener('message', handleMessage);
    };
  }, []);

  const handleIframeLoad = () => {
    if (liveFollowersRef.current) {
      sendFollowersToIframe(liveFollowersRef.current, true);
    } else if (bundledFollowers.length > 0) {
      sendFollowersToIframe(bundledFollowers, false);
    }
  };

  return (
    <main className="fixed inset-0 w-screen h-screen overflow-hidden bg-[#081226]">
      <iframe
        ref={iframeRef}
        title="Sheru Bhai Village 3D"
        src={src}
        onLoad={handleIframeLoad}
        className="block w-full h-full border-0"
        allow="fullscreen"
      />
    </main>
  );
}

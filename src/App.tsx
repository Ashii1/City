/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export default function App() {
  const search = typeof window !== 'undefined' ? window.location.search : '';
  const src = `/assets/aistudio/Sheru_Bhai_Village_3D_6753_Followers_bc7c5266.html${search}`;

  return (
    <main className="fixed inset-0 w-screen h-screen overflow-hidden bg-[#081226]">
      <iframe
        title="Sheru Bhai Village 3D"
        src={src}
        className="block w-full h-full border-0"
        allow="fullscreen"
      />
    </main>
  );
}

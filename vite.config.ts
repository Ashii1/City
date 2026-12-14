import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import fs from 'fs';
import path from 'path';
import {defineConfig} from 'vite';

export default defineConfig(() => {
  return {
    plugins: [
      react(),
      tailwindcss(),
      // Reads standalone public/followers_1.json directly from disk so the app
      // always works even behind strict iframe proxies while keeping
      // public/followers_1.json as the single file to replace on GitHub.
      {
        name: 'followers-json-virtual',
        resolveId(id: string) {
          if (id === 'virtual:followers-json') {
            return '\0virtual:followers-json';
          }
          return null;
        },
        load(id: string) {
          if (id !== '\0virtual:followers-json') {
            return null;
          }
          const publicDir = path.resolve(__dirname, 'public');
          const byHandle = new Map<string, number>();
          try {
            if (fs.existsSync(publicDir)) {
              const followerFiles = fs
                .readdirSync(publicDir)
                .filter((name) => /^followers(?:_\d+)?\.json$/i.test(name))
                .sort((a, b) => {
                  const na = Number((a.match(/_(\d+)\.json$/i) || [])[1] || 0);
                  const nb = Number((b.match(/_(\d+)\.json$/i) || [])[1] || 0);
                  if (na !== nb) return na - nb;
                  return a.localeCompare(b);
                });

              const record = (rawH: unknown, rawTs: unknown) => {
                const rawHandle = String(rawH || '')
                  .trim()
                  .replace(/^@+/, '')
                  .replace(/[^a-zA-Z0-9._]/g, '')
                  .toLowerCase();
                if (!rawHandle || rawHandle === 'sheru_team__') return;
                const ts = Number(rawTs) || 0;
                const prev = byHandle.get(rawHandle);
                if (prev === undefined || (ts > 0 && (prev === 0 || ts < prev))) {
                  byHandle.set(rawHandle, ts);
                }
              };

              for (const fname of followerFiles) {
                const jsonPath = path.resolve(publicDir, fname);
                if (!fs.existsSync(jsonPath)) continue;
                const raw = JSON.parse(fs.readFileSync(jsonPath, 'utf8'));
                const list = Array.isArray(raw)
                  ? raw
                  : (raw?.relationships_followers || raw?.followers || raw?.items || raw?.data || []);
                for (const item of list) {
                  if (!item) continue;
                  if (Array.isArray(item.string_list_data)) {
                    for (const sld of item.string_list_data) {
                      const hrefMatch = typeof sld?.href === 'string'
                        ? sld.href.match(/instagram\.com\/(?:_u\/)?([a-zA-Z0-9._]{1,40})\/?/i)
                        : null;
                      record(sld?.value || item.title || hrefMatch?.[1], sld?.timestamp);
                    }
                  } else if (Array.isArray(item)) {
                    record(item[0], item[1]);
                  } else if (typeof item === 'string') {
                    record(item, 0);
                  } else if (typeof item === 'object') {
                    record(
                      item.handle || item.username || item.value || item.title,
                      item.timestamp || item.followedTs || 0,
                    );
                  }
                }
              }
            }
          } catch (err) {
            console.error('[followers-json-virtual] Failed to read public/followers_*.json:', err);
          }
          const tuples: Array<[string, number]> = Array.from(byHandle.entries());
          return `export default ${JSON.stringify(tuples)};`;
        },
      },
      // Copies src/assets into dist/ so root-relative URLs like
      // "/src/assets/images/..." (e.g. generate_image output) still resolve
      // in production builds. Do not remove.
      {
        name: 'copy-unbundled-src-assets',
        apply: 'build',
        closeBundle(error?: Error): void {
          if (error) {
            return;
          }
          const distDir = path.resolve(__dirname, 'dist');
          const srcAssets = path.resolve(__dirname, 'src/assets');
          const distAssets = path.resolve(distDir, 'src/assets');
          if (fs.existsSync(distDir) && fs.existsSync(srcAssets)) {
            fs.cpSync(srcAssets, distAssets, {recursive: true, force: true});
          }
        },
      },
    ],
    resolve: {
      alias: {
        '@': path.resolve(__dirname, '.'),
      },
    },
    server: {
      // HMR is disabled in AI Studio via DISABLE_HMR env var.
      // Do not modify—file watching is disabled to prevent flickering during agent edits.
      hmr: process.env.DISABLE_HMR !== 'true',
      // Disable file watching when DISABLE_HMR is true to save CPU during agent edits.
      watch: process.env.DISABLE_HMR === 'true' ? null : {},
    },
  };
});

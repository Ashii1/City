import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import dotenv from 'dotenv';
import express from 'express';
import type {Request, Response, NextFunction} from 'express';

dotenv.config();

const PORT = Number(process.env.PORT) || 3000;
const ROOT_DIR = process.cwd();
const PUBLIC_DIR = path.resolve(ROOT_DIR, 'public');
const DIST_DIR = path.resolve(ROOT_DIR, 'dist');
const FOLLOWERS_PUBLIC_PATH = path.resolve(PUBLIC_DIR, 'followers_1.json');
const FOLLOWERS_DIST_PATH = path.resolve(DIST_DIR, 'followers_1.json');

const SESSION_TTL_MS = 12 * 60 * 60 * 1000;
const MAX_UPLOAD_BYTES = 14 * 1024 * 1024;
const LOGIN_WINDOW_MS = 15 * 60 * 1000;
const MAX_LOGIN_FAILURES = 10;

interface AdminHashRecord {
  salt: string;
  hashHex: string;
}

interface ParsedFollower {
  handle: string;
  followedTs: number;
}

let claimedAdminHash: AdminHashRecord | null = null;
const activeSessions = new Map<string, number>();
const loginFailures = new Map<string, {count: number; resetAt: number}>();

function getEnvAdminPasscode(): string {
  return String(process.env.ADMIN_PASSCODE || '').trim();
}

function getGithubConfig() {
  const token = String(process.env.GITHUB_TOKEN || '').trim();
  let repo = String(process.env.GITHUB_REPO || 'Ashii1/Sher').trim();
  let branch = String(process.env.GITHUB_BRANCH || 'main').trim();
  let filePath = String(process.env.GITHUB_FILE_PATH || 'public/followers_1.json').trim();

  // Support pasting a full GitHub blob/tree URL in GITHUB_FILE_PATH (e.g. https://github.com/Owner/Repo/blob/main/followers_1.json)
  if (/^https?:\/\//i.test(filePath)) {
    try {
      const parsed = new URL(filePath);
      if (parsed.hostname === 'github.com' || parsed.hostname === 'www.github.com') {
        const parts = parsed.pathname.split('/').filter(Boolean);
        if (parts.length >= 5 && (parts[2] === 'blob' || parts[2] === 'raw')) {
          const urlOwner = parts[0];
          const urlRepo = parts[1];
          const urlBranch = parts[3];
          const urlRelPath = parts.slice(4).join('/');
          if (!repo.includes('/')) {
            repo = `${urlOwner}/${repo || urlRepo}`;
          }
          if (!process.env.GITHUB_BRANCH) {
            branch = urlBranch;
          }
          filePath = urlRelPath;
        }
      }
    } catch {
      // Leave for strict validator below
    }
  }

  // Support pasting a full GitHub repo URL in GITHUB_REPO (e.g. https://github.com/Owner/Repo)
  if (/^https?:\/\//i.test(repo)) {
    try {
      const parsed = new URL(repo);
      if (parsed.hostname === 'github.com' || parsed.hostname === 'www.github.com') {
        const parts = parsed.pathname.split('/').filter(Boolean);
        if (parts.length >= 2) {
          repo = `${parts[0]}/${parts[1].replace(/\.git$/i, '')}`;
        }
      }
    } catch {
      // Leave for strict validator below
    }
  }

  // Fallback owner if only short repo name was provided
  if (repo && !repo.includes('/')) {
    repo = `Ashii1/${repo}`;
  }

  filePath = filePath.replace(/^\/+/, '');
  return {token, repo, branch, filePath};
}

function hashPassword(password: string, saltHex?: string): AdminHashRecord {
  const salt = saltHex || crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(password, salt, 64);
  return {salt, hashHex: derived.toString('hex')};
}

function verifyConstantTimeString(a: string, b: string): boolean {
  const aHash = crypto.createHash('sha256').update(a).digest();
  const bHash = crypto.createHash('sha256').update(b).digest();
  return crypto.timingSafeEqual(aHash, bHash);
}

function verifyAdminPassword(candidate: string): boolean {
  const envPass = getEnvAdminPasscode();
  if (envPass) {
    return verifyConstantTimeString(candidate, envPass);
  }
  if (!claimedAdminHash) {
    return false;
  }
  const derived = crypto.scryptSync(candidate, claimedAdminHash.salt, 64);
  const expected = Buffer.from(claimedAdminHash.hashHex, 'hex');
  if (derived.length !== expected.length) return false;
  return crypto.timingSafeEqual(derived, expected);
}

function createSessionToken(): string {
  const token = crypto.randomBytes(32).toString('hex');
  activeSessions.set(token, Date.now() + SESSION_TTL_MS);
  return token;
}

function extractBearerToken(req: Request): string {
  const auth = req.headers.authorization;
  if (typeof auth !== 'string' || !auth.startsWith('Bearer ')) return '';
  return auth.slice(7).trim();
}

function isTokenValid(token: string): boolean {
  if (!token) return false;
  const expiresAt = activeSessions.get(token);
  if (!expiresAt) return false;
  if (Date.now() > expiresAt) {
    activeSessions.delete(token);
    return false;
  }
  return true;
}

function requireAdmin(req: Request, res: Response, next: NextFunction): void {
  const token = extractBearerToken(req);
  if (!isTokenValid(token)) {
    res.status(401).json({ok: false, error: 'Admin authentication required.'});
    return;
  }
  next();
}

function normalizeHandle(raw: unknown): string {
  return String(raw || '')
    .trim()
    .replace(/^@+/, '')
    .replace(/[^a-zA-Z0-9._]/g, '')
    .toLowerCase();
}

function normalizeTimestamp(raw: unknown): number {
  let n = Number(raw);
  if (!n || !Number.isFinite(n) || n <= 0) return 0;
  if (n > 1e12) n = Math.floor(n / 1000);
  return Math.floor(n);
}

function formatUtcDate(ts: number): string {
  if (!ts) return 'Verified Follower';
  const d = new Date(ts * 1000);
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  return `${months[d.getUTCMonth()]} ${String(d.getUTCDate()).padStart(2, '0')}, ${d.getUTCFullYear()}`;
}

function extractFollowersFromParsed(data: unknown): ParsedFollower[] {
  const rows: ParsedFollower[] = [];
  if (!data) return rows;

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
  if (!list) return rows;

  const seen = new Set<string>();
  for (const item of list) {
    if (!item) continue;
    if (Array.isArray(item)) {
      const h = normalizeHandle(item[0]);
      const ts = normalizeTimestamp(item[1]);
      if (h && h !== 'sheru_team__' && !seen.has(h)) {
        seen.add(h);
        rows.push({handle: h, followedTs: ts});
      }
      continue;
    }
    if (typeof item === 'string') {
      const h = normalizeHandle(item);
      if (h && h !== 'sheru_team__' && !seen.has(h)) {
        seen.add(h);
        rows.push({handle: h, followedTs: 0});
      }
      continue;
    }
    if (typeof item === 'object') {
      const rec = item as Record<string, unknown>;
      if (Array.isArray(rec.string_list_data)) {
        for (const sld of rec.string_list_data) {
          if (!sld || typeof sld !== 'object') continue;
          const sldRec = sld as Record<string, unknown>;
          const hrefMatch = typeof sldRec.href === 'string'
            ? sldRec.href.match(/instagram\.com\/(?:_u\/)?([a-zA-Z0-9._]{1,40})\/?/i)
            : null;
          const h = normalizeHandle(sldRec.value || rec.title || hrefMatch?.[1]);
          const ts = normalizeTimestamp(sldRec.timestamp);
          if (h && h !== 'sheru_team__' && !seen.has(h)) {
            seen.add(h);
            rows.push({handle: h, followedTs: ts});
          }
        }
        continue;
      }
      const hrefMatch = typeof rec.href === 'string'
        ? rec.href.match(/instagram\.com\/(?:_u\/)?([a-zA-Z0-9._]{1,40})\/?/i)
        : null;
      const h = normalizeHandle(rec.handle || rec.username || rec.value || rec.title || hrefMatch?.[1]);
      const ts = normalizeTimestamp(rec.timestamp || rec.followedTs || rec.followed_at);
      if (h && h !== 'sheru_team__' && !seen.has(h)) {
        seen.add(h);
        rows.push({handle: h, followedTs: ts});
      }
    }
  }
  return rows;
}

function validateGithubTarget(repo: string, branch: string, filePath: string): {
  owner: string;
  repoName: string;
  branch: string;
  filePath: string;
} {
  if (!/^[a-zA-Z0-9._-]+\/[a-zA-Z0-9._-]+$/.test(repo)) {
    throw new Error('Invalid GITHUB_REPO format. Expected "owner/repo".');
  }
  if (!/^[a-zA-Z0-9._/-]+$/.test(branch) || branch.includes('..')) {
    throw new Error('Invalid GITHUB_BRANCH format.');
  }
  if (
    !/^[a-zA-Z0-9._/-]+\.json$/i.test(filePath) ||
    filePath.startsWith('/') ||
    filePath.includes('..')
  ) {
    throw new Error('Invalid GITHUB_FILE_PATH format. Expected a relative .json path.');
  }
  const [owner, repoName] = repo.split('/');
  return {owner, repoName, branch, filePath};
}

async function commitFollowersToGithub(
  rawJsonText: string,
  commitMessage: string,
): Promise<{commitSha: string; commitUrl: string; repo: string; branch: string; filePath: string}> {
  const cfg = getGithubConfig();
  if (!cfg.token) {
    throw new Error('GITHUB_TOKEN is not configured.');
  }
  const target = validateGithubTarget(cfg.repo, cfg.branch, cfg.filePath);
  const encodedPath = target.filePath
    .split('/')
    .map((segment) => encodeURIComponent(segment))
    .join('/');
  const baseUrl = `https://api.github.com/repos/${encodeURIComponent(target.owner)}/${encodeURIComponent(target.repoName)}/contents/${encodedPath}`;
  const headers = {
    Authorization: `Bearer ${cfg.token}`,
    Accept: 'application/vnd.github+json',
    'User-Agent': 'Sheru-Bhai-Village-3D',
    'X-GitHub-Api-Version': '2022-11-28',
  };

  let existingSha: string | undefined;
  const getRes = await fetch(`${baseUrl}?ref=${encodeURIComponent(target.branch)}`, {
    method: 'GET',
    headers,
  });

  if (getRes.ok) {
    const existing = (await getRes.json()) as {sha?: string};
    if (typeof existing.sha === 'string' && existing.sha.length > 0) {
      existingSha = existing.sha;
    }
  } else if (getRes.status !== 404) {
    const errText = await getRes.text();
    throw new Error(`GitHub lookup failed (${getRes.status}): ${errText.slice(0, 180)}`);
  }

  const putBody: Record<string, string> = {
    message: commitMessage,
    content: Buffer.from(rawJsonText, 'utf8').toString('base64'),
    branch: target.branch,
  };
  if (existingSha) {
    putBody.sha = existingSha;
  }

  const putRes = await fetch(baseUrl, {
    method: 'PUT',
    headers: {
      ...headers,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(putBody),
  });

  if (!putRes.ok) {
    const errText = await putRes.text();
    throw new Error(`GitHub commit failed (${putRes.status}): ${errText.slice(0, 200)}`);
  }

  const putData = (await putRes.json()) as {commit?: {sha?: string; html_url?: string}};
  return {
    commitSha: putData.commit?.sha || '',
    commitUrl: putData.commit?.html_url || `https://github.com/${target.owner}/${target.repoName}/blob/${target.branch}/${target.filePath}`,
    repo: `${target.owner}/${target.repoName}`,
    branch: target.branch,
    filePath: target.filePath,
  };
}

async function startServer() {
  const app = express();
  app.set('trust proxy', 1);

  app.get('/followers_1.json', (_req, res) => {
    if (!FOLLOWERS_PUBLIC_PATH.startsWith(PUBLIC_DIR + path.sep) || !fs.existsSync(FOLLOWERS_PUBLIC_PATH)) {
      res.status(404).json({error: 'followers_1.json not found'});
      return;
    }
    res.setHeader('Cache-Control', 'no-store');
    res.setHeader('Content-Type', 'application/json; charset=utf-8');
    res.sendFile(FOLLOWERS_PUBLIC_PATH);
  });

  app.get('/api/admin/status', (req, res) => {
    const cfg = getGithubConfig();
    const envPass = getEnvAdminPasscode();
    const mode = envPass ? 'env' : (claimedAdminHash ? 'claimed' : 'needs_setup');
    const authenticated = isTokenValid(extractBearerToken(req));
    res.json({
      mode,
      authenticated,
      githubConfigured: Boolean(cfg.token),
      repo: cfg.repo,
      branch: cfg.branch,
      filePath: cfg.filePath,
    });
  });

  app.post('/api/admin/setup', express.json({limit: '32kb'}), (req, res) => {
    if (getEnvAdminPasscode() || claimedAdminHash) {
      res.status(409).json({ok: false, error: 'Admin password is already configured.'});
      return;
    }
    const password = typeof req.body?.password === 'string' ? req.body.password.trim() : '';
    if (password.length < 6 || password.length > 128) {
      res.status(400).json({ok: false, error: 'Choose an admin password between 6 and 128 characters.'});
      return;
    }
    claimedAdminHash = hashPassword(password);
    const token = createSessionToken();
    res.json({ok: true, token});
  });

  app.post('/api/admin/login', express.json({limit: '32kb'}), (req, res) => {
    const clientIp = req.ip || 'unknown';
    const now = Date.now();
    const rec = loginFailures.get(clientIp);
    if (rec && now < rec.resetAt && rec.count >= MAX_LOGIN_FAILURES) {
      res.status(429).json({ok: false, error: 'Too many failed attempts. Please wait a few minutes.'});
      return;
    }

    const password = typeof req.body?.password === 'string' ? req.body.password.trim() : '';
    if (!password || !verifyAdminPassword(password)) {
      const nextCount = rec && now < rec.resetAt ? rec.count + 1 : 1;
      loginFailures.set(clientIp, {count: nextCount, resetAt: now + LOGIN_WINDOW_MS});
      res.status(401).json({ok: false, error: 'Incorrect admin password.'});
      return;
    }

    loginFailures.delete(clientIp);
    const token = createSessionToken();
    res.json({ok: true, token});
  });

  app.post('/api/admin/logout', (req, res) => {
    const token = extractBearerToken(req);
    if (token) activeSessions.delete(token);
    res.json({ok: true});
  });

  app.post('/api/followers/upload', requireAdmin, express.json({limit: '15mb'}), async (req, res) => {
    try {
      const rawJsonText = typeof req.body?.rawJsonText === 'string' ? req.body.rawJsonText : '';
      if (!rawJsonText || Buffer.byteLength(rawJsonText, 'utf8') > MAX_UPLOAD_BYTES) {
        res.status(400).json({ok: false, error: 'Uploaded JSON file is empty or exceeds the 14 MB limit.'});
        return;
      }

      let parsedJson: unknown;
      try {
        parsedJson = JSON.parse(rawJsonText);
      } catch {
        res.status(400).json({ok: false, error: 'Invalid JSON format. Please upload a valid Instagram followers export.'});
        return;
      }

      const followers = extractFollowersFromParsed(parsedJson);
      if (followers.length === 0) {
        res.status(400).json({ok: false, error: 'No Instagram follower usernames found in this JSON file.'});
        return;
      }

      let minTs = 0;
      let maxTs = 0;
      for (const f of followers) {
        if (f.followedTs > 0) {
          if (!minTs || f.followedTs < minTs) minTs = f.followedTs;
          if (!maxTs || f.followedTs > maxTs) maxTs = f.followedTs;
        }
      }
      const earliestDate = minTs ? formatUtcDate(minTs) : '';
      const latestDate = maxTs ? formatUtcDate(maxTs) : '';

      if (!FOLLOWERS_PUBLIC_PATH.startsWith(PUBLIC_DIR + path.sep)) {
        res.status(500).json({ok: false, error: 'Invalid target file path.'});
        return;
      }
      fs.mkdirSync(PUBLIC_DIR, {recursive: true});
      fs.writeFileSync(FOLLOWERS_PUBLIC_PATH, rawJsonText, 'utf8');

      if (fs.existsSync(DIST_DIR) && FOLLOWERS_DIST_PATH.startsWith(DIST_DIR + path.sep)) {
        fs.writeFileSync(FOLLOWERS_DIST_PATH, rawJsonText, 'utf8');
      }

      const cfg = getGithubConfig();
      const rawMsg = typeof req.body?.commitMessage === 'string' ? req.body.commitMessage.trim() : '';
      const safeCommitMessage = (rawMsg || `Update followers list (${followers.length} followers${latestDate ? ` through ${latestDate}` : ''})`)
        .replace(/[\r\n]+/g, ' ')
        .slice(0, 140);

      if (!cfg.token) {
        res.json({
          ok: true,
          count: followers.length,
          earliestDate,
          latestDate,
          localSaved: true,
          githubSynced: false,
          repo: cfg.repo,
          branch: cfg.branch,
          filePath: cfg.filePath,
          githubNote: 'Saved locally. Add GITHUB_TOKEN in Settings -> Secrets to sync automatically to GitHub.',
        });
        return;
      }

      const ghResult = await commitFollowersToGithub(rawJsonText, safeCommitMessage);
      res.json({
        ok: true,
        count: followers.length,
        earliestDate,
        latestDate,
        localSaved: true,
        githubSynced: true,
        commitSha: ghResult.commitSha,
        commitUrl: ghResult.commitUrl,
        repo: ghResult.repo,
        branch: ghResult.branch,
        filePath: ghResult.filePath,
      });
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Upload failed.';
      res.status(500).json({ok: false, error: message});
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

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Sheru Bhai Village 3D server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});

import crypto from 'node:crypto';
import fs from 'node:fs';
import type {IncomingMessage, ServerResponse} from 'node:http';
import path from 'node:path';

const ROOT_DIR = process.cwd();
const PUBLIC_DIR = path.resolve(ROOT_DIR, 'public');
const DIST_DIR = path.resolve(ROOT_DIR, 'dist');
const FOLLOWERS_PUBLIC_PATH = path.resolve(PUBLIC_DIR, 'followers_1.json');
const FOLLOWERS_DIST_PATH = path.resolve(DIST_DIR, 'followers_1.json');

const SESSION_TTL_MS = 12 * 60 * 60 * 1000;
const MAX_UPLOAD_BYTES = 25 * 1024 * 1024;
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

interface TokenPayload {
  sub: 'admin';
  iat: number;
  exp: number;
  jti: string;
}

export interface ApiResult {
  status: number;
  body: Record<string, unknown>;
}

const RUNTIME_FALLBACK_SECRET = crypto.randomBytes(32).toString('hex');
let claimedAdminHash: AdminHashRecord | null = null;
const revokedJtis = new Map<string, number>();
const loginFailures = new Map<string, {count: number; resetAt: number}>();

export function isVercelRuntime(): boolean {
  return process.env.VERCEL === '1' || Boolean(process.env.VERCEL_ENV);
}

export function getEnvAdminPasscode(): string {
  return String(process.env.ADMIN_PASSCODE || '').trim();
}

export function getFollowersPublicPath(): {publicDir: string; filePath: string} {
  return {publicDir: PUBLIC_DIR, filePath: FOLLOWERS_PUBLIC_PATH};
}

/**
 * Discovers all follower export JSON shards in a directory (e.g. followers_1.json,
 * followers_2.json, followers_3.json, or followers.json) sorted in natural numeric order.
 */
export function listFollowerJsonFiles(dir: string): string[] {
  try {
    if (!fs.existsSync(dir)) return [];
    const entries = fs.readdirSync(dir);
    const matches = entries
      .filter((name) => /^followers(?:_\d+)?\.json$/i.test(name))
      .sort((a, b) => {
        const na = Number((a.match(/_(\d+)\.json$/i) || [])[1] || 0);
        const nb = Number((b.match(/_(\d+)\.json$/i) || [])[1] || 0);
        if (na !== nb) return na - nb;
        return a.localeCompare(b);
      })
      .map((name) => path.resolve(dir, name))
      .filter((full) => full.startsWith(dir + path.sep) && fs.existsSync(full));
    return matches;
  } catch {
    return [];
  }
}

export function getActiveFollowerJsonFiles(): string[] {
  const pubFiles = listFollowerJsonFiles(PUBLIC_DIR);
  if (pubFiles.length > 0) return pubFiles;
  return listFollowerJsonFiles(DIST_DIR);
}

function getSigningKey(): Buffer {
  const configuredSecret =
    String(process.env.SESSION_SECRET || '').trim() ||
    getEnvAdminPasscode() ||
    (claimedAdminHash ? `${claimedAdminHash.salt}:${claimedAdminHash.hashHex}` : '') ||
    RUNTIME_FALLBACK_SECRET;
  return crypto
    .createHash('sha256')
    .update(`sheru-city-admin-session-v1:${configuredSecret}`)
    .digest();
}

function pruneRevokedJtis(): void {
  const now = Date.now();
  for (const [jti, exp] of revokedJtis.entries()) {
    if (exp <= now) revokedJtis.delete(jti);
  }
}

export function getGithubConfig() {
  const token = String(process.env.GITHUB_TOKEN || '').trim();
  let repo = String(process.env.GITHUB_REPO || 'Ashii1/City').trim();
  let branch = String(process.env.GITHUB_BRANCH || 'main').trim();
  let filePath = String(process.env.GITHUB_FILE_PATH || 'public/followers_1.json').trim();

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
  if (isVercelRuntime() || !claimedAdminHash) {
    return false;
  }
  const derived = crypto.scryptSync(candidate, claimedAdminHash.salt, 64);
  const expected = Buffer.from(claimedAdminHash.hashHex, 'hex');
  if (derived.length !== expected.length) return false;
  return crypto.timingSafeEqual(derived, expected);
}

function signPayload(encodedPayload: string): string {
  return crypto
    .createHmac('sha256', getSigningKey())
    .update(encodedPayload)
    .digest('base64url');
}

export function createSessionToken(): string {
  const now = Date.now();
  const payload: TokenPayload = {
    sub: 'admin',
    iat: now,
    exp: now + SESSION_TTL_MS,
    jti: crypto.randomBytes(16).toString('hex'),
  };
  const encodedPayload = Buffer.from(JSON.stringify(payload), 'utf8').toString('base64url');
  const sig = signPayload(encodedPayload);
  return `${encodedPayload}.${sig}`;
}

function parseAndVerifyToken(token: string): TokenPayload | null {
  if (!token || token.length > 1024) return null;
  const parts = token.split('.');
  if (parts.length !== 2) return null;
  const [encodedPayload, providedSig] = parts;
  if (!encodedPayload || !providedSig) return null;

  const expectedSig = signPayload(encodedPayload);
  const providedBuf = Buffer.from(providedSig, 'utf8');
  const expectedBuf = Buffer.from(expectedSig, 'utf8');
  if (providedBuf.length !== expectedBuf.length) return null;
  if (!crypto.timingSafeEqual(providedBuf, expectedBuf)) return null;

  try {
    const raw = Buffer.from(encodedPayload, 'base64url').toString('utf8');
    const parsed = JSON.parse(raw) as Partial<TokenPayload>;
    if (
      parsed.sub !== 'admin' ||
      typeof parsed.exp !== 'number' ||
      typeof parsed.iat !== 'number' ||
      typeof parsed.jti !== 'string'
    ) {
      return null;
    }
    if (Date.now() > parsed.exp) return null;
    pruneRevokedJtis();
    if (revokedJtis.has(parsed.jti)) return null;
    return parsed as TokenPayload;
  } catch {
    return null;
  }
}

export function isTokenValid(token: string): boolean {
  if (isVercelRuntime() && !getEnvAdminPasscode()) {
    return false;
  }
  return parseAndVerifyToken(token) !== null;
}

export function revokeSessionToken(token: string): void {
  const parsed = parseAndVerifyToken(token);
  if (parsed) {
    revokedJtis.set(parsed.jti, parsed.exp);
  }
}

export function extractBearerToken(authHeader: string | string[] | undefined): string {
  const auth = Array.isArray(authHeader) ? authHeader[0] : authHeader;
  if (typeof auth !== 'string' || !auth.startsWith('Bearer ')) return '';
  return auth.slice(7).trim();
}

export function extractClientIp(req: IncomingMessage & {ip?: string}): string {
  const xff = req.headers['x-forwarded-for'];
  const rawXff = Array.isArray(xff) ? xff[0] : xff;
  if (typeof rawXff === 'string' && rawXff.trim()) {
    return rawXff.split(',')[0].trim();
  }
  if (typeof req.ip === 'string' && req.ip.trim()) {
    return req.ip.trim();
  }
  return req.socket?.remoteAddress || 'unknown';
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

export function extractFollowersFromParsed(data: unknown): ParsedFollower[] {
  return extractFollowersFromSources([data]);
}

export function extractFollowersFromSources(sources: unknown[]): ParsedFollower[] {
  const byHandle = new Map<string, ParsedFollower>();

  const recordFollower = (rawH: unknown, rawTs: unknown) => {
    const h = normalizeHandle(rawH);
    if (!h || h === 'sheru_team__') return;
    const ts = normalizeTimestamp(rawTs);
    const prev = byHandle.get(h);
    if (!prev) {
      byHandle.set(h, {handle: h, followedTs: ts});
    } else if (ts > 0 && (prev.followedTs === 0 || ts < prev.followedTs)) {
      prev.followedTs = ts;
    }
  };

  for (const data of sources) {
    if (!data) continue;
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
    if (!list) continue;

    for (const item of list) {
      if (!item) continue;
      if (Array.isArray(item)) {
        recordFollower(item[0], item[1]);
        continue;
      }
      if (typeof item === 'string') {
        recordFollower(item, 0);
        continue;
      }
      if (typeof item === 'object') {
        const rec = item as Record<string, unknown>;
        if (Array.isArray(rec.string_list_data)) {
          for (const sld of rec.string_list_data) {
            if (!sld || typeof sld !== 'object') continue;
            const sldRec = sld as Record<string, unknown>;
            const hrefMatch =
              typeof sldRec.href === 'string'
                ? sldRec.href.match(/instagram\.com\/(?:_u\/)?([a-zA-Z0-9._]{1,40})\/?/i)
                : null;
            recordFollower(sldRec.value || rec.title || hrefMatch?.[1], sldRec.timestamp);
          }
          continue;
        }
        const hrefMatch =
          typeof rec.href === 'string'
            ? rec.href.match(/instagram\.com\/(?:_u\/)?([a-zA-Z0-9._]{1,40})\/?/i)
            : null;
        recordFollower(
          rec.handle || rec.username || rec.value || rec.title || hrefMatch?.[1],
          rec.timestamp || rec.followedTs || rec.followed_at,
        );
      }
    }
  }

  return Array.from(byHandle.values());
}

export function serializeCanonicalInstagramFollowers(followers: ParsedFollower[]): string {
  const sorted = [...followers].sort((a, b) => (b.followedTs || 0) - (a.followedTs || 0));
  const payload = sorted.map((f) => ({
    title: '',
    media_list_data: [] as unknown[],
    string_list_data: [
      {
        href: `https://www.instagram.com/${f.handle}`,
        value: f.handle,
        timestamp: f.followedTs || 0,
      },
    ],
  }));
  return JSON.stringify(payload);
}

function cleanupExtraFollowerShards(dir: string): void {
  const files = listFollowerJsonFiles(dir);
  const canonicalPrimary = path.resolve(dir, 'followers_1.json');
  for (const fp of files) {
    if (fp !== canonicalPrimary && fp.startsWith(dir + path.sep)) {
      try {
        fs.unlinkSync(fp);
      } catch {
        // Ignore cleanup errors on read-only hosts
      }
    }
  }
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
    if (getRes.status === 403 && /Resource not accessible by personal access token/i.test(errText)) {
      throw new Error(
        'GitHub token permission error (403): Enable Repository permissions -> Contents: Read and write for this repo on your Fine-grained PAT (or use a Classic PAT with repo scope), update GITHUB_TOKEN in Vercel, and redeploy.',
      );
    }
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
    if (putRes.status === 403 && /Resource not accessible by personal access token/i.test(errText)) {
      throw new Error(
        'GitHub token permission error (403): Enable Repository permissions -> Contents: Read and write for this repo on your Fine-grained PAT (or use a Classic PAT with repo scope), update GITHUB_TOKEN in Vercel, and redeploy.',
      );
    }
    throw new Error(`GitHub commit failed (${putRes.status}): ${errText.slice(0, 200)}`);
  }

  const putData = (await putRes.json()) as {commit?: {sha?: string; html_url?: string}};
  return {
    commitSha: putData.commit?.sha || '',
    commitUrl:
      putData.commit?.html_url ||
      `https://github.com/${target.owner}/${target.repoName}/blob/${target.branch}/${target.filePath}`,
    repo: `${target.owner}/${target.repoName}`,
    branch: target.branch,
    filePath: target.filePath,
  };
}

export function handleAdminStatus(authHeader: string | string[] | undefined): ApiResult {
  const cfg = getGithubConfig();
  const envPass = getEnvAdminPasscode();
  const mode = envPass
    ? 'env'
    : isVercelRuntime()
      ? 'vercel_needs_env'
      : claimedAdminHash
        ? 'claimed'
        : 'needs_setup';
  const authenticated = isTokenValid(extractBearerToken(authHeader));
  return {
    status: 200,
    body: {
      mode,
      authenticated,
      githubConfigured: Boolean(cfg.token),
    },
  };
}

export function handleAdminSetup(body: Record<string, unknown> | undefined): ApiResult {
  if (isVercelRuntime() && !getEnvAdminPasscode()) {
    return {
      status: 503,
      body: {
        ok: false,
        error: 'Set ADMIN_PASSCODE in Vercel Project Settings -> Environment Variables and redeploy.',
      },
    };
  }
  if (getEnvAdminPasscode() || claimedAdminHash) {
    return {
      status: 409,
      body: {ok: false, error: 'Admin password is already configured.'},
    };
  }
  const password = typeof body?.password === 'string' ? body.password.trim() : '';
  if (password.length < 6 || password.length > 128) {
    return {
      status: 400,
      body: {ok: false, error: 'Choose an admin password between 6 and 128 characters.'},
    };
  }
  claimedAdminHash = hashPassword(password);
  const token = createSessionToken();
  return {
    status: 200,
    body: {ok: true, token},
  };
}

export function handleAdminLogin(
  clientIp: string,
  body: Record<string, unknown> | undefined,
): ApiResult {
  if (isVercelRuntime() && !getEnvAdminPasscode()) {
    return {
      status: 503,
      body: {
        ok: false,
        error: 'Admin password is not configured on Vercel yet. Add ADMIN_PASSCODE in Vercel Environment Variables and redeploy.',
      },
    };
  }

  const now = Date.now();
  const rec = loginFailures.get(clientIp);
  if (rec && now < rec.resetAt && rec.count >= MAX_LOGIN_FAILURES) {
    return {
      status: 429,
      body: {ok: false, error: 'Too many failed attempts. Please wait a few minutes.'},
    };
  }

  const password = typeof body?.password === 'string' ? body.password.trim() : '';
  if (!password || !verifyAdminPassword(password)) {
    const nextCount = rec && now < rec.resetAt ? rec.count + 1 : 1;
    loginFailures.set(clientIp, {count: nextCount, resetAt: now + LOGIN_WINDOW_MS});
    return {
      status: 401,
      body: {ok: false, error: 'Incorrect admin password.'},
    };
  }

  loginFailures.delete(clientIp);
  const token = createSessionToken();
  return {
    status: 200,
    body: {ok: true, token},
  };
}

export function handleAdminLogout(authHeader: string | string[] | undefined): ApiResult {
  const token = extractBearerToken(authHeader);
  if (token) {
    revokeSessionToken(token);
  }
  return {
    status: 200,
    body: {ok: true},
  };
}

export async function handleFollowersUpload(
  authHeader: string | string[] | undefined,
  body: Record<string, unknown> | undefined,
): Promise<ApiResult> {
  const token = extractBearerToken(authHeader);
  if (!isTokenValid(token)) {
    return {
      status: 401,
      body: {ok: false, error: 'Admin authentication required.'},
    };
  }

  try {
    const rawTextList: string[] = [];
    if (Array.isArray(body?.rawJsonFiles) && body.rawJsonFiles.length > 0) {
      for (const entry of body.rawJsonFiles) {
        if (typeof entry === 'string' && entry.trim()) {
          rawTextList.push(entry);
        } else if (entry && typeof entry === 'object') {
          const rec = entry as Record<string, unknown>;
          if (typeof rec.rawJsonText === 'string' && rec.rawJsonText.trim()) {
            rawTextList.push(rec.rawJsonText);
          }
        }
      }
    } else if (typeof body?.rawJsonText === 'string' && body.rawJsonText.trim()) {
      rawTextList.push(body.rawJsonText);
    }

    if (rawTextList.length === 0) {
      return {
        status: 400,
        body: {ok: false, error: 'Uploaded JSON file is empty.'},
      };
    }

    let totalBytes = 0;
    for (const txt of rawTextList) {
      totalBytes += Buffer.byteLength(txt, 'utf8');
    }
    if (totalBytes > MAX_UPLOAD_BYTES) {
      return {
        status: 400,
        body: {ok: false, error: 'Uploaded JSON files exceed the 25 MB combined limit.'},
      };
    }

    const parsedSources: unknown[] = [];
    for (let i = 0; i < rawTextList.length; i++) {
      try {
        parsedSources.push(JSON.parse(rawTextList[i]));
      } catch {
        return {
          status: 400,
          body: {
            ok: false,
            error: `Invalid JSON format in uploaded file #${i + 1}. Please upload valid Instagram follower JSON files.`,
          },
        };
      }
    }

    const followers = extractFollowersFromSources(parsedSources);
    if (followers.length === 0) {
      return {
        status: 400,
        body: {ok: false, error: 'No Instagram follower usernames found in the uploaded JSON file(s).'},
      };
    }

    const filesCount =
      typeof body?.filesCount === 'number' && body.filesCount >= 1
        ? Math.floor(body.filesCount)
        : rawTextList.length;

    // Normalize & deduplicate into compact canonical Instagram JSON so multi-file uploads
    // stay fast, consistent, and cleanly stored in public/followers_1.json
    const canonicalJsonText = serializeCanonicalInstagramFollowers(followers);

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

    let localSaved = false;
    if (!isVercelRuntime()) {
      if (!FOLLOWERS_PUBLIC_PATH.startsWith(PUBLIC_DIR + path.sep)) {
        return {
          status: 500,
          body: {ok: false, error: 'Invalid target file path.'},
        };
      }
      try {
        fs.mkdirSync(PUBLIC_DIR, {recursive: true});
        fs.writeFileSync(FOLLOWERS_PUBLIC_PATH, canonicalJsonText, 'utf8');
        cleanupExtraFollowerShards(PUBLIC_DIR);
        if (fs.existsSync(DIST_DIR) && FOLLOWERS_DIST_PATH.startsWith(DIST_DIR + path.sep)) {
          fs.writeFileSync(FOLLOWERS_DIST_PATH, canonicalJsonText, 'utf8');
          cleanupExtraFollowerShards(DIST_DIR);
        }
        localSaved = true;
      } catch (fsErr) {
        const code = (fsErr as NodeJS.ErrnoException)?.code;
        if (code !== 'EROFS' && code !== 'EACCES') {
          throw fsErr;
        }
      }
    }

    const cfg = getGithubConfig();
    const rawMsg = typeof body?.commitMessage === 'string' ? body.commitMessage.trim() : '';
    const safeCommitMessage = (
      rawMsg ||
      `Update followers list (${followers.length} followers from ${filesCount} file${filesCount === 1 ? '' : 's'}${latestDate ? ` through ${latestDate}` : ''})`
    )
      .replace(/[\r\n]+/g, ' ')
      .slice(0, 140);

    if (!cfg.token) {
      if (isVercelRuntime()) {
        return {
          status: 200,
          body: {
            ok: true,
            count: followers.length,
            filesCount,
            earliestDate,
            latestDate,
            localSaved: false,
            githubSynced: false,
            githubNote:
              'Rebuilt for this view only. Add GITHUB_TOKEN in Vercel Environment Variables to save changes permanently.',
          },
        };
      }
      return {
        status: 200,
        body: {
          ok: true,
          count: followers.length,
          filesCount,
          earliestDate,
          latestDate,
          localSaved,
          githubSynced: false,
          githubNote: 'Saved locally.',
        },
      };
    }

    const ghResult = await commitFollowersToGithub(canonicalJsonText, safeCommitMessage);
    return {
      status: 200,
      body: {
        ok: true,
        count: followers.length,
        filesCount,
        earliestDate,
        latestDate,
        localSaved,
        githubSynced: true,
        commitSha: ghResult.commitSha,
      },
    };
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Upload failed.';
    return {
      status: 500,
      body: {ok: false, error: message},
    };
  }
}

export async function readJsonBody(
  req: IncomingMessage & {body?: unknown},
  maxBytes: number,
): Promise<Record<string, unknown>> {
  let preParsed: unknown;
  try {
    preParsed = req.body;
  } catch {
    throw new Error('INVALID_JSON');
  }

  if (preParsed && typeof preParsed === 'object' && !Buffer.isBuffer(preParsed)) {
    return preParsed as Record<string, unknown>;
  }
  if (Buffer.isBuffer(preParsed)) {
    if (preParsed.length > maxBytes) {
      throw new Error('PAYLOAD_TOO_LARGE');
    }
    try {
      const parsed = JSON.parse(preParsed.toString('utf8'));
      return parsed && typeof parsed === 'object' ? (parsed as Record<string, unknown>) : {};
    } catch {
      throw new Error('INVALID_JSON');
    }
  }
  if (typeof preParsed === 'string') {
    if (Buffer.byteLength(preParsed, 'utf8') > maxBytes) {
      throw new Error('PAYLOAD_TOO_LARGE');
    }
    try {
      const parsed = JSON.parse(preParsed);
      return parsed && typeof parsed === 'object' ? (parsed as Record<string, unknown>) : {};
    } catch {
      throw new Error('INVALID_JSON');
    }
  }

  return new Promise((resolve, reject) => {
    const chunks: Buffer[] = [];
    let totalBytes = 0;

    req.on('data', (chunk: Buffer | string) => {
      const buf = Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk, 'utf8');
      totalBytes += buf.length;
      if (totalBytes > maxBytes) {
        reject(new Error('PAYLOAD_TOO_LARGE'));
        req.destroy();
        return;
      }
      chunks.push(buf);
    });

    req.on('end', () => {
      if (chunks.length === 0) {
        resolve({});
        return;
      }
      try {
        const text = Buffer.concat(chunks).toString('utf8');
        const parsed = JSON.parse(text);
        resolve(parsed && typeof parsed === 'object' ? (parsed as Record<string, unknown>) : {});
      } catch {
        reject(new Error('INVALID_JSON'));
      }
    });

    req.on('error', (err: Error) => reject(err));
  });
}

export function sendApiJson(res: ServerResponse, status: number, body: Record<string, unknown>): void {
  res.statusCode = status;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('Cache-Control', 'no-store');
  res.end(JSON.stringify(body));
}

import crypto from 'node:crypto';
import type {NextFunction, Request, Response} from 'express';

export interface PlayerAuthContext {
  uid: string;
  handle: string;
  displayName: string;
}

export interface AuthRequest extends Request {
  user?: PlayerAuthContext;
}

const TOKEN_TTL_MS = 14 * 24 * 60 * 60 * 1000;
const RUNTIME_SECRET = crypto.randomBytes(32).toString('hex');

function getPlayerSigningKey(): Buffer {
  const secret =
    String(process.env.SESSION_SECRET || '').trim() ||
    String(process.env.ADMIN_PASSCODE || '').trim() ||
    RUNTIME_SECRET;
  return crypto.createHash('sha256').update(`sheru-city-player-v1:${secret}`).digest();
}

function signEncoded(encoded: string): string {
  return crypto.createHmac('sha256', getPlayerSigningKey()).update(encoded).digest('base64url');
}

export function normalizeInstaHandle(raw: unknown): string {
  return String(raw || '')
    .trim()
    .replace(/^@+/, '')
    .replace(/[^a-zA-Z0-9._]/g, '')
    .toLowerCase()
    .slice(0, 30);
}

export function createPlayerSessionToken(ctx: PlayerAuthContext): string {
  const now = Date.now();
  const payload = {
    sub: 'player',
    uid: ctx.uid,
    handle: ctx.handle,
    displayName: ctx.displayName,
    iat: now,
    exp: now + TOKEN_TTL_MS,
  };
  const encoded = Buffer.from(JSON.stringify(payload), 'utf8').toString('base64url');
  return `${encoded}.${signEncoded(encoded)}`;
}

export function verifyPlayerSessionToken(token: string): PlayerAuthContext | null {
  if (!token || token.length > 1024) return null;
  const parts = token.split('.');
  if (parts.length !== 2) return null;
  const [encoded, providedSig] = parts;
  if (!encoded || !providedSig) return null;

  const expectedSig = signEncoded(encoded);
  const a = Buffer.from(providedSig, 'utf8');
  const b = Buffer.from(expectedSig, 'utf8');
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return null;

  try {
    const parsed = JSON.parse(Buffer.from(encoded, 'base64url').toString('utf8')) as {
      sub?: string;
      uid?: string;
      handle?: string;
      displayName?: string;
      exp?: number;
    };
    if (
      parsed.sub !== 'player' ||
      typeof parsed.uid !== 'string' ||
      typeof parsed.handle !== 'string' ||
      typeof parsed.exp !== 'number' ||
      Date.now() > parsed.exp
    ) {
      return null;
    }
    return {
      uid: parsed.uid,
      handle: parsed.handle,
      displayName: parsed.displayName || `@${parsed.handle}`,
    };
  } catch {
    return null;
  }
}

export function verifyBearerPlayerToken(authHeader?: string): PlayerAuthContext | null {
  if (!authHeader || !authHeader.startsWith('Bearer ')) return null;
  return verifyPlayerSessionToken(authHeader.slice(7).trim());
}

export const requireAuth = (req: AuthRequest, res: Response, next: NextFunction) => {
  const player = verifyBearerPlayerToken(req.headers.authorization);
  if (!player) {
    res.status(401).json({error: 'Enter your Instagram username to access this feature.'});
    return;
  }
  req.user = player;
  next();
};

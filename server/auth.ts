import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import type { Request, Response, NextFunction } from 'express';

const SECRET_FILE = path.resolve('server/data/.session-secret');

function getSessionSecret(): string {
  if (process.env.SESSION_SECRET && process.env.SESSION_SECRET !== 'CHANGE_ME_FOR_PRODUCTION') {
    return process.env.SESSION_SECRET;
  }
  const dir = path.dirname(SECRET_FILE);
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
  if (fs.existsSync(SECRET_FILE)) {
    return fs.readFileSync(SECRET_FILE, 'utf8').trim();
  }
  const generated = crypto.randomBytes(48).toString('hex');
  fs.writeFileSync(SECRET_FILE, generated, { mode: 0o600 });
  return generated;
}

const SESSION_SECRET = getSessionSecret();
export const SESSION_COOKIE_NAME = 'bts_admin_session';
export const SESSION_TTL_MS = 8 * 60 * 60 * 1000; // 8 hours

export function hashPassword(password: string, existingSalt?: string): { hash: string; salt: string } {
  const salt = existingSalt || crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(password, salt, 64).toString('hex');
  return { hash: derived, salt };
}

export function verifyPassword(password: string, storedHash: string, salt: string): boolean {
  const derived = crypto.scryptSync(password, salt, 64);
  const storedBuf = Buffer.from(storedHash, 'hex');
  if (derived.length !== storedBuf.length) return false;
  return crypto.timingSafeEqual(derived, storedBuf);
}

export interface SessionPayload {
  uid: string;
  email: string;
  role: 'admin' | 'staff' | 'customer';
  exp: number;
}

export function signSessionToken(payload: SessionPayload): string {
  const encoded = Buffer.from(JSON.stringify(payload), 'utf8').toString('base64url');
  const sig = crypto.createHmac('sha256', SESSION_SECRET).update(encoded).digest('base64url');
  return `${encoded}.${sig}`;
}

export function verifySessionToken(token: string | undefined): SessionPayload | null {
  if (!token || !token.includes('.')) return null;
  const [encoded, sig] = token.split('.');
  if (!encoded || !sig) return null;
  const expectedSig = crypto.createHmac('sha256', SESSION_SECRET).update(encoded).digest('base64url');
  const sigBuf = Buffer.from(sig);
  const expBuf = Buffer.from(expectedSig);
  if (sigBuf.length !== expBuf.length || !crypto.timingSafeEqual(sigBuf, expBuf)) {
    return null;
  }
  try {
    const parsed = JSON.parse(Buffer.from(encoded, 'base64url').toString('utf8')) as SessionPayload;
    if (!parsed.exp || Date.now() > parsed.exp) return null;
    return parsed;
  } catch {
    return null;
  }
}

export function parseCookies(cookieHeader: string | undefined): Record<string, string> {
  if (!cookieHeader) return {};
  const result: Record<string, string> = {};
  for (const part of cookieHeader.split(';')) {
    const idx = part.indexOf('=');
    if (idx === -1) continue;
    const key = part.slice(0, idx).trim();
    const val = decodeURIComponent(part.slice(idx + 1).trim());
    result[key] = val;
  }
  return result;
}

export interface AuthenticatedRequest extends Request {
  adminUser?: SessionPayload;
}

function isSecureRequest(res: Response): boolean {
  const req = res.req;
  return Boolean(req.secure || req.headers['x-forwarded-proto'] === 'https');
}

export function setSessionCookie(res: Response, token: string): void {
  res.cookie(SESSION_COOKIE_NAME, token, {
    httpOnly: true,
    secure: isSecureRequest(res),
    sameSite: 'lax',
    path: '/',
    maxAge: SESSION_TTL_MS,
  });
}

export function clearSessionCookie(res: Response): void {
  res.clearCookie(SESSION_COOKIE_NAME, {
    httpOnly: true,
    sameSite: 'lax',
    path: '/',
  });
}

export function extractSessionFromReq(req: Request): SessionPayload | null {
  const cookies = parseCookies(req.headers.cookie);
  const token = cookies[SESSION_COOKIE_NAME];
  return verifySessionToken(token);
}

export function createRoleGuard(getUserRole: (uid: string) => string | null) {
  return (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    const session = extractSessionFromReq(req);
    if (!session) {
      res.status(401).json({ error: 'Authentication required. Please sign in to continue.' });
      return;
    }
    const dbRole = getUserRole(session.uid);
    if (dbRole !== 'admin') {
      res.status(403).json({ error: 'Forbidden: Administrator role required.' });
      return;
    }
    req.adminUser = session;
    next();
  };
}

// ---------- Simple in-memory rate limiter for auth endpoints ----------
const attemptLog = new Map<string, number[]>();

function tooMany(key: string, max: number, windowMs: number): boolean {
  const now = Date.now();
  const recent = (attemptLog.get(key) ?? []).filter((t) => now - t < windowMs);
  recent.push(now);
  attemptLog.set(key, recent);
  return recent.length > max;
}

setInterval(() => {
  const now = Date.now();
  for (const [key, times] of attemptLog) {
    if (times.every((t) => now - t > 60 * 60 * 1000)) attemptLog.delete(key);
  }
}, 10 * 60 * 1000).unref();

/** Limits attempts per IP (20) and per submitted email (8) within 15 minutes. */
export function authRateLimit(route: string) {
  const windowMs = 15 * 60 * 1000;
  return (req: Request, res: Response, next: NextFunction) => {
    const ip = req.socket.remoteAddress || 'unknown';
    const email = String(req.body?.email ?? '').trim().toLowerCase();
    const limited =
      tooMany(`${route}:ip:${ip}`, 20, windowMs) ||
      (email !== '' && tooMany(`${route}:email:${email}`, 8, windowMs));
    if (limited) {
      res.setHeader('Retry-After', String(Math.ceil(windowMs / 1000)));
      res.status(429).json({ error: 'Too many attempts. Please wait 15 minutes and try again.' });
      return;
    }
    next();
  };
}

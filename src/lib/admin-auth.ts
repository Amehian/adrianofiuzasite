import crypto from 'crypto';
import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';

const JWT_SECRET = process.env.JWT_SECRET || 'fiuza5001-admin-secret-key-2024';

interface TokenPayload {
  userId: string;
  username: string;
  exp: number;
  iat: number;
}

function base64urlEncode(data: string): string {
  return Buffer.from(data).toString('base64url');
}

function base64urlDecode(data: string): string {
  return Buffer.from(data, 'base64url').toString('utf-8');
}

export function createToken(payload: { userId: string; username: string }): string {
  const header = base64urlEncode(JSON.stringify({ alg: 'HS256', typ: 'JWT' }));
  const now = Math.floor(Date.now() / 1000);
  const expirySeconds = 24 * 60 * 60;
  const body = base64urlEncode(
    JSON.stringify({
      userId: payload.userId,
      username: payload.username,
      iat: now,
      exp: now + expirySeconds,
    })
  );
  const signature = crypto
    .createHmac('sha256', JWT_SECRET)
    .update(`${header}.${body}`)
    .digest('base64url');
  return `${header}.${body}.${signature}`;
}

export function verifyToken(token: string): TokenPayload | null {
  try {
    const parts = token.split('.');
    if (parts.length !== 3) return null;

    const [header, body, signature] = parts;
    const expectedSig = crypto
      .createHmac('sha256', JWT_SECRET)
      .update(`${header}.${body}`)
      .digest('base64url');

    if (signature !== expectedSig) return null;

    const payload: TokenPayload = JSON.parse(base64urlDecode(body));
    if (payload.exp < Math.floor(Date.now() / 1000)) return null;

    return payload;
  } catch {
    return null;
  }
}

export function hashPassword(password: string): string {
  const salt = 'fiuza-salt-2024';
  return crypto.pbkdf2Sync(password, salt, 100000, 64, 'sha512').toString('hex');
}

export function verifyPassword(password: string, hash: string): boolean {
  const computed = hashPassword(password);
  return computed === hash;
}

export function extractBearerToken(request: Request): string | null {
  const auth = request.headers.get('authorization');
  if (!auth || !auth.startsWith('Bearer ')) return null;
  return auth.slice(7);
}

export function getTokenFromHeaders(headers: Headers): string | null {
  // First try Authorization header
  const auth = headers.get('authorization');
  if (auth && auth.startsWith('Bearer ')) return auth.slice(7);
  return null;
}

export function getTokenFromCookie(request: NextRequest): string | null {
  const cookie = request.cookies.get('admin_token');
  return cookie?.value || null;
}

export function getTokenFromRequest(request: NextRequest): string | null {
  // First try Authorization header
  const auth = request.headers.get('authorization');
  if (auth && auth.startsWith('Bearer ')) return auth.slice(7);
  // Then try cookie
  const cookie = request.cookies.get('admin_token');
  if (cookie?.value) return cookie.value;
  return null;
}

export async function authenticateRequest(request: NextRequest): Promise<{ userId: string; username: string } | null> {
  const token = getTokenFromRequest(request);
  if (!token) return null;
  return verifyToken(token);
}

export async function verifyCredentials(username: string, password: string): Promise<{ userId: string; username: string } | null> {
  // Fallback hardcoded credentials (always work, even if DB is reset)
  const ADMIN_USER = process.env.ADMIN_USER || 'admin';
  const ADMIN_PASS = process.env.ADMIN_PASS || 'adriano2024';
  if (username === ADMIN_USER && password === ADMIN_PASS) {
    // Ensure admin user exists in DB, create if not
    try {
      let user = await db.adminUser.findUnique({ where: { username: ADMIN_USER } });
      if (!user) {
        user = await db.adminUser.create({
          data: { username: ADMIN_USER, passwordHash: hashPassword(ADMIN_PASS) },
        });
      }
      return { userId: user.id, username: user.username };
    } catch {
      // If DB fails, use a deterministic ID
      return { userId: 'admin-fallback', username: ADMIN_USER };
    }
  }

  // Also check DB-based credentials
  try {
    const user = await db.adminUser.findUnique({ where: { username } });
    if (!user || !verifyPassword(password, user.passwordHash)) return null;
    return { userId: user.id, username: user.username };
  } catch {
    return null;
  }
}

export async function generateToken(username: string): Promise<string> {
  try {
    const user = await db.adminUser.findUnique({ where: { username } });
    if (user) return createToken({ userId: user.id, username: user.username });
  } catch {}
  // Fallback if DB not available
  return createToken({ userId: 'admin-fallback', username });
}

export async function withAuth(request: NextRequest): Promise<NextResponse | { success: true }> {
  const token = getTokenFromRequest(request);
  if (!token) {
    return NextResponse.json({ error: 'Não autorizado.' }, { status: 401 });
  }
  const payload = verifyToken(token);
  if (!payload) {
    return NextResponse.json({ error: 'Token inválido.' }, { status: 401 });
  }
  return { success: true };
}

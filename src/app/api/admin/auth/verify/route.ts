import { NextRequest, NextResponse } from 'next/server';
import { getTokenFromRequest, verifyToken } from '@/lib/admin-auth';
import { db } from '@/lib/db';

export async function GET(request: NextRequest) {
  const token = getTokenFromRequest(request);
  if (!token) {
    return NextResponse.json({ valid: false }, { status: 401 });
  }
  const payload = verifyToken(token);
  if (!payload) {
    return NextResponse.json({ valid: false }, { status: 401 });
  }

  let role = 'master';
  try {
    const user = await db.adminUser.findUnique({ where: { id: payload.userId }, select: { role: true } });
    if (user) role = user.role;
  } catch {}

  return NextResponse.json({ valid: true, username: payload.username, role });
}

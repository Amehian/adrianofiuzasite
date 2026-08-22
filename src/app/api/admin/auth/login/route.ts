import { NextRequest, NextResponse } from 'next/server';
import { verifyCredentials, generateToken } from '@/lib/admin-auth';
import { db } from '@/lib/db';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { username, password } = body;

    if (!username || !password) {
      return NextResponse.json({ error: 'Credenciais obrigatorias' }, { status: 400 });
    }

    const valid = await verifyCredentials(username, password);
    if (!valid) {
      return NextResponse.json({ error: 'Credenciais invalidas' }, { status: 401 });
    }

    const token = await generateToken(username);

    // Track lastIp and lastLoginAt
    const forwarded = request.headers.get('x-forwarded-for');
    const realIp = request.headers.get('x-real-ip');
    const ip = forwarded?.split(',')[0]?.trim() || realIp || '';

    try {
      await db.adminUser.update({
        where: { username },
        data: {
          lastIp: ip,
          lastLoginAt: new Date(),
        },
      });
    } catch {
      // Non-critical: don't fail login if tracking fails
    }

    const response = NextResponse.json({
      success: true,
      username,
      token,
    });

    response.cookies.set('admin_token', token, {
      httpOnly: true,
      secure: false, // Always false - Caddy proxies via HTTP internally
      sameSite: 'lax',
      maxAge: 60 * 60 * 24, // 24h
      path: '/',
    });

    return response;
  } catch {
    return NextResponse.json({ error: 'Erro interno' }, { status: 500 });
  }
}

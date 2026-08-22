import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { withAuth, authenticateRequest } from '@/lib/admin-auth';

export async function GET(request: NextRequest) {
  const auth = await withAuth(request);
  if (!auth.success) return auth;

  try {
    const { searchParams } = new URL(request.url);
    const userId = searchParams.get('userId');
    const limit = parseInt(searchParams.get('limit') || '50');

    const where: Record<string, unknown> = {};
    if (userId) where.userId = userId;

    const logs = await db.editLog.findMany({
      where,
      orderBy: { createdAt: 'desc' },
      take: limit,
    });

    return NextResponse.json({ logs });
  } catch (error) {
    console.error('EditLog GET error:', error);
    return NextResponse.json({ error: 'Erro ao buscar logs.' }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  const auth = await withAuth(request);
  if (!auth.success) return auth;

  try {
    const user = await authenticateRequest(request);
    if (!user) return NextResponse.json({ error: 'Não autorizado.' }, { status: 401 });

    const body = await request.json();
    const { action, resource, resourceId, details } = body;

    const ip = request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ||
               request.headers.get('x-real-ip') || '';

    const log = await db.editLog.create({
      data: {
        userId: user.userId,
        username: user.username,
        action: action || 'update',
        resource: resource || '',
        resourceId: resourceId || '',
        details: details ? JSON.stringify(details) : '',
        ip,
      },
    });

    return NextResponse.json({ log });
  } catch (error) {
    console.error('EditLog POST error:', error);
    return NextResponse.json({ error: 'Erro ao criar log.' }, { status: 500 });
  }
}

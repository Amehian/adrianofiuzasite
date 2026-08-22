import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { withAuth, hashPassword, authenticateRequest } from '@/lib/admin-auth';

async function requireMaster(request: NextRequest): Promise<NextResponse | { success: true }> {
  const auth = await withAuth(request);
  if (!auth.success) return auth;

  const user = await authenticateRequest(request);
  if (!user) {
    return NextResponse.json({ error: 'Não autorizado.' }, { status: 401 });
  }

  const adminUser = await db.adminUser.findUnique({ where: { id: user.userId } });
  if (!adminUser || adminUser.role !== 'master') {
    return NextResponse.json({ error: 'Acesso negado. Apenas master pode gerenciar usuários.' }, { status: 403 });
  }

  return { success: true };
}

function excludePassword(user: Record<string, unknown>) {
  const { passwordHash, ...rest } = user;
  return rest;
}

function getClientIp(request: NextRequest): string {
  return request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ||
         request.headers.get('x-real-ip') || '';
}

export async function GET(request: NextRequest) {
  const auth = await withAuth(request);
  if (!auth.success) return auth;

  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get('id');

    if (id) {
      const user = await db.adminUser.findUnique({ where: { id } });
      if (!user) {
        return NextResponse.json({ error: 'Usuário não encontrado.' }, { status: 404 });
      }
      return NextResponse.json({ user: excludePassword(user as unknown as Record<string, unknown>) });
    }

    const users = await db.adminUser.findMany({
      orderBy: { createdAt: 'asc' },
    });
    return NextResponse.json({ users: users.map((u) => excludePassword(u as unknown as Record<string, unknown>)) });
  } catch (error) {
    console.error('Users GET error:', error);
    return NextResponse.json({ error: 'Erro ao buscar usuários.' }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  const master = await requireMaster(request);
  if (!master.success) return master;

  try {
    const body = await request.json();
    const { username, password, role, firstName, lastName } = body;

    if (!username || !password) {
      return NextResponse.json({ error: 'Username e password são obrigatórios.' }, { status: 400 });
    }

    const existing = await db.adminUser.findUnique({ where: { username } });
    if (existing) {
      return NextResponse.json({ error: 'Usuário já existe.' }, { status: 409 });
    }

    const ip = getClientIp(request);
    const user = await db.adminUser.create({
      data: {
        username,
        passwordHash: hashPassword(password),
        role: role || 'editor',
        firstName: firstName || '',
        lastName: lastName || '',
        lastIp: ip,
      },
    });

    // Log the creation
    const authUser = await authenticateRequest(request);
 if (authUser) {
      await db.editLog.create({
        data: {
          userId: authUser.userId,
          username: authUser.username,
          action: 'create',
          resource: 'users',
          resourceId: user.id,
          details: JSON.stringify({ username, role: role || 'editor', firstName, lastName }),
          ip,
        },
      });
    }

    return NextResponse.json({ user: excludePassword(user as unknown as Record<string, unknown>) });
  } catch (error) {
    console.error('Users POST error:', error);
    return NextResponse.json({ error: 'Erro ao criar usuário.' }, { status: 500 });
  }
}

export async function PUT(request: NextRequest) {
  const master = await requireMaster(request);
  if (!master.success) return master;

  try {
    const body = await request.json();
    const { id, username, password, role, firstName, lastName } = body;

    if (!id) {
      return NextResponse.json({ error: 'ID é obrigatório.' }, { status: 400 });
    }

    const ip = getClientIp(request);
    const data: Record<string, unknown> = {};
    if (username !== undefined) data.username = username;
    if (password !== undefined && password) data.passwordHash = hashPassword(password);
    if (role !== undefined) data.role = role;
    if (firstName !== undefined) data.firstName = firstName;
    if (lastName !== undefined) data.lastName = lastName;
    data.lastIp = ip;

    const user = await db.adminUser.update({
      where: { id },
      data,
    });

    // Log the update
    const authUser = await authenticateRequest(request);
    if (authUser) {
      await db.editLog.create({
        data: {
          userId: authUser.userId,
          username: authUser.username,
          action: 'update',
          resource: 'users',
          resourceId: id,
          details: JSON.stringify({ username, role, firstName, lastName }),
          ip,
        },
      });
    }

    return NextResponse.json({ user: excludePassword(user as unknown as Record<string, unknown>) });
  } catch (error) {
    console.error('Users PUT error:', error);
    return NextResponse.json({ error: 'Erro ao atualizar usuário.' }, { status: 500 });
  }
}

export async function DELETE(request: NextRequest) {
  const master = await requireMaster(request);
  if (!master.success) return master;

  try {
    // Accept ID from query params or body
    const { searchParams } = new URL(request.url);
    let id = searchParams.get('id');
    if (!id) {
      try {
        const body = await request.json();
        id = body.id;
      } catch { /* no body */ }
    }
    const authUser = await authenticateRequest(request);
    if (authUser) {
      await db.editLog.create({
        data: {
          userId: authUser.userId,
          username: authUser.username,
          action: 'delete',
          resource: 'users',
          resourceId: id,
          details: '',
          ip,
        },
      });
    }

    await db.adminUser.delete({ where: { id } });
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Users DELETE error:', error);
    return NextResponse.json({ error: 'Erro ao deletar usuário.' }, { status: 500 });
  }
}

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
    const { username, password, role } = body;

    if (!username || !password) {
      return NextResponse.json({ error: 'Username e password são obrigatórios.' }, { status: 400 });
    }

    const existing = await db.adminUser.findUnique({ where: { username } });
    if (existing) {
      return NextResponse.json({ error: 'Usuário já existe.' }, { status: 409 });
    }

    const user = await db.adminUser.create({
      data: {
        username,
        passwordHash: hashPassword(password),
        role: role || 'editor',
      },
    });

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
    const { id, username, password, role } = body;

    if (!id) {
      return NextResponse.json({ error: 'ID é obrigatório.' }, { status: 400 });
    }

    const data: Record<string, unknown> = {};
    if (username !== undefined) data.username = username;
    if (password !== undefined) data.passwordHash = hashPassword(password);
    if (role !== undefined) data.role = role;

    const user = await db.adminUser.update({
      where: { id },
      data,
    });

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
    const { searchParams } = new URL(request.url);
    const id = searchParams.get('id');

    if (!id) {
      return NextResponse.json({ error: 'ID é obrigatório.' }, { status: 400 });
    }

    await db.adminUser.delete({ where: { id } });
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Users DELETE error:', error);
    return NextResponse.json({ error: 'Erro ao deletar usuário.' }, { status: 500 });
  }
}

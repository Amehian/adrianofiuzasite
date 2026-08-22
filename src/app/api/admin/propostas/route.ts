import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { withAuth } from '@/lib/admin-auth';

const PROPOSTAS_KEY = 'propostas';

export async function GET() {
  try {
    const setting = await db.siteSetting.findUnique({ where: { id: PROPOSTAS_KEY } });
    const propostas = setting?.data ? JSON.parse(setting.data) : [];
    return NextResponse.json({ propostas });
  } catch (error) {
    console.error('Propostas GET error:', error);
    return NextResponse.json({ error: 'Erro ao buscar propostas' }, { status: 500 });
  }
}

export async function PUT(request: NextRequest) {
  const auth = await withAuth(request);
  if (!auth.success) return auth;

  try {
    const { propostas } = await request.json();

    await db.siteSetting.upsert({
      where: { id: PROPOSTAS_KEY },
      update: { data: JSON.stringify(propostas), updatedAt: new Date() },
      create: { id: PROPOSTAS_KEY, data: JSON.stringify(propostas) },
    });

    return NextResponse.json({ success: true, message: 'Propostas atualizadas' });
  } catch (error) {
    console.error('Propostas PUT error:', error);
    return NextResponse.json({ error: 'Erro ao salvar propostas' }, { status: 500 });
  }
}

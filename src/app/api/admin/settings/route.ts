import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { withAuth } from '@/lib/admin-auth';

export async function GET(request: NextRequest) {
  const auth = await withAuth(request);
  if (!auth.success) return auth;

  try {
    let settings = await db.siteSetting.findUnique({ where: { id: 'main' } });
    if (!settings) {
      settings = await db.siteSetting.create({
        data: { id: 'main', data: '{}' },
      });
    }
    return NextResponse.json({ settings: JSON.parse(settings.data) });
  } catch (error) {
    console.error('Settings GET error:', error);
    return NextResponse.json({ error: 'Erro ao buscar configuracoes' }, { status: 500 });
  }
}

export async function PUT(request: NextRequest) {
  const auth = await withAuth(request);
  if (!auth.success) return auth;

  try {
    const body = await request.json();
    const dataStr = JSON.stringify(body);

    await db.siteSetting.upsert({
      where: { id: 'main' },
      update: { data: dataStr, updatedAt: new Date() },
      create: { id: 'main', data: dataStr },
    });

    return NextResponse.json({ success: true, message: 'Configuracoes salvas' });
  } catch (error) {
    console.error('Settings PUT error:', error);
    return NextResponse.json({ error: 'Erro ao salvar configuracoes' }, { status: 500 });
  }
}

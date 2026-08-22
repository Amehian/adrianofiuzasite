import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { withAuth } from '@/lib/admin-auth';

export async function GET(request: NextRequest) {
  const auth = await withAuth(request);
  if (!auth.success) return auth;

  try {
    const items = await db.supporterVoice.findMany({
      orderBy: { order: 'asc' },
    });
    return NextResponse.json({ voices: items });
  } catch (error) {
    console.error('SupporterVoices GET error:', error);
    return NextResponse.json(
      { error: 'Erro ao buscar vozes de apoiadores.' },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  const auth = await withAuth(request);
  if (!auth.success) return auth;

  try {
    const body = await request.json();
    const { name, role, quote, photoUrl, order, isActive } = body;

    if (!name) {
      return NextResponse.json(
        { error: 'Nome é obrigatório.' },
        { status: 400 }
      );
    }

    const item = await db.supporterVoice.create({
      data: {
        name,
        role: role || '',
        quote: quote || '',
        photoUrl: photoUrl || '',
        order: order ?? 0,
        isActive: isActive ?? true,
      },
    });

    return NextResponse.json({ voice: item }, { status: 201 });
  } catch (error) {
    console.error('SupporterVoices POST error:', error);
    return NextResponse.json(
      { error: 'Erro ao criar voz de apoiador.' },
      { status: 500 }
    );
  }
}

export async function PUT(request: NextRequest) {
  const auth = await withAuth(request);
  if (!auth.success) return auth;

  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get('id');

    if (!id) {
      return NextResponse.json(
        { error: 'ID é obrigatório.' },
        { status: 400 }
      );
    }

    const body = await request.json();
    const { name, role, quote, photoUrl, order, isActive } = body;

    const item = await db.supporterVoice.update({
      where: { id },
      data: {
        ...(name !== undefined && { name }),
        ...(role !== undefined && { role }),
        ...(quote !== undefined && { quote }),
        ...(photoUrl !== undefined && { photoUrl }),
        ...(order !== undefined && { order }),
        ...(isActive !== undefined && { isActive }),
      },
    });

    return NextResponse.json({ voice: item });
  } catch (error) {
    console.error('SupporterVoices PUT error:', error);
    return NextResponse.json(
      { error: 'Erro ao atualizar voz de apoiador.' },
      { status: 500 }
    );
  }
}

export async function DELETE(request: NextRequest) {
  const auth = await withAuth(request);
  if (!auth.success) return auth;

  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get('id');

    if (!id) {
      return NextResponse.json(
        { error: 'ID é obrigatório.' },
        { status: 400 }
      );
    }

    await db.supporterVoice.delete({ where: { id } });

    return NextResponse.json({ success: true, message: 'Voz de apoiador removida.' });
  } catch (error) {
    console.error('SupporterVoices DELETE error:', error);
    return NextResponse.json(
      { error: 'Erro ao remover voz de apoiador.' },
      { status: 500 }
    );
  }
}

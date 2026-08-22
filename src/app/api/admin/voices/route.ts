import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { withAuth } from '@/lib/admin-auth';

export async function GET(request: NextRequest) {
  const auth = await withAuth(request);
  if (!auth.success) return auth;

  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get('id');
    const search = searchParams.get('search');

    if (id) {
      const item = await db.supporterVoice.findUnique({ where: { id } });
      if (!item) {
        return NextResponse.json({ error: 'Depoimento não encontrado.' }, { status: 404 });
      }
      return NextResponse.json({ voice: item });
    }

    const where: Record<string, unknown> = {};
    if (search) {
      where.OR = [
        { name: { contains: search } },
        { quote: { contains: search } },
      ];
    }

    const items = await db.supporterVoice.findMany({
      where,
      orderBy: { order: 'asc' },
    });
    return NextResponse.json({ voices: items });
  } catch (error) {
    console.error('Voices GET error:', error);
    return NextResponse.json({ error: 'Erro ao buscar depoimentos.' }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  const auth = await withAuth(request);
  if (!auth.success) return auth;

  try {
    const body = await request.json();
    const { name, role, quote, photoUrl, order, isActive } = body;

    let finalOrder = order;
    if (finalOrder === undefined || finalOrder === null) {
      const count = await db.supporterVoice.count();
      finalOrder = count;
    }

    const item = await db.supporterVoice.create({
      data: {
        name: name || '',
        role: role || '',
        quote: quote || '',
        photoUrl: photoUrl || '',
        order: finalOrder,
        isActive: isActive !== undefined ? isActive : true,
      },
    });

    return NextResponse.json({ voice: item });
  } catch (error) {
    console.error('Voices POST error:', error);
    return NextResponse.json({ error: 'Erro ao criar depoimento.' }, { status: 500 });
  }
}

export async function PUT(request: NextRequest) {
  const auth = await withAuth(request);
  if (!auth.success) return auth;

  try {
    const body = await request.json();
    const { id, name, role, quote, photoUrl, order, isActive } = body;

    if (!id) {
      return NextResponse.json({ error: 'ID é obrigatório.' }, { status: 400 });
    }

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
    console.error('Voices PUT error:', error);
    return NextResponse.json({ error: 'Erro ao atualizar depoimento.' }, { status: 500 });
  }
}

export async function DELETE(request: NextRequest) {
  const auth = await withAuth(request);
  if (!auth.success) return auth;

  try {
    const body = await request.json();
    const { id } = body;

    if (!id) {
      return NextResponse.json({ error: 'ID é obrigatório.' }, { status: 400 });
    }

    await db.supporterVoice.delete({ where: { id } });
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Voices DELETE error:', error);
    return NextResponse.json({ error: 'Erro ao deletar depoimento.' }, { status: 500 });
  }
}

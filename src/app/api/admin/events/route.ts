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
      const item = await db.event.findUnique({ where: { id } });
      if (!item) {
        return NextResponse.json({ error: 'Evento não encontrado.' }, { status: 404 });
      }
      return NextResponse.json({ event: item });
    }

    const where: Record<string, unknown> = {};
    if (search) {
      where.OR = [
        { title: { contains: search } },
        { description: { contains: search } },
        { location: { contains: search } },
      ];
    }

    const items = await db.event.findMany({
      where,
      orderBy: [{ order: 'asc' }, { date: 'asc' }],
    });
    return NextResponse.json({ events: items });
  } catch (error) {
    console.error('Events GET error:', error);
    return NextResponse.json({ error: 'Erro ao buscar eventos.' }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  const auth = await withAuth(request);
  if (!auth.success) return auth;

  try {
    const body = await request.json();
    const { title, description, date, location, link, type, important, order, isActive } = body;

    let finalOrder = order;
    if (finalOrder === undefined || finalOrder === null) {
      const count = await db.event.count();
      finalOrder = count;
    }

    const item = await db.event.create({
      data: {
        title: title || '',
        description: description || '',
        date: date || '',
        location: location || '',
        link: link || '',
        type: type || 'campaign',
        important: important || false,
        order: finalOrder,
        isActive: isActive !== undefined ? isActive : true,
      },
    });

    return NextResponse.json({ event: item });
  } catch (error) {
    console.error('Events POST error:', error);
    return NextResponse.json({ error: 'Erro ao criar evento.' }, { status: 500 });
  }
}

export async function PUT(request: NextRequest) {
  const auth = await withAuth(request);
  if (!auth.success) return auth;

  try {
    const body = await request.json();
    const { id, title, description, date, location, link, type, important, order, isActive } = body;

    if (!id) {
      return NextResponse.json({ error: 'ID é obrigatório.' }, { status: 400 });
    }

    const item = await db.event.update({
      where: { id },
      data: {
        ...(title !== undefined && { title }),
        ...(description !== undefined && { description }),
        ...(date !== undefined && { date }),
        ...(location !== undefined && { location }),
        ...(link !== undefined && { link }),
        ...(type !== undefined && { type }),
        ...(important !== undefined && { important }),
        ...(order !== undefined && { order }),
        ...(isActive !== undefined && { isActive }),
      },
    });

    return NextResponse.json({ event: item });
  } catch (error) {
    console.error('Events PUT error:', error);
    return NextResponse.json({ error: 'Erro ao atualizar evento.' }, { status: 500 });
  }
}

export async function DELETE(request: NextRequest) {
  const auth = await withAuth(request);
  if (!auth.success) return auth;

  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get('id');

    if (!id) {
      return NextResponse.json({ error: 'ID é obrigatório.' }, { status: 400 });
    }

    await db.event.delete({ where: { id } });
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Events DELETE error:', error);
    return NextResponse.json({ error: 'Erro ao deletar evento.' }, { status: 500 });
  }
}

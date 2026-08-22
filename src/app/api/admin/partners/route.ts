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
      const item = await db.partner.findUnique({ where: { id } });
      if (!item) {
        return NextResponse.json({ error: 'Parceiro não encontrado.' }, { status: 404 });
      }
      return NextResponse.json({ partner: item });
    }

    const where: Record<string, unknown> = {};
    if (search) {
      where.OR = [
        { name: { contains: search } },
        { short: { contains: search } },
      ];
    }

    const items = await db.partner.findMany({
      where,
      orderBy: { order: 'asc' },
    });
    return NextResponse.json({ partners: items });
  } catch (error) {
    console.error('Partners GET error:', error);
    return NextResponse.json({ error: 'Erro ao buscar parceiros.' }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  const auth = await withAuth(request);
  if (!auth.success) return auth;

  try {
    const body = await request.json();
    const { name, short, color, order, isActive } = body;

    let finalOrder = order;
    if (finalOrder === undefined || finalOrder === null) {
      const count = await db.partner.count();
      finalOrder = count;
    }

    const item = await db.partner.create({
      data: {
        name: name || '',
        short: short || '',
        color: color || '#ff8608',
        order: finalOrder,
        isActive: isActive !== undefined ? isActive : true,
      },
    });

    return NextResponse.json({ partner: item });
  } catch (error) {
    console.error('Partners POST error:', error);
    return NextResponse.json({ error: 'Erro ao criar parceiro.' }, { status: 500 });
  }
}

export async function PUT(request: NextRequest) {
  const auth = await withAuth(request);
  if (!auth.success) return auth;

  try {
    const body = await request.json();
    const { id, name, short, color, order, isActive } = body;

    if (!id) {
      return NextResponse.json({ error: 'ID é obrigatório.' }, { status: 400 });
    }

    const item = await db.partner.update({
      where: { id },
      data: {
        ...(name !== undefined && { name }),
        ...(short !== undefined && { short }),
        ...(color !== undefined && { color }),
        ...(order !== undefined && { order }),
        ...(isActive !== undefined && { isActive }),
      },
    });

    return NextResponse.json({ partner: item });
  } catch (error) {
    console.error('Partners PUT error:', error);
    return NextResponse.json({ error: 'Erro ao atualizar parceiro.' }, { status: 500 });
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

    await db.partner.delete({ where: { id } });
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Partners DELETE error:', error);
    return NextResponse.json({ error: 'Erro ao deletar parceiro.' }, { status: 500 });
  }
}

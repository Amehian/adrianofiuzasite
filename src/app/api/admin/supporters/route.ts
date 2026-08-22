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
      const item = await db.supporterWall.findUnique({ where: { id } });
      if (!item) {
        return NextResponse.json({ error: 'Apoiador não encontrado.' }, { status: 404 });
      }
      return NextResponse.json({ supporter: item });
    }

    const where: Record<string, unknown> = {};
    if (search) {
      where.OR = [
        { name: { contains: search } },
        { message: { contains: search } },
      ];
    }

    const items = await db.supporterWall.findMany({
      where,
      orderBy: { order: 'asc' },
    });
    return NextResponse.json({ supporters: items });
  } catch (error) {
    console.error('Supporters GET error:', error);
    return NextResponse.json({ error: 'Erro ao buscar apoiadores.' }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  const auth = await withAuth(request);
  if (!auth.success) return auth;

  try {
    const body = await request.json();
    const { name, message, photoUrl, donationLink, order, isActive } = body;

    let finalOrder = order;
    if (finalOrder === undefined || finalOrder === null) {
      const count = await db.supporterWall.count();
      finalOrder = count;
    }

    const item = await db.supporterWall.create({
      data: {
        name: name || '',
        message: message || '',
        photoUrl: photoUrl || '',
        donationLink: donationLink || '',
        order: finalOrder,
        isActive: isActive !== undefined ? isActive : true,
      },
    });

    return NextResponse.json({ supporter: item });
  } catch (error) {
    console.error('Supporters POST error:', error);
    return NextResponse.json({ error: 'Erro ao criar apoiador.' }, { status: 500 });
  }
}

export async function PUT(request: NextRequest) {
  const auth = await withAuth(request);
  if (!auth.success) return auth;

  try {
    const body = await request.json();
    const { id, name, message, photoUrl, donationLink, order, isActive } = body;

    if (!id) {
      return NextResponse.json({ error: 'ID é obrigatório.' }, { status: 400 });
    }

    const item = await db.supporterWall.update({
      where: { id },
      data: {
        ...(name !== undefined && { name }),
        ...(message !== undefined && { message }),
        ...(photoUrl !== undefined && { photoUrl }),
        ...(donationLink !== undefined && { donationLink }),
        ...(order !== undefined && { order }),
        ...(isActive !== undefined && { isActive }),
      },
    });

    return NextResponse.json({ supporter: item });
  } catch (error) {
    console.error('Supporters PUT error:', error);
    return NextResponse.json({ error: 'Erro ao atualizar apoiador.' }, { status: 500 });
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

    await db.supporterWall.delete({ where: { id } });
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Supporters DELETE error:', error);
    return NextResponse.json({ error: 'Erro ao deletar apoiador.' }, { status: 500 });
  }
}

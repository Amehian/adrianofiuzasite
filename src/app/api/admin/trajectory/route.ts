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
      const item = await db.trajectoryItem.findUnique({ where: { id } });
      if (!item) {
        return NextResponse.json({ error: 'Item de trajetória não encontrado.' }, { status: 404 });
      }
      return NextResponse.json({ trajectory: item });
    }

    const where: Record<string, unknown> = {};
    if (search) {
      where.OR = [
        { title: { contains: search } },
        { description: { contains: search } },
      ];
    }

    const items = await db.trajectoryItem.findMany({
      where,
      orderBy: { order: 'asc' },
    });
    return NextResponse.json({ trajectory: items });
  } catch (error) {
    console.error('Trajectory GET error:', error);
    return NextResponse.json({ error: 'Erro ao buscar trajetória.' }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  const auth = await withAuth(request);
  if (!auth.success) return auth;

  try {
    const body = await request.json();
    const { year, title, description, imageUrl, order, isActive } = body;

    let finalOrder = order;
    if (finalOrder === undefined || finalOrder === null) {
      const count = await db.trajectoryItem.count();
      finalOrder = count;
    }

    const item = await db.trajectoryItem.create({
      data: {
        year: year || '',
        title: title || '',
        description: description || '',
        imageUrl: imageUrl || '',
        order: finalOrder,
        isActive: isActive !== undefined ? isActive : true,
      },
    });

    return NextResponse.json({ trajectory: item });
  } catch (error) {
    console.error('Trajectory POST error:', error);
    return NextResponse.json({ error: 'Erro ao criar item de trajetória.' }, { status: 500 });
  }
}

export async function PUT(request: NextRequest) {
  const auth = await withAuth(request);
  if (!auth.success) return auth;

  try {
    const body = await request.json();
    const { id, year, title, description, imageUrl, order, isActive } = body;

    if (!id) {
      return NextResponse.json({ error: 'ID é obrigatório.' }, { status: 400 });
    }

    const item = await db.trajectoryItem.update({
      where: { id },
      data: {
        ...(year !== undefined && { year }),
        ...(title !== undefined && { title }),
        ...(description !== undefined && { description }),
        ...(imageUrl !== undefined && { imageUrl }),
        ...(order !== undefined && { order }),
        ...(isActive !== undefined && { isActive }),
      },
    });

    return NextResponse.json({ trajectory: item });
  } catch (error) {
    console.error('Trajectory PUT error:', error);
    return NextResponse.json({ error: 'Erro ao atualizar item de trajetória.' }, { status: 500 });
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

    await db.trajectoryItem.delete({ where: { id } });
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Trajectory DELETE error:', error);
    return NextResponse.json({ error: 'Erro ao deletar item de trajetória.' }, { status: 500 });
  }
}

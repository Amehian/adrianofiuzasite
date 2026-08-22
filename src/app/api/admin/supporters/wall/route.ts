import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { withAuth } from '@/lib/admin-auth';

export async function GET(request: NextRequest) {
  const auth = await withAuth(request);
  if (!auth.success) return auth;

  try {
    const items = await db.supporterWall.findMany({
      orderBy: { order: 'asc' },
    });
    return NextResponse.json({ wall: items });
  } catch (error) {
    console.error('SupporterWall GET error:', error);
    return NextResponse.json(
      { error: 'Erro ao buscar mural de apoiadores.' },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  const auth = await withAuth(request);
  if (!auth.success) return auth;

  try {
    const body = await request.json();
    const { name, message, photoUrl, donationLink, order, isActive } = body;

    if (!name) {
      return NextResponse.json(
        { error: 'Nome é obrigatório.' },
        { status: 400 }
      );
    }

    const item = await db.supporterWall.create({
      data: {
        name,
        message: message || '',
        photoUrl: photoUrl || '',
        donationLink: donationLink || '',
        order: order ?? 0,
        isActive: isActive ?? true,
      },
    });

    return NextResponse.json({ wall: item }, { status: 201 });
  } catch (error) {
    console.error('SupporterWall POST error:', error);
    return NextResponse.json(
      { error: 'Erro ao criar item do mural.' },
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
    const { name, message, photoUrl, donationLink, order, isActive } = body;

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

    return NextResponse.json({ wall: item });
  } catch (error) {
    console.error('SupporterWall PUT error:', error);
    return NextResponse.json(
      { error: 'Erro ao atualizar item do mural.' },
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

    await db.supporterWall.delete({ where: { id } });

    return NextResponse.json({ success: true, message: 'Item do mural removido.' });
  } catch (error) {
    console.error('SupporterWall DELETE error:', error);
    return NextResponse.json(
      { error: 'Erro ao remover item do mural.' },
      { status: 500 }
    );
  }
}

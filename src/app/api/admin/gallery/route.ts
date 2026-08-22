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
      const item = await db.galleryItem.findUnique({ where: { id } });
      if (!item) {
        return NextResponse.json({ error: 'Item da galeria não encontrado.' }, { status: 404 });
      }
      return NextResponse.json({ item });
    }

    const where: Record<string, unknown> = {};
    if (search) {
      where.OR = [
        { title: { contains: search } },
        { caption: { contains: search } },
      ];
    }

    const items = await db.galleryItem.findMany({
      where,
      orderBy: { order: 'asc' },
    });
    return NextResponse.json({ items });
  } catch (error) {
    console.error('Gallery GET error:', error);
    return NextResponse.json({ error: 'Erro ao buscar galeria.' }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  const auth = await withAuth(request);
  if (!auth.success) return auth;

  try {
    const body = await request.json();
    const { title, type, url, thumbnailUrl, caption, featured, order, isActive } = body;

    let finalOrder = order;
    if (finalOrder === undefined || finalOrder === null) {
      const count = await db.galleryItem.count();
      finalOrder = count;
    }

    const item = await db.galleryItem.create({
      data: {
        title: title || '',
        type: type || 'photo',
        url: url || '',
        thumbnailUrl: thumbnailUrl || '',
        caption: caption || '',
        featured: featured || false,
        order: finalOrder,
        isActive: isActive !== undefined ? isActive : true,
      },
    });

    return NextResponse.json({ item });
  } catch (error) {
    console.error('Gallery POST error:', error);
    return NextResponse.json({ error: 'Erro ao criar item da galeria.' }, { status: 500 });
  }
}

export async function PUT(request: NextRequest) {
  const auth = await withAuth(request);
  if (!auth.success) return auth;

  try {
    const body = await request.json();
    const { id, title, type, url, thumbnailUrl, caption, featured, order, isActive } = body;

    if (!id) {
      return NextResponse.json({ error: 'ID é obrigatório.' }, { status: 400 });
    }

    const item = await db.galleryItem.update({
      where: { id },
      data: {
        ...(title !== undefined && { title }),
        ...(type !== undefined && { type }),
        ...(url !== undefined && { url }),
        ...(thumbnailUrl !== undefined && { thumbnailUrl }),
        ...(caption !== undefined && { caption }),
        ...(featured !== undefined && { featured }),
        ...(order !== undefined && { order }),
        ...(isActive !== undefined && { isActive }),
      },
    });

    return NextResponse.json({ item });
  } catch (error) {
    console.error('Gallery PUT error:', error);
    return NextResponse.json({ error: 'Erro ao atualizar item da galeria.' }, { status: 500 });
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

    await db.galleryItem.delete({ where: { id } });
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Gallery DELETE error:', error);
    return NextResponse.json({ error: 'Erro ao deletar item da galeria.' }, { status: 500 });
  }
}

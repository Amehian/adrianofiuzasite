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
      const item = await db.newsItem.findUnique({ where: { id } });
      if (!item) {
        return NextResponse.json({ error: 'Notícia não encontrada.' }, { status: 404 });
      }
      return NextResponse.json({ news: item });
    }

    const where: Record<string, unknown> = {};
    if (search) {
      where.OR = [
        { title: { contains: search } },
        { content: { contains: search } },
      ];
    }

    const news = await db.newsItem.findMany({
      where,
      orderBy: [{ order: 'asc' }, { date: 'desc' }],
    });
    return NextResponse.json({ news });
  } catch (error) {
    console.error('News GET error:', error);
    return NextResponse.json({ error: 'Erro ao buscar notícias.' }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  const auth = await withAuth(request);
  if (!auth.success) return auth;

  try {
    const body = await request.json();
    const { title, content, imageUrl, date, order, isActive } = body;

    let finalOrder = order;
    if (finalOrder === undefined || finalOrder === null) {
      const count = await db.newsItem.count();
      finalOrder = count;
    }

    const item = await db.newsItem.create({
      data: {
        title: title || '',
        content: content || '',
        imageUrl: imageUrl || '',
        date: date || '',
        order: finalOrder,
        isActive: isActive !== undefined ? isActive : true,
      },
    });

    return NextResponse.json({ news: item });
  } catch (error) {
    console.error('News POST error:', error);
    return NextResponse.json({ error: 'Erro ao criar notícia.' }, { status: 500 });
  }
}

export async function PUT(request: NextRequest) {
  const auth = await withAuth(request);
  if (!auth.success) return auth;

  try {
    const body = await request.json();
    const { id, title, content, imageUrl, date, order, isActive } = body;

    if (!id) {
      return NextResponse.json({ error: 'ID é obrigatório.' }, { status: 400 });
    }

    const item = await db.newsItem.update({
      where: { id },
      data: {
        ...(title !== undefined && { title }),
        ...(content !== undefined && { content }),
        ...(imageUrl !== undefined && { imageUrl }),
        ...(date !== undefined && { date }),
        ...(order !== undefined && { order }),
        ...(isActive !== undefined && { isActive }),
      },
    });

    return NextResponse.json({ news: item });
  } catch (error) {
    console.error('News PUT error:', error);
    return NextResponse.json({ error: 'Erro ao atualizar notícia.' }, { status: 500 });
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

    await db.newsItem.delete({ where: { id } });
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('News DELETE error:', error);
    return NextResponse.json({ error: 'Erro ao deletar notícia.' }, { status: 500 });
  }
}

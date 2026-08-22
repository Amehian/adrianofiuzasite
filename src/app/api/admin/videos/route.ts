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
      const item = await db.campaignVideo.findUnique({ where: { id } });
      if (!item) {
        return NextResponse.json({ error: 'Vídeo não encontrado.' }, { status: 404 });
      }
      return NextResponse.json({ video: item });
    }

    const where: Record<string, unknown> = {};
    if (search) {
      where.title = { contains: search };
    }

    const videos = await db.campaignVideo.findMany({
      where,
      orderBy: { order: 'asc' },
    });
    return NextResponse.json({ videos });
  } catch (error) {
    console.error('Videos GET error:', error);
    return NextResponse.json({ error: 'Erro ao buscar vídeos.' }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  const auth = await withAuth(request);
  if (!auth.success) return auth;

  try {
    const body = await request.json();
    const { title, url, thumbnailUrl, order, isActive } = body;

    let finalOrder = order;
    if (finalOrder === undefined || finalOrder === null) {
      const count = await db.campaignVideo.count();
      finalOrder = count;
    }

    const video = await db.campaignVideo.create({
      data: {
        title: title || '',
        url: url || '',
        thumbnailUrl: thumbnailUrl || '',
        order: finalOrder,
        isActive: isActive !== undefined ? isActive : true,
      },
    });

    return NextResponse.json({ video });
  } catch (error) {
    console.error('Videos POST error:', error);
    return NextResponse.json({ error: 'Erro ao criar vídeo.' }, { status: 500 });
  }
}

export async function PUT(request: NextRequest) {
  const auth = await withAuth(request);
  if (!auth.success) return auth;

  try {
    const body = await request.json();
    const { id, title, url, thumbnailUrl, order, isActive } = body;

    if (!id) {
      return NextResponse.json({ error: 'ID é obrigatório.' }, { status: 400 });
    }

    const video = await db.campaignVideo.update({
      where: { id },
      data: {
        ...(title !== undefined && { title }),
        ...(url !== undefined && { url }),
        ...(thumbnailUrl !== undefined && { thumbnailUrl }),
        ...(order !== undefined && { order }),
        ...(isActive !== undefined && { isActive }),
      },
    });

    return NextResponse.json({ video });
  } catch (error) {
    console.error('Videos PUT error:', error);
    return NextResponse.json({ error: 'Erro ao atualizar vídeo.' }, { status: 500 });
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

    await db.campaignVideo.delete({ where: { id } });
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Videos DELETE error:', error);
    return NextResponse.json({ error: 'Erro ao deletar vídeo.' }, { status: 500 });
  }
}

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
      const item = await db.socialLink.findUnique({ where: { id } });
      if (!item) {
        return NextResponse.json({ error: 'Link social não encontrado.' }, { status: 404 });
      }
      return NextResponse.json({ link: item });
    }

    const where: Record<string, unknown> = {};
    if (search) {
      where.OR = [
        { platform: { contains: search } },
        { label: { contains: search } },
      ];
    }

    const items = await db.socialLink.findMany({
      where,
      orderBy: { order: 'asc' },
    });
    return NextResponse.json({ links: items });
  } catch (error) {
    console.error('SocialLinks GET error:', error);
    return NextResponse.json({ error: 'Erro ao buscar links sociais.' }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  const auth = await withAuth(request);
  if (!auth.success) return auth;

  try {
    const body = await request.json();
    const { platform, url, icon, label, order, isActive } = body;

    let finalOrder = order;
    if (finalOrder === undefined || finalOrder === null) {
      const count = await db.socialLink.count();
      finalOrder = count;
    }

    const item = await db.socialLink.create({
      data: {
        platform: platform || '',
        url: url || '',
        icon: icon || '',
        label: label || '',
        order: finalOrder,
        isActive: isActive !== undefined ? isActive : true,
      },
    });

    return NextResponse.json({ link: item });
  } catch (error) {
    console.error('SocialLinks POST error:', error);
    return NextResponse.json({ error: 'Erro ao criar link social.' }, { status: 500 });
  }
}

export async function PUT(request: NextRequest) {
  const auth = await withAuth(request);
  if (!auth.success) return auth;

  try {
    const body = await request.json();
    const { id, platform, url, icon, label, order, isActive } = body;

    if (!id) {
      return NextResponse.json({ error: 'ID é obrigatório.' }, { status: 400 });
    }

    const item = await db.socialLink.update({
      where: { id },
      data: {
        ...(platform !== undefined && { platform }),
        ...(url !== undefined && { url }),
        ...(icon !== undefined && { icon }),
        ...(label !== undefined && { label }),
        ...(order !== undefined && { order }),
        ...(isActive !== undefined && { isActive }),
      },
    });

    return NextResponse.json({ link: item });
  } catch (error) {
    console.error('SocialLinks PUT error:', error);
    return NextResponse.json({ error: 'Erro ao atualizar link social.' }, { status: 500 });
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

    await db.socialLink.delete({ where: { id } });
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('SocialLinks DELETE error:', error);
    return NextResponse.json({ error: 'Erro ao deletar link social.' }, { status: 500 });
  }
}

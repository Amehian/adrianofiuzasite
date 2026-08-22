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
      const item = await db.document.findUnique({ where: { id } });
      if (!item) {
        return NextResponse.json({ error: 'Documento não encontrado.' }, { status: 404 });
      }
      return NextResponse.json({ document: item });
    }

    const where: Record<string, unknown> = {};
    if (search) {
      where.OR = [
        { title: { contains: search } },
        { description: { contains: search } },
        { category: { contains: search } },
      ];
    }

    const items = await db.document.findMany({
      where,
      orderBy: { order: 'asc' },
    });
    return NextResponse.json({ documents: items });
  } catch (error) {
    console.error('Documents GET error:', error);
    return NextResponse.json({ error: 'Erro ao buscar documentos.' }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  const auth = await withAuth(request);
  if (!auth.success) return auth;

  try {
    const body = await request.json();
    const { title, description, fileUrl, category, order, isActive } = body;

    let finalOrder = order;
    if (finalOrder === undefined || finalOrder === null) {
      const count = await db.document.count();
      finalOrder = count;
    }

    const item = await db.document.create({
      data: {
        title: title || '',
        description: description || '',
        fileUrl: fileUrl || '',
        category: category || 'geral',
        order: finalOrder,
        isActive: isActive !== undefined ? isActive : true,
      },
    });

    return NextResponse.json({ document: item });
  } catch (error) {
    console.error('Documents POST error:', error);
    return NextResponse.json({ error: 'Erro ao criar documento.' }, { status: 500 });
  }
}

export async function PUT(request: NextRequest) {
  const auth = await withAuth(request);
  if (!auth.success) return auth;

  try {
    const body = await request.json();
    const { id, title, description, fileUrl, category, order, isActive } = body;

    if (!id) {
      return NextResponse.json({ error: 'ID é obrigatório.' }, { status: 400 });
    }

    const item = await db.document.update({
      where: { id },
      data: {
        ...(title !== undefined && { title }),
        ...(description !== undefined && { description }),
        ...(fileUrl !== undefined && { fileUrl }),
        ...(category !== undefined && { category }),
        ...(order !== undefined && { order }),
        ...(isActive !== undefined && { isActive }),
      },
    });

    return NextResponse.json({ document: item });
  } catch (error) {
    console.error('Documents PUT error:', error);
    return NextResponse.json({ error: 'Erro ao atualizar documento.' }, { status: 500 });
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

    await db.document.delete({ where: { id } });
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Documents DELETE error:', error);
    return NextResponse.json({ error: 'Erro ao deletar documento.' }, { status: 500 });
  }
}

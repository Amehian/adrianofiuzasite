import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { withAuth } from '@/lib/admin-auth';

export async function GET(request: NextRequest) {
  const auth = await withAuth(request);
  if (!auth.success) return auth;

  try {
    const items = await db.project.findMany({
      orderBy: { order: 'asc' },
    });
    return NextResponse.json({ projects: items });
  } catch (error) {
    console.error('Projects GET error:', error);
    return NextResponse.json(
      { error: 'Erro ao buscar projetos.' },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  const auth = await withAuth(request);
  if (!auth.success) return auth;

  try {
    const body = await request.json();
    const { title, description, category, icon, igLink, credits, images, order, isActive } = body;

    if (!title) {
      return NextResponse.json(
        { error: 'Título é obrigatório.' },
        { status: 400 }
      );
    }

    const item = await db.project.create({
      data: {
        title,
        description: description || '',
        category: category || 'cultura',
        icon: icon || '',
        igLink: igLink || '',
        credits: credits || '',
        images: images ? (typeof images === 'object' ? JSON.stringify(images) : images) : '[]',
        order: order ?? 0,
        isActive: isActive ?? true,
      },
    });

    return NextResponse.json({ project: item }, { status: 201 });
  } catch (error) {
    console.error('Projects POST error:', error);
    return NextResponse.json(
      { error: 'Erro ao criar projeto.' },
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
    const { title, description, category, icon, igLink, credits, images, order, isActive } = body;

    const item = await db.project.update({
      where: { id },
      data: {
        ...(title !== undefined && { title }),
        ...(description !== undefined && { description }),
        ...(category !== undefined && { category }),
        ...(icon !== undefined && { icon }),
        ...(igLink !== undefined && { igLink }),
        ...(credits !== undefined && { credits }),
        ...(images !== undefined && { images: typeof images === 'object' ? JSON.stringify(images) : images }),
        ...(order !== undefined && { order }),
        ...(isActive !== undefined && { isActive }),
      },
    });

    return NextResponse.json({ project: item });
  } catch (error) {
    console.error('Projects PUT error:', error);
    return NextResponse.json(
      { error: 'Erro ao atualizar projeto.' },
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

    await db.project.delete({ where: { id } });

    return NextResponse.json({ success: true, message: 'Projeto removido.' });
  } catch (error) {
    console.error('Projects DELETE error:', error);
    return NextResponse.json(
      { error: 'Erro ao remover projeto.' },
      { status: 500 }
    );
  }
}

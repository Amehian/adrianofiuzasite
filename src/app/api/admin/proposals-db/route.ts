import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { withAuth } from '@/lib/admin-auth';

export async function GET(request: NextRequest) {
  const auth = await withAuth(request);
  if (!auth.success) return auth;

  try {
    const items = await db.proposal.findMany({
      orderBy: { order: 'asc' },
    });
    return NextResponse.json({ proposals: items });
  } catch (error) {
    console.error('Proposals GET error:', error);
    return NextResponse.json(
      { error: 'Erro ao buscar propostas.' },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  const auth = await withAuth(request);
  if (!auth.success) return auth;

  try {
    const body = await request.json();
    const { icon, title, message, items, order, isActive } = body;

    if (!title) {
      return NextResponse.json(
        { error: 'Título é obrigatório.' },
        { status: 400 }
      );
    }

    const item = await db.proposal.create({
      data: {
        icon: icon || '',
        title,
        message: message || '',
        items: items ? (typeof items === 'object' ? JSON.stringify(items) : items) : '[]',
        order: order ?? 0,
        isActive: isActive ?? true,
      },
    });

    return NextResponse.json({ proposal: item }, { status: 201 });
  } catch (error) {
    console.error('Proposals POST error:', error);
    return NextResponse.json(
      { error: 'Erro ao criar proposta.' },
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
    const { icon, title, message, items, order, isActive } = body;

    const item = await db.proposal.update({
      where: { id },
      data: {
        ...(icon !== undefined && { icon }),
        ...(title !== undefined && { title }),
        ...(message !== undefined && { message }),
        ...(items !== undefined && { items: typeof items === 'object' ? JSON.stringify(items) : items }),
        ...(order !== undefined && { order }),
        ...(isActive !== undefined && { isActive }),
      },
    });

    return NextResponse.json({ proposal: item });
  } catch (error) {
    console.error('Proposals PUT error:', error);
    return NextResponse.json(
      { error: 'Erro ao atualizar proposta.' },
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

    await db.proposal.delete({ where: { id } });

    return NextResponse.json({ success: true, message: 'Proposta removida.' });
  } catch (error) {
    console.error('Proposals DELETE error:', error);
    return NextResponse.json(
      { error: 'Erro ao remover proposta.' },
      { status: 500 }
    );
  }
}

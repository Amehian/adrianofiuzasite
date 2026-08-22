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
      const item = await db.fAQ.findUnique({ where: { id } });
      if (!item) {
        return NextResponse.json({ error: 'FAQ não encontrada.' }, { status: 404 });
      }
      return NextResponse.json({ faq: item });
    }

    const where: Record<string, unknown> = {};
    if (search) {
      where.OR = [
        { question: { contains: search } },
        { answer: { contains: search } },
      ];
    }

    const items = await db.fAQ.findMany({
      where,
      orderBy: { order: 'asc' },
    });
    return NextResponse.json({ faqs: items });
  } catch (error) {
    console.error('FAQs GET error:', error);
    return NextResponse.json({ error: 'Erro ao buscar FAQs.' }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  const auth = await withAuth(request);
  if (!auth.success) return auth;

  try {
    const body = await request.json();
    const { question, answer, order, isActive } = body;

    let finalOrder = order;
    if (finalOrder === undefined || finalOrder === null) {
      const count = await db.fAQ.count();
      finalOrder = count;
    }

    const item = await db.fAQ.create({
      data: {
        question: question || '',
        answer: answer || '',
        order: finalOrder,
        isActive: isActive !== undefined ? isActive : true,
      },
    });

    return NextResponse.json({ faq: item });
  } catch (error) {
    console.error('FAQs POST error:', error);
    return NextResponse.json({ error: 'Erro ao criar FAQ.' }, { status: 500 });
  }
}

export async function PUT(request: NextRequest) {
  const auth = await withAuth(request);
  if (!auth.success) return auth;

  try {
    const body = await request.json();
    const { id, question, answer, order, isActive } = body;

    if (!id) {
      return NextResponse.json({ error: 'ID é obrigatório.' }, { status: 400 });
    }

    const item = await db.fAQ.update({
      where: { id },
      data: {
        ...(question !== undefined && { question }),
        ...(answer !== undefined && { answer }),
        ...(order !== undefined && { order }),
        ...(isActive !== undefined && { isActive }),
      },
    });

    return NextResponse.json({ faq: item });
  } catch (error) {
    console.error('FAQs PUT error:', error);
    return NextResponse.json({ error: 'Erro ao atualizar FAQ.' }, { status: 500 });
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

    await db.fAQ.delete({ where: { id } });
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('FAQs DELETE error:', error);
    return NextResponse.json({ error: 'Erro ao deletar FAQ.' }, { status: 500 });
  }
}

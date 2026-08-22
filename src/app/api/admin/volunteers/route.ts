import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { authenticateRequest } from '@/lib/admin-auth';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const search = searchParams.get('search') || '';
    const ra = searchParams.get('ra') || '';
    const area = searchParams.get('area') || '';
    const page = parseInt(searchParams.get('page') || '1');
    const limit = Math.min(parseInt(searchParams.get('limit') || '20'), 100);

    const where: Record<string, unknown> = {};
    if (search) {
      where.OR = [
        { nome: { contains: search } },
        { whatsapp: { contains: search } },
      ];
    }
    if (ra) where.ra = ra;
    if (area) where.area = area;

    const [volunteers, total] = await Promise.all([
      db.volunteer.findMany({
        where,
        orderBy: { createdAt: 'desc' },
        skip: (page - 1) * limit,
        take: limit,
      }),
      db.volunteer.count({ where }),
    ]);

    const ras = await db.volunteer.groupBy({
      by: ['ra'],
      _count: true,
      orderBy: { _count: { ra: 'desc' } },
    });

    const areas = await db.volunteer.groupBy({
      by: ['area'],
      _count: true,
      orderBy: { _count: { area: 'desc' } },
    });

    return NextResponse.json({
      volunteers,
      total,
      page,
      totalPages: Math.ceil(total / limit),
      stats: {
        byRA: ras.map((r) => ({ ra: r.ra, count: r._count })),
        byArea: areas.map((a) => ({ area: a.area, count: a._count })),
      },
    });
  } catch {
    return NextResponse.json({ error: 'Erro ao buscar voluntários.' }, { status: 500 });
  }
}

export async function DELETE(request: NextRequest) {
  try {
    const user = await authenticateRequest(request);
    if (!user) {
      return NextResponse.json({ error: 'Não autorizado.' }, { status: 401 });
    }
    const { searchParams } = new URL(request.url);
    const id = searchParams.get('id');
    if (!id) {
      return NextResponse.json({ error: 'ID obrigatório.' }, { status: 400 });
    }
    await db.volunteer.delete({ where: { id } });
    return NextResponse.json({ success: true });
  } catch {
    return NextResponse.json({ error: 'Erro ao excluir voluntário.' }, { status: 500 });
  }
}

import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { authenticateRequest } from '@/lib/admin-auth';

export async function GET(request: NextRequest) {
  try {
    const user = await authenticateRequest(request);
    if (!user) {
      return NextResponse.json({ error: 'Não autorizado.' }, { status: 401 });
    }

    const [volunteerCount, newsletterCount, projectCount, mediaCount, recentVolunteers, ras, areas] =
      await Promise.all([
        db.volunteer.count(),
        db.newsletterSubscriber.count(),
        db.project.count(),
        db.mediaItem.count(),
        db.volunteer.findMany({
          orderBy: { createdAt: 'desc' },
          take: 10,
        }),
        db.volunteer.groupBy({ by: ['ra'], _count: true, orderBy: { _count: { ra: 'desc' } } }),
        db.volunteer.groupBy({ by: ['area'], _count: true, orderBy: { _count: { area: 'desc' } } }),
      ]);

    let donorData: { total: number; donors: unknown[] } = { total: 0, donors: [] };
    try {
      const donorRes = await fetch('https://api.euapoio.vc/api/public/campaigns/6518/donations', {
        next: { revalidate: 300 },
      });
      if (donorRes.ok) {
        const donorJson = await donorRes.json();
        donorData = {
          total: donorJson.donations?.length || 0,
          donors: (donorJson.donations || []).slice(0, 10),
        };
      }
    } catch {
      // External API unavailable
    }

    return NextResponse.json({
      stats: {
        volunteerCount,
        newsletterCount,
        projectCount,
        mediaCount,
        donorCount: donorData.total,
      },
      recentVolunteers,
      recentNewsletter: await db.newsletterSubscriber.findMany({
        orderBy: { createdAt: 'desc' },
        take: 10,
      }),
      byRA: ras.map((r) => ({ ra: r.ra, count: r._count })),
      byArea: areas.map((a) => ({ area: a.area, count: a._count })),
      donorData,
    });
  } catch {
    return NextResponse.json({ error: 'Erro ao carregar dashboard.' }, { status: 500 });
  }
}

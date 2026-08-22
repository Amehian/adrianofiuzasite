import { NextResponse } from 'next/server';
import { db } from '@/lib/db';

export async function GET() {
  try {
    const [
      candidate,
      videos,
      news,
      trajectory,
      supporterVoices,
      supporterWall,
      gallery,
      events,
      socialLinks,
      documents,
      projects,
      proposals,
    ] = await Promise.all([
      db.candidateProfile.findUnique({ where: { id: 'main' } }),
      db.campaignVideo.findMany({
        where: { isActive: true },
        orderBy: { order: 'asc' },
      }),
      db.newsItem.findMany({
        where: { isActive: true },
        orderBy: { order: 'asc' },
      }),
      db.trajectoryItem.findMany({
        where: { isActive: true },
        orderBy: { order: 'asc' },
      }),
      db.supporterVoice.findMany({
        where: { isActive: true },
        orderBy: { order: 'asc' },
      }),
      db.supporterWall.findMany({
        where: { isActive: true },
        orderBy: { order: 'asc' },
      }),
      db.galleryItem.findMany({
        where: { isActive: true },
        orderBy: { order: 'asc' },
      }),
      db.event.findMany({
        where: { isActive: true },
        orderBy: { order: 'asc' },
      }),
      db.socialLink.findMany({
        where: { isActive: true },
        orderBy: { order: 'asc' },
      }),
      db.document.findMany({
        where: { isActive: true },
        orderBy: { order: 'asc' },
      }),
      db.project.findMany({
        where: { isActive: true },
        orderBy: { order: 'asc' },
      }),
      db.proposal.findMany({
        where: { isActive: true },
        orderBy: { order: 'asc' },
      }),
    ]);

    return NextResponse.json({
      candidate,
      videos,
      news,
      trajectory,
      supporterVoices,
      supporterWall,
      gallery,
      events,
      socialLinks,
      documents,
      projects,
      proposals,
    });
  } catch (error) {
    console.error('Site data GET error:', error);
    return NextResponse.json(
      { error: 'Erro ao carregar dados do site.' },
      { status: 500 }
    );
  }
}

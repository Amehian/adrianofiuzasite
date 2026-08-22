import { NextResponse } from 'next/server';
import { db } from '@/lib/db';

const donorCache = { data: null as unknown, ts: 0 };

export async function GET() {
  try {
    const [
      volunteerCount,
      newsletterCount,
      candidate,
      proposals,
      trajectory,
      voices,
      news,
      gallery,
      events,
      socialLinks,
      documents,
      projects,
      partners,
      faqs,
      supporters,
      settings,
      otherInitSetting,
    ] = await Promise.all([
      db.volunteer.count(),
      db.newsletterSubscriber.count(),
      db.candidateProfile.findUnique({ where: { id: 'main' } }),
      db.proposal.findMany({ where: { isActive: true }, orderBy: [{ order: 'asc' }] }),
      db.trajectoryItem.findMany({ where: { isActive: true }, orderBy: [{ order: 'asc' }] }),
      db.supporterVoice.findMany({ where: { isActive: true }, orderBy: [{ order: 'asc' }] }),
      db.newsItem.findMany({ where: { isActive: true }, orderBy: [{ order: 'asc' }] }),
      db.galleryItem.findMany({ where: { isActive: true }, orderBy: [{ order: 'asc' }] }),
      db.event.findMany({ where: { isActive: true }, orderBy: [{ order: 'asc' }] }),
      db.socialLink.findMany({ where: { isActive: true }, orderBy: [{ order: 'asc' }] }),
      db.document.findMany({ where: { isActive: true }, orderBy: [{ order: 'asc' }] }),
      db.project.findMany({ where: { isActive: true }, orderBy: [{ order: 'asc' }] }),
      db.partner.findMany({ where: { isActive: true }, orderBy: [{ order: 'asc' }] }),
      db.fAQ.findMany({ where: { isActive: true }, orderBy: [{ order: 'asc' }] }),
      db.supporterWall.findMany({ where: { isActive: true }, orderBy: [{ order: 'asc' }] }),
      db.siteSetting.findMany(),
      db.siteSetting.findUnique({ where: { id: 'otherInitiatives' } }),
    ]);

    // Parse JSON fields
    const parsedProposals = proposals.map(p => ({
      ...p,
      items: safeJsonParse(p.items, []),
    }));

    const parsedProjects = projects.map(p => ({
      ...p,
      images: safeJsonParse(p.images, []),
    }));

    const settingsMap: Record<string, string> = {};
    for (const s of settings) {
      try { settingsMap[s.id] = JSON.parse(s.data); } catch { settingsMap[s.id] = s.data; }
    }

    let otherInitiatives: string[] = [];
    if (otherInitSetting) {
      try { otherInitiatives = JSON.parse(otherInitSetting.data); } catch { otherInitiatives = []; }
    }

    let donors = { total: 0, donors: [] as unknown[] };
    const now = Date.now();
    if (donorCache.data && now - donorCache.ts < 300_000) {
      donors = donorCache.data as { total: number; donors: unknown[] };
    } else {
      try {
        const res = await fetch('https://api.euapoio.vc/api/public/campaigns/6518/donations', {
          next: { revalidate: 300 },
        });
        if (res.ok) {
          const json = await res.json();
          donors = { total: json.donations?.length || 0, donors: json.donations || [] };
          donorCache.data = donors;
          donorCache.ts = now;
        }
      } catch {
        // external API unavailable
      }
    }

    return NextResponse.json({
      volunteerCount,
      newsletterCount,
      donorCount: donors.total,
      candidate,
      proposals: parsedProposals,
      trajectory,
      voices,
      news,
      gallery,
      events,
      socialLinks,
      documents,
      projects: parsedProjects,
      otherInitiatives,
      partners,
      faqs,
      supporters,
      settings: settingsMap,
    });
  } catch (error) {
    console.error('Site data error:', error);
    return NextResponse.json({ error: 'Erro ao carregar dados.' }, { status: 500 });
  }
}

function safeJsonParse(str: string, fallback: unknown): unknown {
  try { return JSON.parse(str); } catch { return fallback; }
}

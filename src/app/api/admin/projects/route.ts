import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { withAuth } from '@/lib/admin-auth';

const PROJECTS_KEY = 'projects';
const OTHER_INITIATIVES_KEY = 'other_initiatives';

async function getSetting(key: string): Promise<string | null> {
  const setting = await db.siteSetting.findUnique({ where: { id: key } });
  return setting?.data || null;
}

async function setSetting(key: string, data: string) {
  await db.siteSetting.upsert({
    where: { id: key },
    update: { data, updatedAt: new Date() },
    create: { id: key, data },
  });
}

export async function GET() {
  try {
    const projectsRaw = await getSetting(PROJECTS_KEY);
    const initiativesRaw = await getSetting(OTHER_INITIATIVES_KEY);
    const projects = projectsRaw ? JSON.parse(projectsRaw) : [];
    const otherInitiatives = initiativesRaw ? JSON.parse(initiativesRaw) : [];
    return NextResponse.json({ projects, otherInitiatives });
  } catch (error) {
    console.error('Projects GET error:', error);
    return NextResponse.json({ error: 'Erro ao buscar projetos' }, { status: 500 });
  }
}

export async function PUT(request: NextRequest) {
  const auth = await withAuth(request);
  if (!auth.success) return auth;

  try {
    const { projects, otherInitiatives } = await request.json();

    if (projects) {
      await setSetting(PROJECTS_KEY, JSON.stringify(projects));
    }
    if (otherInitiatives) {
      await setSetting(OTHER_INITIATIVES_KEY, JSON.stringify(otherInitiatives));
    }

    return NextResponse.json({ success: true, message: 'Projetos atualizados' });
  } catch (error) {
    console.error('Projects PUT error:', error);
    return NextResponse.json({ error: 'Erro ao salvar projetos' }, { status: 500 });
  }
}

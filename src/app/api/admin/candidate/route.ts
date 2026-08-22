import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { withAuth } from '@/lib/admin-auth';

export async function GET(request: NextRequest) {
  const auth = await withAuth(request);
  if (!auth.success) return auth;

  try {
    const profile = await db.candidateProfile.findUnique({
      where: { id: 'main' },
    });
    return NextResponse.json({ candidate: profile });
  } catch (error) {
    console.error('Candidate GET error:', error);
    return NextResponse.json(
      { error: 'Erro ao buscar perfil do candidato.' },
      { status: 500 }
    );
  }
}

export async function PUT(request: NextRequest) {
  const auth = await withAuth(request);
  if (!auth.success) return auth;

  try {
    const body = await request.json();
    const { name, photoUrl, bannerUrl, description, info } = body;

    const profile = await db.candidateProfile.upsert({
      where: { id: 'main' },
      update: {
        ...(name !== undefined && { name }),
        ...(photoUrl !== undefined && { photoUrl }),
        ...(bannerUrl !== undefined && { bannerUrl }),
        ...(description !== undefined && { description }),
        ...(info !== undefined && { info: typeof info === 'object' ? JSON.stringify(info) : info }),
      },
      create: {
        id: 'main',
        name: name || '',
        photoUrl: photoUrl || '',
        bannerUrl: bannerUrl || '',
        description: description || '',
        info: info ? (typeof info === 'object' ? JSON.stringify(info) : info) : '{}',
      },
    });

    return NextResponse.json({ candidate: profile });
  } catch (error) {
    console.error('Candidate PUT error:', error);
    return NextResponse.json(
      { error: 'Erro ao atualizar perfil do candidato.' },
      { status: 500 }
    );
  }
}

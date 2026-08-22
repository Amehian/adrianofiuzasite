import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { withAuth } from '@/lib/admin-auth';
import { writeFile, mkdir } from 'fs/promises';
import path from 'path';

export async function GET(request: NextRequest) {
  const auth = await withAuth(request);
  if (!auth.success) return auth;

  try {
    const { searchParams } = new URL(request.url);
    const folder = searchParams.get('folder') || undefined;
    const type = searchParams.get('type') || undefined;

    const where: Record<string, unknown> = {};
    if (folder) where.folder = folder;
    if (type) where.type = type;

    const media = await db.mediaItem.findMany({
      where,
      orderBy: { createdAt: 'desc' },
    });

    return NextResponse.json({ media });
  } catch (error) {
    console.error('Media GET error:', error);
    return NextResponse.json({ error: 'Erro ao buscar midia' }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  const auth = await withAuth(request);
  if (!auth.success) return auth;

  try {
    const formData = await request.formData();
    const file = formData.get('file') as File | null;
    const alt = formData.get('alt') as string | null;
    const folder = (formData.get('folder') as string) || 'general';

    if (!file) {
      return NextResponse.json({ error: 'Arquivo obrigatorio' }, { status: 400 });
    }

    const bytes = await file.arrayBuffer();
    const buffer = Buffer.from(bytes);

    const ext = path.extname(file.name) || '.bin';
    const safeName = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}${ext}`;
    const folderPath = path.join(process.cwd(), 'public', 'uploads', folder);
    await mkdir(folderPath, { recursive: true });
    const filePath = path.join(folderPath, safeName);
    await writeFile(filePath, buffer);

    const url = `/uploads/${folder}/${safeName}`;
    let type = 'document';
    if (file.type.startsWith('image/')) type = 'image';
    else if (file.type.startsWith('video/')) type = 'video';
    else if (file.type.startsWith('audio/')) type = 'audio';

    const mediaItem = await db.mediaItem.create({
      data: {
        filename: file.name,
        url,
        type,
        size: buffer.length,
        alt: alt || null,
        folder,
      },
    });

    return NextResponse.json({ media: mediaItem }, { status: 201 });
  } catch (error) {
    console.error('Media POST error:', error);
    return NextResponse.json({ error: 'Erro ao fazer upload' }, { status: 500 });
  }
}

export async function DELETE(request: NextRequest) {
  const auth = await withAuth(request);
  if (!auth.success) return auth;

  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get('id');

    if (!id) {
      return NextResponse.json({ error: 'ID obrigatorio' }, { status: 400 });
    }

    await db.mediaItem.delete({ where: { id } });

    return NextResponse.json({ success: true, message: 'Midia removida' });
  } catch (error) {
    console.error('Media DELETE error:', error);
    return NextResponse.json({ error: 'Erro ao remover midia' }, { status: 500 });
  }
}

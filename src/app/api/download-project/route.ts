import { NextResponse } from 'next/server'
import fs from 'fs'
import path from 'path'

export async function GET() {
  try {
    const archivePath = path.join(process.cwd(), 'download', 'adrianofiuzasite-completo.tar.gz');

    if (!fs.existsSync(archivePath)) {
      return NextResponse.json({ error: 'Arquivo não encontrado. Gere o arquivo primeiro.' }, { status: 404 })
    }

    const stat = fs.statSync(archivePath);
    const fileStream = fs.createReadStream(archivePath);

    // Use streaming to avoid loading 986MB into memory
    return new NextResponse(fileStream as unknown as ReadableStream, {
      headers: {
        'Content-Type': 'application/gzip',
        'Content-Disposition': 'attachment; filename="adrianofiuzasite-completo.tar.gz"',
        'Content-Length': stat.size.toString(),
        'Cache-Control': 'no-cache',
      },
    });
  } catch (error) {
    console.error('Download error:', error);
    return NextResponse.json({ error: 'Erro ao enviar arquivo' }, { status: 500 });
  }
}

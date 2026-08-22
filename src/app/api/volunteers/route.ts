import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { nome, whatsapp, ra, area } = body;

    if (!nome || !whatsapp || !ra || !area) {
      return NextResponse.json(
        { error: "Todos os campos são obrigatórios." },
        { status: 400 }
      );
    }

    // Validate WhatsApp format (simple check)
    const cleanWhatsapp = whatsapp.replace(/\D/g, "");
    if (cleanWhatsapp.length < 10 || cleanWhatsapp.length > 13) {
      return NextResponse.json(
        { error: "Número de WhatsApp inválido." },
        { status: 400 }
      );
    }

    const volunteer = await db.volunteer.create({
      data: {
        nome,
        whatsapp: cleanWhatsapp,
        ra,
        area,
      },
    });

    return NextResponse.json(
      { message: "Inscrição registrada com sucesso!", id: volunteer.id },
      { status: 201 }
    );
  } catch {
    return NextResponse.json(
      { error: "Erro ao processar a inscrição." },
      { status: 500 }
    );
  }
}

export async function GET() {
  try {
    const volunteers = await db.volunteer.findMany({
      orderBy: { createdAt: "desc" },
      take: 50,
    });

    const count = await db.volunteer.count();

    return NextResponse.json({ volunteers, total: count });
  } catch {
    return NextResponse.json(
      { error: "Erro ao buscar inscritos." },
      { status: 500 }
    );
  }
}

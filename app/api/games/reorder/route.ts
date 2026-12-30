import { NextResponse } from "next/server";
import { reorderGame } from "@/lib/gamesRepo";
import { gameReorderSchema } from "@/lib/validation";

export async function POST(request: Request) {
  const json = await request.json().catch(() => null);
  const parsed = gameReorderSchema.safeParse(json);
  if (!parsed.success) {
    return NextResponse.json({ error: "Dados inválidos" }, { status: 400 });
  }

  try {
    await reorderGame(parsed.data.id, parsed.data.targetId, parsed.data.position);
    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error(err);
    return NextResponse.json({ error: "Falha ao reordenar o jogo" }, { status: 500 });
  }
}

import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";

export async function POST(request: Request) {
  try {
    const session = await getServerSession(authOptions);
    
    if (!session || !session.user || !session.user.id) {
      return NextResponse.json({ error: "No autorizado" }, { status: 401 });
    }

    const { idproducto } = await request.json();

    if (!idproducto) {
      return NextResponse.json({ error: "Faltan datos" }, { status: 400 });
    }

    // Buscar si ya existe
    const existente = await prisma.favoritos.findFirst({
      where: {
        producto_id: BigInt(idproducto),
        user_id: BigInt(session.user.id)
      }
    });

    if (existente) {
      // Eliminar
      await prisma.favoritos.delete({ where: { id: existente.id } });
      return NextResponse.json({ isFavorite: false });
    } else {
      // Agregar
      await prisma.favoritos.create({
        data: {
          producto_id: BigInt(idproducto),
          user_id: BigInt(session.user.id),
          created_at: new Date(),
          updated_at: new Date()
        }
      });
      return NextResponse.json({ isFavorite: true });
    }
  } catch (error) {
    console.error("Error toggle favorito:", error);
    return NextResponse.json({ error: "Error interno" }, { status: 500 });
  }
}

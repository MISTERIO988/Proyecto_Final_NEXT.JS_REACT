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

    const body = await request.json();
    const { idproducto, calificacion, comentario } = body;

    if (!idproducto || !calificacion) {
      return NextResponse.json({ error: "Faltan datos requeridos" }, { status: 400 });
    }

    const existingReview = await prisma.resenas.findFirst({
      where: {
        producto_id: BigInt(idproducto),
        user_id: BigInt(session.user.id)
      }
    });

    if (existingReview) {
      return NextResponse.json({ error: "Ya has dejado una reseña para este producto" }, { status: 400 });
    }

    const resena = await prisma.resenas.create({
      data: {
        producto_id: BigInt(idproducto),
        user_id: BigInt(session.user.id),
        calificacion: parseInt(calificacion),
        comentario: comentario || "",
        created_at: new Date(),
        updated_at: new Date()
      },
      include: {
        users: true
      }
    });

    return NextResponse.json({
      ...resena,
      id: Number(resena.id),
      user_id: Number(resena.user_id),
      producto_id: Number(resena.producto_id),
      users: { 
        ...resena.users, 
        id: Number(resena.users.id),
        idperfil: resena.users.idperfil ? Number(resena.users.idperfil) : null
      }
    }, { status: 201 });
  } catch (error) {
    console.error("Error creating resena:", error);
    return NextResponse.json({ error: "Error al crear reseña" }, { status: 500 });
  }
}

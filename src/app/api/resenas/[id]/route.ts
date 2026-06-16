import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";

export async function DELETE(request: Request, props: { params: Promise<{ id: string }> }) {
  try {
    const session = await getServerSession(authOptions);
    if (!session || !session.user || !session.user.id) {
      return NextResponse.json({ error: "No autorizado" }, { status: 401 });
    }

    const { id } = await props.params;
    const resenaId = BigInt(id);

    const resena = await prisma.resenas.findUnique({
      where: { id: resenaId }
    });

    if (!resena) {
      return NextResponse.json({ error: "Reseña no encontrada" }, { status: 404 });
    }

    if (resena.user_id.toString() !== session.user.id.toString()) {
      return NextResponse.json({ error: "No autorizado para eliminar esta reseña" }, { status: 403 });
    }

    await prisma.resenas.delete({
      where: { id: resenaId }
    });

    return NextResponse.json({ message: "Reseña eliminada" }, { status: 200 });
  } catch (error) {
    console.error("Error deleting resena:", error);
    return NextResponse.json({ error: "Error al eliminar reseña" }, { status: 500 });
  }
}

export async function PUT(request: Request, props: { params: Promise<{ id: string }> }) {
  try {
    const session = await getServerSession(authOptions);
    if (!session || !session.user || !session.user.id) {
      return NextResponse.json({ error: "No autorizado" }, { status: 401 });
    }

    const body = await request.json();
    const { calificacion, comentario } = body;
    const { id } = await props.params;
    const resenaId = BigInt(id);

    const resena = await prisma.resenas.findUnique({
      where: { id: resenaId }
    });

    if (!resena) {
      return NextResponse.json({ error: "Reseña no encontrada" }, { status: 404 });
    }

    if (resena.user_id.toString() !== session.user.id.toString()) {
      return NextResponse.json({ error: "No autorizado para editar esta reseña" }, { status: 403 });
    }

    const updatedResena = await prisma.resenas.update({
      where: { id: resenaId },
      data: {
        calificacion: parseInt(calificacion),
        comentario: comentario || "",
        updated_at: new Date()
      },
      include: {
        users: true
      }
    });

    return NextResponse.json({
      ...updatedResena,
      id: Number(updatedResena.id),
      user_id: Number(updatedResena.user_id),
      producto_id: Number(updatedResena.producto_id),
      users: { 
        ...updatedResena.users, 
        id: Number(updatedResena.users.id),
        idperfil: updatedResena.users.idperfil ? Number(updatedResena.users.idperfil) : null
      }
    }, { status: 200 });
  } catch (error) {
    console.error("Error updating resena:", error);
    return NextResponse.json({ error: "Error al actualizar reseña" }, { status: 500 });
  }
}

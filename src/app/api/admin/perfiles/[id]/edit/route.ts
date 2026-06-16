import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function PUT(
  request: Request,
  props: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await props.params;

    // Protección principal: Nunca modificar perfiles del sistema
    if (id === "1" || id === "2") {
      return NextResponse.json({ error: "Este es un perfil del sistema y no puede ser modificado." }, { status: 403 });
    }

    const body = await request.json();
    const { nombre } = body;

    if (!nombre || typeof nombre !== "string" || nombre.trim().length === 0) {
      return NextResponse.json({ error: "El nombre es requerido." }, { status: 400 });
    }

    const nombreLimpio = nombre.trim();

    const perfilExistente = await prisma.perfiles.findFirst({
      where: { 
        nombre: nombreLimpio,
        id: { not: BigInt(id) }
      }
    });

    if (perfilExistente) {
      return NextResponse.json({ error: "Este perfil ya está creado. Ingresa un nombre diferente." }, { status: 400 });
    }

    await prisma.perfiles.update({
      where: { id: BigInt(id) },
      data: {
        nombre: nombreLimpio,
        updated_at: new Date()
      }
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Error al actualizar perfil:", error);
    return NextResponse.json({ error: "Error interno del servidor." }, { status: 500 });
  }
}

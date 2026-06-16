import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function POST(request: Request) {
  try {
    const formData = await request.formData();
    const nombre = formData.get("nombre") as string;

    if (!nombre || nombre.trim().length === 0) {
      return NextResponse.json({ error: "El nombre es requerido." }, { status: 400 });
    }

    const nombreLimpio = nombre.trim();

    const perfilExistente = await prisma.perfiles.findFirst({
      where: { nombre: nombreLimpio }
    });

    if (perfilExistente) {
      return NextResponse.json({ error: "Este perfil ya está creado. Ingresa un nombre diferente." }, { status: 400 });
    }

    const nuevoPerfil = await prisma.perfiles.create({
      data: {
        nombre: nombreLimpio,
        created_at: new Date(),
        updated_at: new Date()
      }
    });

    return NextResponse.json({ success: true, id: nuevoPerfil.id.toString() });
  } catch (error) {
    console.error("Error al crear perfil:", error);
    return NextResponse.json({ error: "Error interno del servidor." }, { status: 500 });
  }
}

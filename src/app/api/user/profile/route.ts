import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET() {
  try {
    const session = await getServerSession(authOptions);
    if (!session || !session.user || !session.user.email) {
      return NextResponse.json({ message: "No autorizado" }, { status: 401 });
    }

    const user = await prisma.users.findUnique({
      where: { email: session.user.email },
      select: {
        id: true,
        name: true,
        email: true,
        telefono: true,
        direccion: true,
        rfc: true,
      }
    });

    if (!user) {
      return NextResponse.json({ message: "Usuario no encontrado" }, { status: 404 });
    }

    const tarjetas = await prisma.metodo_pagos.findMany({
      where: { user_id: user.id },
      orderBy: { created_at: "desc" }
    });

    const serializedTarjetas = tarjetas.map(t => ({
      ...t,
      id: t.id.toString(),
      user_id: t.user_id.toString()
    }));

    return NextResponse.json({ ...user, tarjetas: serializedTarjetas, id: user.id.toString() }, { status: 200 });
  } catch (error) {
    console.error("Error fetching profile:", error);
    return NextResponse.json({ message: "Error del servidor" }, { status: 500 });
  }
}

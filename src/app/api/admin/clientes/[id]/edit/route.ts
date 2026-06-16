import { NextResponse } from "next/server";
import { getServerSession } from "next-auth/next";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function POST(req: Request, props: { params: Promise<{ id: string }> }) {
  try {
    const session = await getServerSession(authOptions);
    if (!session || (session.user as any)?.idperfil != 1) {
      return NextResponse.json({ error: "No autorizado" }, { status: 401 });
    }

    const params = await props.params;
    const clienteId = BigInt(params.id);
    const body = await req.json();

    const { nombre, email, telefono, direccion, rfc } = body;

    if (!nombre) {
      return NextResponse.json({ error: "El nombre es obligatorio" }, { status: 400 });
    }

    // Comprobar si el RFC ya existe en otro cliente
    if (rfc) {
      const existingRFC = await prisma.clientes.findFirst({
        where: { 
          rfc: rfc,
          id: { not: clienteId }
        }
      });
      
      if (existingRFC) {
        return NextResponse.json({ error: "Este RFC ya está registrado en otro cliente" }, { status: 400 });
      }
    }

    await prisma.clientes.update({
      where: { id: clienteId },
      data: {
        nombre,
        email: email || null,
        telefono: telefono || null,
        direccion: direccion || null,
        rfc: rfc || null,
        updated_at: new Date()
      }
    });

    return NextResponse.json({ success: true });
  } catch (error: any) {
    console.error("Error al actualizar cliente:", error);
    return NextResponse.json({ error: "Error interno del servidor" }, { status: 500 });
  }
}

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

    // Obtener cliente
    const cliente = await prisma.clientes.findUnique({
      where: { id: clienteId }
    });

    if (!cliente) {
      return NextResponse.json({ error: "Cliente no encontrado" }, { status: 404 });
    }

    // Soft delete: Prefix email with "deleted_timestamp_"
    const timestamp = Date.now();
    const deletedEmail = `deleted_${timestamp}_${cliente.email}`;

    await prisma.clientes.update({
      where: { id: clienteId },
      data: {
        email: deletedEmail
      }
    });

    return NextResponse.json({ success: true });
  } catch (error: any) {
    console.error("Error al eliminar cliente:", error);
    return NextResponse.json({ error: "Error interno del servidor" }, { status: 500 });
  }
}

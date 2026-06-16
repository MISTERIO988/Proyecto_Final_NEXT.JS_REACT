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
    const facturaId = BigInt(params.id);

    await prisma.facturas.update({
      where: { id: facturaId },
      data: {
        deleted_at: null
      }
    });

    return NextResponse.redirect(new URL("/admin/facturas/papelera", req.url), { status: 303 });
  } catch (error: any) {
    console.error("Error al restaurar factura:", error);
    return NextResponse.redirect(new URL("/admin/facturas/papelera?error=true", req.url), { status: 303 });
  }
}

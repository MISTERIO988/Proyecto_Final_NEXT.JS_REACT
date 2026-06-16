import { NextResponse } from "next/server";
import { getServerSession } from "next-auth/next";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { promises as fs } from "fs";
import path from "path";

export async function PUT(req: Request, props: { params: Promise<{ id: string }> }) {
  try {
    const session = await getServerSession(authOptions);
    if (!session || (session.user as any)?.idperfil != 1) {
      return NextResponse.json({ error: "No autorizado" }, { status: 401 });
    }

    const params = await props.params;
    const facturaId = BigInt(params.id);
    const formData = await req.formData();
    
    const idestado = formData.get("idestado") as string;
    const idforma = formData.get("idforma") as string;
    const detalles = formData.get("detalles") as string;
    const archivo = formData.get("archivo") as File | null;

    let archivoName;
    if (archivo && archivo.name && archivo.size > 0) {
      const bytes = await archivo.arrayBuffer();
      const buffer = Buffer.from(bytes);
      const ext = archivo.name.split('.').pop() || 'png';
      archivoName = `factura_${facturaId}_${Date.now()}.${ext}`;
      const filePath = path.join(process.cwd(), "public/storage", archivoName);
      await fs.writeFile(filePath, buffer);
    }

    const dataToUpdate: any = {
      idestado: idestado ? BigInt(idestado) : undefined,
      idforma: idforma ? BigInt(idforma) : undefined,
      detalles: detalles,
      updated_at: new Date()
    };
    
    if (archivoName) {
      dataToUpdate.archivo = archivoName;
    }

    const factura = await prisma.facturas.update({
      where: { id: facturaId },
      data: dataToUpdate
    });

    return NextResponse.json({ success: true, facturaId: factura.id.toString() });
  } catch (error) {
    console.error("Error actualizando factura:", error);
    return NextResponse.json({ error: "Error interno del servidor" }, { status: 500 });
  }
}

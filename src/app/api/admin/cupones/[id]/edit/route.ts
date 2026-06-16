import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function POST(request: Request, props: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await props.params;
    const cuponId = BigInt(id);

    const formData = await request.formData();
    
    const codigo = formData.get("codigo") as string;
    const raw_descuento = parseInt(formData.get("descuento_porcentaje") as string, 10);
    const descuento_porcentaje = Math.min(100, Math.max(1, raw_descuento));
    const fecha_expiracion_str = formData.get("fecha_expiracion") as string;
    const limite_usos_str = formData.get("limite_usos") as string;
    const categoria_aplicable = formData.get("categoria_aplicable") as string;
    const activo = formData.get("activo") === "on";
    const solo_primera_compra = formData.get("solo_primera_compra") === "on";

    const fecha_expiracion = fecha_expiracion_str ? new Date(`${fecha_expiracion_str}T23:59:59`) : null;
    const limite_usos = limite_usos_str ? parseInt(limite_usos_str, 10) : null;

    await prisma.cupones.update({
      where: { id: cuponId },
      data: {
        codigo: codigo.toUpperCase(),
        descuento_porcentaje,
        fecha_expiracion,
        limite_usos,
        categoria_aplicable: categoria_aplicable || null,
        activo,
        solo_primera_compra,
        updated_at: new Date()
      }
    });

    return NextResponse.redirect(new URL("/admin/cupones", request.url), { status: 303 });
  } catch (error) {
    console.error("Error updating cupon:", error);
    // En caso de error, volver a la página de edición
    const { id } = await props.params;
    return NextResponse.redirect(new URL(`/admin/cupones/${id}?error=1`, request.url), { status: 303 });
  }
}

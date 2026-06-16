import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id: paramId } = await params;
    const id = BigInt(paramId);

    await prisma.productos.update({
      where: { id },
      data: {
        deleted_at: new Date()
      }
    });

    return NextResponse.redirect(new URL('/admin/productos', request.url), { status: 303 });
  } catch (error) {
    console.error("Error eliminando producto:", error);
    return NextResponse.redirect(new URL('/admin/productos?error=1', request.url), { status: 303 });
  }
}

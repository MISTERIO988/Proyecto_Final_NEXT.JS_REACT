import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id: paramId } = await params;
    const id = BigInt(paramId);

    await prisma.cupones.delete({
      where: { id }
    });

    return NextResponse.redirect(new URL('/admin/cupones', request.url), { status: 303 });
  } catch (error) {
    console.error("Error eliminando cupon:", error);
    return NextResponse.redirect(new URL('/admin/cupones?error=1', request.url), { status: 303 });
  }
}

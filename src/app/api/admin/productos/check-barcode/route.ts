import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const codigo = searchParams.get("codigo");
    
    if (!codigo) {
      return NextResponse.json({ exists: false });
    }

    const existing = await prisma.productos.findFirst({
      where: { codigo_barras: codigo }
    });

    return NextResponse.json({ exists: !!existing });
  } catch (error) {
    return NextResponse.json({ exists: false, error: "Internal Server Error" }, { status: 500 });
  }
}

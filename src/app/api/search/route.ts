import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const q = searchParams.get("q");

  if (!q || q.length < 2) {
    return NextResponse.json([]);
  }

  try {
    const productos = await prisma.productos.findMany({
      where: {
        OR: [
          { nombre: { contains: q } },
          { categoria: { contains: q } }
        ],
        stock: { gt: 0 },
        deleted_at: null
      },
      take: 5, // Límite para autocompletar
      select: {
        id: true,
        nombre: true,
        imagen: true,
        precio_venta: true,
        categoria: true
      }
    });

    // We have to convert Decimal to number for JSON serialization
    const parsedProductos = productos.map(p => ({
      ...p,
      id: Number(p.id),
      precio_venta: Number(p.precio_venta)
    }));

    return NextResponse.json(parsedProductos);
  } catch (error) {
    console.error("Error search api:", error);
    return NextResponse.json([], { status: 500 });
  }
}

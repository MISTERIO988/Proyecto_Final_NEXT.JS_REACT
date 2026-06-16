import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";

export async function POST(req: Request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session || !session.user) {
      return NextResponse.json({ message: "Debes iniciar sesión para usar cupones", valid: false }, { status: 401 });
    }

    const { codigo, items } = await req.json();

    if (!codigo) {
      return NextResponse.json({ message: "Código no proporcionado", valid: false }, { status: 400 });
    }

    const cupon = await prisma.cupones.findUnique({
      where: { codigo: codigo.toUpperCase() }
    });

    if (!cupon) {
      return NextResponse.json({ message: "El cupón no existe", valid: false }, { status: 404 });
    }

    if (!cupon.activo) {
      return NextResponse.json({ message: "Este cupón ya no está activo", valid: false }, { status: 400 });
    }

    if (cupon.fecha_expiracion && new Date(cupon.fecha_expiracion).getTime() < new Date().setHours(0,0,0,0)) {
      return NextResponse.json({ message: "Este cupón ha expirado", valid: false }, { status: 400 });
    }

    if (cupon.limite_usos && cupon.usos_actuales >= cupon.limite_usos) {
      return NextResponse.json({ message: "Este cupón ha alcanzado su límite de usos", valid: false }, { status: 400 });
    }

    // Validación de primera compra
    if (cupon.solo_primera_compra) {
      const user = await prisma.users.findUnique({ where: { email: session.user.email! } });
      if (user && user.rfc) {
        const cliente = await prisma.clientes.findUnique({ where: { rfc: user.rfc } });
        if (cliente) {
          const facturasCount = await prisma.facturas.count({ where: { idcliente: cliente.id } });
          if (facturasCount > 0) {
            return NextResponse.json({ message: "Este cupón es exclusivo para tu primera compra", valid: false }, { status: 400 });
          }
        }
      } else {
        // If they don't have RFC yet, we assume they haven't bought anything (since checkout requires it)
        // Or if they did, it would be registered. But just in case, check by email if the schema allowed it, but facturas use idcliente based on rfc.
      }
    }

    // Validación de categoría y cálculo del descuento
    let descuento_aplicado = 0;
    
    if (items && items.length > 0) {
      const itemIds = items.map((i: any) => BigInt(i.id));
      const productos = await prisma.productos.findMany({
        where: { id: { in: itemIds } },
        select: { id: true, categoria: true }
      });

      let subtotalElegible = 0;

      for (const item of items) {
        const prod = productos.find(p => p.id === BigInt(item.id));
        if (!cupon.categoria_aplicable || (prod && prod.categoria === cupon.categoria_aplicable)) {
          subtotalElegible += item.precio * item.cantidad;
        }
      }

      if (cupon.categoria_aplicable && subtotalElegible === 0) {
        return NextResponse.json({ message: `Este cupón solo aplica para productos de la categoría: ${cupon.categoria_aplicable}`, valid: false }, { status: 400 });
      }

      descuento_aplicado = subtotalElegible * (cupon.descuento_porcentaje / 100);
    }

    return NextResponse.json({ 
      valid: true, 
      cupon_id: cupon.id.toString(), 
      descuento_porcentaje: cupon.descuento_porcentaje,
      codigo: cupon.codigo,
      categoria_aplicable: cupon.categoria_aplicable,
      descuento_monto: descuento_aplicado
    }, { status: 200 });

  } catch (error) {
    console.error("Error validando cupon:", error);
    return NextResponse.json({ message: "Error al validar el cupón", valid: false }, { status: 500 });
  }
}

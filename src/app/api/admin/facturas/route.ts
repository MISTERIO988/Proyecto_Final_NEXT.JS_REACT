import { NextResponse } from "next/server";
import { getServerSession } from "next-auth/next";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { sendReceiptEmail } from "@/lib/email";

export async function POST(req: Request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session || (session.user as any)?.idperfil != 1) {
      return NextResponse.json({ error: "No autorizado" }, { status: 401 });
    }

    const data = await req.json();
    const { idcliente, idforma, idestado, detalles, productos } = data;

    if (!idcliente || !idforma || !idestado || !productos || productos.length === 0) {
      return NextResponse.json({ error: "Faltan campos requeridos" }, { status: 400 });
    }

    // Calcular el total
    let valorTotal = 0;
    const pedidosData = [];
    const itemsForEmail = [];

    for (const prod of productos) {
      const producto = await prisma.productos.findUnique({ where: { id: BigInt(prod.idproducto) } });
      if (!producto) continue;
      
      const cantidad = Number(prod.cantidad);
      const precioUnitario = Number(producto.precio_venta);
      const subtotal = cantidad * precioUnitario;
      
      valorTotal += subtotal;

      pedidosData.push({
        idproducto: producto.id,
        cantidad: cantidad,
        precio_unitario: precioUnitario,
        subtotal: Number(subtotal.toFixed(2))
      });

      itemsForEmail.push({
        nombre: producto.nombre,
        cantidad: cantidad,
        precio: precioUnitario
      });

      // Reducir stock del producto
      if (producto.stock >= cantidad) {
        await prisma.productos.update({
          where: { id: producto.id },
          data: { stock: producto.stock - cantidad }
        });
      } else {
        // Opcional: Permitir stock negativo o llevar a 0 si prefieres ser estricto
        await prisma.productos.update({
          where: { id: producto.id },
          data: { stock: Math.max(0, producto.stock - cantidad) }
        });
      }
    }

    // Obtener el siguiente número de factura
    const ultimaFactura = await prisma.facturas.findFirst({
      orderBy: { numero: 'desc' }
    });
    const siguienteNumero = ultimaFactura ? ultimaFactura.numero + 1 : 100000;

    // Crear la factura y los pedidos en una transacción
    const nuevaFactura = await prisma.facturas.create({
      data: {
        numero: siguienteNumero,
        detalles: detalles,
        valor: Number(valorTotal.toFixed(2)),
        idcliente: BigInt(idcliente),
        idforma: BigInt(idforma),
        idestado: BigInt(idestado),
        pedidos: {
          create: pedidosData
        }
      }
    });

    const cliente = await prisma.clientes.findUnique({ where: { id: BigInt(idcliente) } });
    if (cliente && cliente.email) {
      await sendReceiptEmail(
        { name: cliente.nombre, email: cliente.email },
        nuevaFactura.numero,
        itemsForEmail,
        Number(valorTotal.toFixed(2))
      );
    }

    return NextResponse.json({ success: true, facturaId: nuevaFactura.id.toString() }, { status: 201 });
  } catch (error: any) {
    console.error("Error creando factura:", error);
    try {
      require("fs").writeFileSync("debug-error.log", error?.stack || String(error));
    } catch(e) {}
    return NextResponse.json({ error: error?.message || "Error interno del servidor" }, { status: 500 });
  }
}

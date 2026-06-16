import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { sendReceiptEmail } from "@/lib/email";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";

export async function POST(req: Request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session || !session.user) {
      return NextResponse.json({ message: "No autorizado" }, { status: 401 });
    }

    const { items, total, cupon_id } = await req.json();

    if (!items || items.length === 0) {
      return NextResponse.json({ message: "Carrito vacío" }, { status: 400 });
    }

    // Buscar usuario para obtener datos completos
    const user = await prisma.users.findUnique({
      where: { email: session.user.email }
    });

    if (!user || !user.telefono || !user.direccion || !user.rfc) {
      return NextResponse.json({ message: "Faltan datos de contacto y facturación. Por favor completa tu perfil." }, { status: 400 });
    }

    // Buscar o crear cliente basado en el RFC único del usuario
    let cliente = await prisma.clientes.findFirst({
      where: { rfc: user.rfc }
    });

    if (!cliente) {
      cliente = await prisma.clientes.create({
        data: {
          nombre: user.name || "Cliente",
          email: user.email,
          telefono: user.telefono,
          direccion: user.direccion,
          rfc: user.rfc,
        }
      });
    }

    // Default formaspago y estadosfacturas
    let idforma = 1n;
    let idestado = 1n;

    const formaExist = await prisma.formaspago.findFirst();
    if (formaExist) idforma = formaExist.id;

    let estadoExist = await prisma.estadosfacturas.findFirst({
      where: { nombre: 'Pagado' }
    });

    if (!estadoExist) {
      estadoExist = await prisma.estadosfacturas.create({
        data: { nombre: 'Pagado', created_at: new Date(), updated_at: new Date() }
      });
    }
    idestado = estadoExist.id;

    // Obtener numero de factura máximo
    const lastFactura = await prisma.facturas.findFirst({
      orderBy: { numero: 'desc' }
    });
    const nextNumero = lastFactura ? lastFactura.numero + 1 : 1;

    // Procesar cupón
    let descuento_aplicado = 0;
    let cuponAplicado = null;

    if (cupon_id) {
      cuponAplicado = await prisma.cupones.findUnique({ where: { id: BigInt(cupon_id) } });
      if (cuponAplicado && cuponAplicado.activo) {
        
        let subtotalElegible = 0;
        const itemIds = items.map((i: any) => BigInt(i.id));
        const productos = await prisma.productos.findMany({
          where: { id: { in: itemIds } },
          select: { id: true, categoria: true }
        });

        for (const item of items) {
          const prod = productos.find(p => p.id === BigInt(item.id));
          if (!cuponAplicado.categoria_aplicable || (prod && prod.categoria === cuponAplicado.categoria_aplicable)) {
            subtotalElegible += item.precio * item.cantidad;
          }
        }

        descuento_aplicado = subtotalElegible * (cuponAplicado.descuento_porcentaje / 100);
        
        // Aumentar el uso del cupón
        await prisma.cupones.update({
          where: { id: cuponAplicado.id },
          data: { usos_actuales: cuponAplicado.usos_actuales + 1 }
        });
      }
    }

    const valor_final = Math.max(0, total - descuento_aplicado);

    // Crear factura
    const factura = await prisma.facturas.create({
      data: {
        numero: nextNumero,
        valor: valor_final,
        cupon_id: cuponAplicado ? cuponAplicado.id : null,
        descuento_aplicado: descuento_aplicado,
        idcliente: cliente.id,
        idforma: idforma,
        idestado: idestado,
        created_at: new Date(),
        updated_at: new Date()
      }
    });

    // Crear pedidos (detalles de la factura)
    for (const item of items) {
      await prisma.pedidos.create({
        data: {
          idfactura: factura.id,
          idproducto: BigInt(item.id),
          cantidad: item.cantidad,
          precio_unitario: item.precio,
          subtotal: item.precio * item.cantidad,
          created_at: new Date(),
          updated_at: new Date()
        }
      });
      
      // Reducir stock del producto
      const producto = await prisma.productos.findUnique({ where: { id: BigInt(item.id) } });
      if (producto && producto.stock >= item.cantidad) {
        await prisma.productos.update({
          where: { id: BigInt(item.id) },
          data: { stock: producto.stock - item.cantidad }
        });
      }
    }

    // Enviar correo de comprobante
    await sendReceiptEmail(
      { name: session.user.name || "Cliente", email: session.user.email as string },
      factura.numero,
      items,
      valor_final,
      descuento_aplicado,
      cuponAplicado ? cuponAplicado.codigo : null
    );

    return NextResponse.json({ message: "Compra realizada con éxito", facturaId: factura.id.toString() }, { status: 200 });
  } catch (error) {
    console.error("Error en checkout:", error);
    return NextResponse.json({ message: "Error al procesar la compra" }, { status: 500 });
  }
}

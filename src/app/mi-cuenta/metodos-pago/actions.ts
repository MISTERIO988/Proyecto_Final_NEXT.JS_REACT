"use server";
import { getServerSession } from "next-auth/next";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { revalidatePath } from "next/cache";

export async function agregarTarjeta(formData: FormData) {
  const session = await getServerSession(authOptions);
  if (!session || !session.user || !session.user.id) return { success: false, error: "No autorizado" };

  const numero = (formData.get("numero") as string).replace(/\s/g, ''); // Remove spaces
  const fecha_expiracion = formData.get("fecha_expiracion") as string;
  const nombre = formData.get("nombre") as string;
  
  const tipo_tarjeta = numero.startsWith("4") ? "VISA" : 
                       numero.startsWith("5") ? "MASTERCARD" : 
                       numero.startsWith("3") ? "AMEX" : "TARJETA";
  
  const ultimos_digitos = numero.slice(-4);
  const [mes, anio] = fecha_expiracion.split("/");

  await prisma.metodo_pagos.create({
    data: {
      user_id: BigInt(session.user.id),
      nombre_titular: nombre || session.user.name || "Usuario",
      marca: tipo_tarjeta,
      mes_expiracion: mes || "01",
      anio_expiracion: anio || "25",
      ultimos_cuatro: ultimos_digitos,
      created_at: new Date(),
      updated_at: new Date()
    }
  });

  revalidatePath("/mi-cuenta/metodos-pago");
  return { success: true };
}

export async function eliminarTarjeta(formData: FormData) {
  const session = await getServerSession(authOptions);
  if (!session || !session.user || !session.user.id) return { success: false, error: "No autorizado" };

  const id = BigInt(formData.get("id") as string);
  
  // Security check: ensure the card belongs to the user
  const card = await prisma.metodo_pagos.findUnique({ where: { id } });
  if (card && card.user_id === BigInt(session.user.id)) {
    await prisma.metodo_pagos.delete({ where: { id } });
  }

  revalidatePath("/mi-cuenta/metodos-pago");
  return { success: true };
}

"use server";

import { getServerSession } from "next-auth/next";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { revalidatePath } from "next/cache";

export async function deleteUserAccount() {
  const session = await getServerSession(authOptions);
  
  if (!session || !session.user || !session.user.email) {
    throw new Error("No autorizado");
  }

  const userEmail = session.user.email;

  // 1. Desvincular el historial de pedidos cambiando el correo en la tabla 'clientes'.
  // Así el administrador conserva el historial, pero si el usuario se vuelve a registrar con el
  // mismo correo, no verá los pedidos antiguos.
  const deletedEmail = `deleted_${Date.now()}_${userEmail}`;
  await prisma.clientes.updateMany({
    where: { email: userEmail },
    data: { email: deletedEmail }
  });

  // 2. Eliminar el usuario de la base de datos (users).
  // Las eliminaciones en cascada manejarán favoritos, métodos de pago, etc.
  await prisma.users.delete({
    where: { email: userEmail }
  });

  return { success: true };
}

export async function updateProfile(formData: FormData) {
  const session = await getServerSession(authOptions);
  if (!session || !session.user || !session.user.email) {
    throw new Error("No autorizado");
  }

  const name = formData.get("name") as string;
  const telefono = formData.get("telefono") as string;
  const direccion = formData.get("direccion") as string;
  const rfc = formData.get("rfc") as string;

  await prisma.users.update({
    where: { email: session.user.email },
    data: {
      name,
      telefono,
      direccion,
      rfc
    }
  });

  revalidatePath("/mi-cuenta");
  return { success: true };
}

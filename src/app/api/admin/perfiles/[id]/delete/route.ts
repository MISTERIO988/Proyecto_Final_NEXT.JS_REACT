import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function DELETE(
  request: Request,
  props: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await props.params;

    // Protección principal: Nunca borrar perfiles del sistema
    if (id === "1" || id === "2") {
      return NextResponse.json({ error: "Este es un perfil del sistema y no puede ser eliminado." }, { status: 403 });
    }

    // Verificar si hay usuarios usando este perfil
    const countUsers = await prisma.users.count({
      where: { idperfil: BigInt(id) }
    });

    if (countUsers > 0) {
      return NextResponse.json({ error: "No se puede eliminar el perfil porque hay usuarios asignados a él." }, { status: 400 });
    }

    // Borrado definitivo (no es soft delete, los perfiles se borran por completo si no tienen dependencias)
    await prisma.perfiles.delete({
      where: { id: BigInt(id) }
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Error al eliminar perfil:", error);
    return NextResponse.json({ error: "Error al eliminar el perfil." }, { status: 500 });
  }
}

import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const token = searchParams.get("token");
  const email = searchParams.get("email");

  if (!token || !email) {
    return NextResponse.redirect(new URL("/login?error=InvalidToken", req.url));
  }

  try {
    const user = await prisma.users.findUnique({
      where: { email },
    });

    // Validar existencia de usuario y coincidencia del token
    if (!user || user.remember_token !== token) {
      return NextResponse.redirect(new URL("/login?error=InvalidToken", req.url));
    }

    // Actualizar el estado de verificación y borrar el token
    await prisma.users.update({
      where: { email },
      data: {
        email_verified_at: new Date(),
        remember_token: null,
      },
    });

    return NextResponse.redirect(new URL("/login?verified=true", req.url));
  } catch (error) {
    console.error("Error verifying email:", error);
    return NextResponse.redirect(new URL("/login?error=VerificationFailed", req.url));
  }
}

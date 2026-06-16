import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import bcrypt from "bcryptjs";
import { sendWelcomeEmail } from "@/lib/email";
import crypto from "crypto";

export async function POST(req: Request) {
  try {
    const { name, email, password } = await req.json();

    if (!name || !email || !password) {
      return NextResponse.json({ message: "Faltan campos requeridos." }, { status: 400 });
    }

    // Check if user already exists
    const existingUser = await prisma.users.findUnique({
      where: { email },
    });

    if (existingUser) {
      return NextResponse.json({ message: "El correo ya está registrado." }, { status: 400 });
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 10);

    // Generar token de verificación
    const verifyToken = crypto.randomBytes(32).toString('hex');

    // Create user
    const user = await prisma.users.create({
      data: {
        name,
        email,
        password: hashedPassword,
        remember_token: verifyToken,
      },
    });

    // Send welcome email with plain password
    await sendWelcomeEmail({ name: user.name, email: user.email }, password, verifyToken);

    return NextResponse.json({ message: "Usuario creado exitosamente.", userId: user.id.toString() }, { status: 201 });
  } catch (error) {
    console.error("Error en registro:", error);
    return NextResponse.json({ message: "Ocurrió un error al registrar el usuario." }, { status: 500 });
  }
}

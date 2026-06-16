import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import fs from "fs/promises";
import path from "path";

export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id: paramId } = await params;
    const id = BigInt(paramId);
    const formData = await request.formData();
    
    const nombre = formData.get("nombre") as string;
    const codigo_barras = formData.get("codigo_barras") as string;
    const categoria = formData.get("categoria") as string;
    const descripcion = formData.get("descripcion") as string;
    const precio_compra = parseFloat(formData.get("precio_compra") as string);
    const precio_venta = parseFloat(formData.get("precio_venta") as string);
    const stock = parseInt(formData.get("stock") as string, 10);
    const destacado = formData.get("destacado") === "on";
    const color_fondo = formData.get("color_fondo") as string || null;

    const updateData: any = {
      nombre,
      codigo_barras: codigo_barras || null,
      categoria: categoria || null,
      descripcion: descripcion || null,
      precio_compra,
      precio_venta,
      stock,
      destacado,
      color_fondo,
      updated_at: new Date()
    };

    const imagen = formData.get("imagen") as File | null;
    const uploadDir = path.join(process.cwd(), "public", "storage", "productos");
    
    try {
      await fs.access(uploadDir);
    } catch (e) {
      await fs.mkdir(uploadDir, { recursive: true });
    }
    
    if (imagen && imagen.size > 0) {
      const bytes = await imagen.arrayBuffer();
      const buffer = Buffer.from(bytes);
      const fileName = `${Date.now()}-${imagen.name.replace(/\s+/g, '-')}`;
      const filePath = path.join(uploadDir, fileName);
      await fs.writeFile(filePath, buffer);
      updateData.imagen = `productos/${fileName}`;
    }

    const galeriaFiles = formData.getAll("galeria") as File[];
    const galeriaPaths: string[] = [];

    for (const file of galeriaFiles) {
      if (file && file.size > 0) {
        const bytes = await file.arrayBuffer();
        const buffer = Buffer.from(bytes);
        const fileName = `${Date.now()}-${file.name.replace(/\s+/g, '-')}`;
        const filePath = path.join(uploadDir, fileName);
        await fs.writeFile(filePath, buffer);
        galeriaPaths.push(`productos/${fileName}`);
      }
    }

    // Reemplazar la galería existente si se suben nuevas fotos
    if (galeriaPaths.length > 0) {
      updateData.galeria = galeriaPaths;
    }

    await prisma.productos.update({
      where: { id },
      data: updateData
    });

    return NextResponse.redirect(new URL("/admin/productos", request.url), { status: 303 });
  } catch (error) {
    console.error("Error updating product:", error);
    return NextResponse.redirect(new URL(`/admin/productos/${paramId}?error=1`, request.url), { status: 303 });
  }
}

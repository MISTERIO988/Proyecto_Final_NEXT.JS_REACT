import { PrismaClient } from "@prisma/client";
import { getPastelColorFromImage } from "../src/lib/colorUtils";
import fs from "fs/promises";
import path from "path";

const prisma = new PrismaClient();

async function main() {
  console.log("Iniciando actualización de colores pastel para productos existentes...");
  
  const productos = await prisma.productos.findMany({
    where: {
      imagen: { not: null },
      color_fondo: null
    }
  });

  console.log(`Se encontraron ${productos.length} productos sin color asignado.`);

  for (const producto of productos) {
    if (producto.imagen) {
      try {
        const absolutePath = path.join(process.cwd(), "public", "storage", producto.imagen);
        
        // Verificar si la imagen existe
        try {
          await fs.access(absolutePath);
        } catch {
          console.log(`[ID: ${producto.id}] Imagen no encontrada en disco: ${producto.imagen}. Omitiendo.`);
          continue;
        }

        console.log(`[ID: ${producto.id}] Extrayendo color para: ${producto.nombre}...`);
        const color = await getPastelColorFromImage(producto.imagen);
        
        await prisma.productos.update({
          where: { id: producto.id },
          data: { color_fondo: color }
        });
        
        console.log(`[ID: ${producto.id}] Color actualizado: ${color}`);
      } catch (error) {
        console.error(`[ID: ${producto.id}] Error procesando imagen:`, error);
      }
    }
  }

  console.log("¡Proceso completado!");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });

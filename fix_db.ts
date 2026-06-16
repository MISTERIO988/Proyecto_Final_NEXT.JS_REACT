import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  console.log("Buscando estado Pagado...");
  let estadoPagado = await prisma.estadosfacturas.findFirst({
    where: { nombre: 'Pagado' }
  });
  
  if (!estadoPagado) {
    console.log("Creando estado Pagado...");
    estadoPagado = await prisma.estadosfacturas.create({
      data: { nombre: 'Pagado', created_at: new Date(), updated_at: new Date() }
    });
  }

  console.log("Actualizando facturas antiguas...");
  const result = await prisma.facturas.updateMany({
    where: {
      // Opcional: solo las que tengan created_at nulo o estado distinto
    },
    data: {
      idestado: estadoPagado.id,
      created_at: new Date(),
      updated_at: new Date()
    }
  });

  console.log(`¡Listo! Se actualizaron ${result.count} facturas antiguas.`);
}

main()
  .catch(e => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });

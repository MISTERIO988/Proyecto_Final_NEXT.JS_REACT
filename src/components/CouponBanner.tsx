import { prisma } from "@/lib/prisma";
import CouponTicker from "./CouponTicker";

export default async function CouponBanner() {
  const cupones = await prisma.cupones.findMany({
    where: {
      activo: true,
      OR: [
        { fecha_expiracion: null },
        { fecha_expiracion: { gte: new Date() } }
      ]
    }
  });

  const validCupones = cupones.filter(c => c.limite_usos === null || c.usos_actuales < c.limite_usos);

  if (validCupones.length === 0) return null;

  const displayCupones = validCupones.map(c => ({
    id: c.id.toString(),
    codigo: c.codigo,
    descuento_porcentaje: c.descuento_porcentaje,
    categoria_aplicable: c.categoria_aplicable
  }));

  return <CouponTicker cupones={displayCupones} />;
}

import { prisma } from "@/lib/prisma";
import HeroSlider from "@/components/HeroSlider";
import ProductGrid from "@/components/ProductGrid";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";

export default async function Home({ searchParams }: { searchParams: Promise<{ [key: string]: string | string[] | undefined }> }) {
  const params = await searchParams;
  const categoriaQuery = typeof params.categoria === 'string' ? params.categoria : undefined;

  const session = await getServerSession(authOptions);
  let favoritosIds = new Set<string>();

  if (session?.user?.id) {
    const favs = await prisma.favoritos.findMany({
      where: { user_id: BigInt(session.user.id) },
      select: { producto_id: true }
    });
    favoritosIds = new Set(favs.map(f => f.producto_id.toString()));
  }

  const destacadosRaw = await prisma.productos.findMany({
    where: { 
      destacado: true,
      stock: { gt: 0 },
      deleted_at: null
    },
    orderBy: { created_at: "desc" },
    take: 15,
  });

  const destacados = destacadosRaw.map((p) => ({
    ...p,
    id: p.id.toString(), // BigInt
    precio_venta: Number(p.precio_venta),
    precio_compra: Number(p.precio_compra),
    isFavorite: favoritosIds.has(p.id.toString())
  }));

  const productosRaw = await prisma.productos.findMany({
    where: {
      stock: { gt: 0 },
      deleted_at: null,
      ...(categoriaQuery ? { categoria: categoriaQuery } : {})
    },
    orderBy: { created_at: "desc" },
  });

  const productos = productosRaw.map((p) => ({
    ...p,
    id: p.id.toString(), // BigInt
    precio_venta: Number(p.precio_venta),
    precio_compra: Number(p.precio_compra),
    isFavorite: favoritosIds.has(p.id.toString())
  }));

  return (
    <>
      <HeroSlider destacados={destacados} />
      <ProductGrid productos={productos} />
    </>
  );
}

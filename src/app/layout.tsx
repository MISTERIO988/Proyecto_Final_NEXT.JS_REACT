import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { prisma } from "@/lib/prisma";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import CouponBanner from "@/components/CouponBanner";
import { Providers } from "@/components/Providers";
import { Toaster } from "react-hot-toast";

const inter = Inter({
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Tienda Deportiva 2026 - NextJS",
  description: "La mejor tienda de equipamiento deportivo",
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const categoriasRaw = await prisma.productos.findMany({
    where: {
      deleted_at: null,
      stock: { gt: 0 }
    },
    select: { categoria: true },
    distinct: ['categoria']
  });
  const categorias = categoriasRaw
    .map(c => c.categoria)
    .filter((c): c is string => Boolean(c && c.trim() !== ""))
    .sort();

  return (
    <html lang="es" className="scroll-smooth">
      <body className={`${inter.className} bg-white text-slate-800 antialiased selection:bg-indigo-200 selection:text-indigo-900 flex flex-col min-h-screen`}>
        <Providers>
          <Toaster position="top-center" />
          <CouponBanner />
          <Navbar categorias={categorias} />
          <main className="flex-grow bg-slate-50">
            {children}
          </main>
          <Footer categorias={categorias} />
        </Providers>
      </body>
    </html>
  );
}

import { getServerSession } from "next-auth/next";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import ProfileForm from "./ProfileForm";

export const dynamic = "force-dynamic";

export default async function MiCuentaPage() {
  const session = await getServerSession(authOptions);
  
  if (!session || !session.user || !session.user.email) return null;

  const user = await prisma.users.findUnique({
    where: { email: session.user.email }
  });

  if (!user) return null;

  return (
    <div className="bg-white rounded-3xl shadow-sm border border-slate-100 overflow-hidden">
      <div className="p-8 sm:p-10 border-b border-slate-100">
        <h1 className="text-2xl font-black text-slate-900">Datos Personales</h1>
        <p className="text-slate-500 mt-2">Actualiza tu información de contacto y dirección de envío.</p>
      </div>

      <ProfileForm user={user} />
    </div>
  );
}

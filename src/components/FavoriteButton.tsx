"use client";

import { useState } from "react";
import { Heart } from "lucide-react";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";

export default function FavoriteButton({ 
  productoId, 
  initialState = false,
  className = "",
  children
}: { 
  productoId: number, 
  initialState?: boolean,
  className?: string,
  children?: React.ReactNode
}) {
  const { data: session } = useSession();
  const router = useRouter();
  const [isFav, setIsFav] = useState(initialState);
  const [loading, setLoading] = useState(false);

  const toggleFavorite = async (e: React.MouseEvent) => {
    e.preventDefault();
    if (!session) {
      router.push("/login");
      return;
    }
    
    setLoading(true);
    try {
      const res = await fetch("/api/favoritos", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ idproducto: productoId })
      });
      
      if (res.ok) {
        const data = await res.json();
        setIsFav(data.isFavorite);
      }
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <button 
      onClick={toggleFavorite}
      disabled={loading}
      className={`${className} transition-all ${isFav ? 'text-rose-500' : 'text-slate-400 hover:text-rose-500'}`}
      title="Agregar a favoritos"
    >
      <Heart className={`w-5 h-5 ${isFav ? 'fill-rose-500' : ''} ${loading ? 'animate-pulse' : ''}`} />
      {children}
    </button>
  );
}

"use client";

import { useState } from "react";
import { Star, MessageSquare, ShieldCheck, Trash2, Edit2 } from "lucide-react";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";

export default function ProductReviews({ 
  productoId, 
  resenasIniciales,
  hasPurchased = false
}: { 
  productoId: number, 
  resenasIniciales: any[],
  hasPurchased?: boolean
}) {
  const { data: session } = useSession();
  const router = useRouter();
  
  const [resenas, setResenas] = useState(resenasIniciales);
  const [rating, setRating] = useState(5);
  const [comentario, setComentario] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [successMsg, setSuccessMsg] = useState("");
  const [editReviewId, setEditReviewId] = useState<string | null>(null);
  const [reviewToDelete, setReviewToDelete] = useState<string | null>(null);

  const hasReviewed = session?.user?.id && resenas.some((r: any) => r.user_id?.toString() === session.user.id.toString());

  const tiempoTranscurrido = (fechaStr: string) => {
    if (!fechaStr) return "Recientemente";
    const segundos = Math.floor((new Date().getTime() - new Date(fechaStr).getTime()) / 1000);
    if (segundos < 60) return "Hace un momento";
    const minutos = Math.floor(segundos / 60);
    if (minutos < 60) return `Hace ${minutos} min`;
    const horas = Math.floor(minutos / 60);
    if (horas < 24) return `Hace ${horas} hora${horas !== 1 ? 's' : ''}`;
    const dias = Math.floor(horas / 24);
    if (dias < 7) return `Hace ${dias} día${dias !== 1 ? 's' : ''}`;
    const semanas = Math.floor(dias / 7);
    if (semanas < 4) return `Hace ${semanas} sem`;
    const meses = Math.floor(dias / 30);
    if (meses < 12) return `Hace ${meses} mes${meses !== 1 ? 'es' : ''}`;
    return `Hace ${Math.floor(dias / 365)} año${Math.floor(dias / 365) !== 1 ? 's' : ''}`;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!session) return;
    
    setSubmitting(true);
    try {
      if (editReviewId) {
        const res = await fetch(`/api/resenas/${editReviewId}`, {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            calificacion: rating,
            comentario
          })
        });

        if (res.ok) {
          const resenaActualizada = await res.json();
          setResenas(resenas.map((r: any) => r.id.toString() === editReviewId ? resenaActualizada : r));
          setComentario("");
          setRating(5);
          setEditReviewId(null);
          setSuccessMsg("¡Reseña Actualizada! 🎉");
          setTimeout(() => setSuccessMsg(""), 4000);
          router.refresh();
        } else {
          const errText = await res.text();
          console.error("PUT Error:", res.status, errText);
          alert("Error actualizando: " + res.status + " " + errText);
        }
      } else {
        const res = await fetch("/api/resenas", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            idproducto: productoId,
            calificacion: rating,
            comentario
          })
        });

        if (res.ok) {
          const nuevaResena = await res.json();
          setResenas([nuevaResena, ...resenas]);
          setComentario("");
          setRating(5);
          setSuccessMsg("¡Gracias por tu reseña! 🎉");
          setTimeout(() => setSuccessMsg(""), 4000);
          router.refresh(); // Refresh page to update average rating
        }
      }
    } catch (error) {
      console.error(error);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mt-24 bg-white rounded-3xl p-8 lg:p-12 shadow-sm border border-slate-100">
      <div className="flex items-center gap-3 mb-8">
        <MessageSquare className="w-8 h-8 text-slate-900" />
        <h3 className="text-2xl font-black text-slate-900">Reseñas de Clientes</h3>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
        {/* Formulario */}
        <div className="lg:col-span-1 space-y-6">
          {session ? (
            hasPurchased ? (
              (!hasReviewed || editReviewId) ? (
                <form onSubmit={handleSubmit} className="bg-slate-50 p-6 rounded-3xl border border-slate-100 shadow-sm relative overflow-hidden" id="review-form">
                  <div className="absolute top-0 right-0 w-24 h-24 bg-gradient-to-br from-transparent to-slate-200/50 rounded-bl-full z-0 pointer-events-none"></div>
                  <div className="relative z-10">
                    <h4 className="font-black text-slate-900 mb-6 text-lg tracking-tight">
                      {editReviewId ? "Edita tu opinión" : "Escribe tu opinión"}
                    </h4>
                    
                    <div className="mb-5">
                      <label className="block text-xs font-bold text-slate-500 uppercase tracking-widest mb-3">Calificación</label>
                      <div className="flex gap-1.5">
                        {[1, 2, 3, 4, 5].map((star) => (
                          <button
                            key={star}
                            type="button"
                            onClick={() => setRating(star)}
                            className="focus:outline-none transition-all hover:scale-110 active:scale-95"
                          >
                            <Star className={`w-8 h-8 ${rating >= star ? 'fill-amber-400 text-amber-400 drop-shadow-sm' : 'text-slate-200 hover:text-slate-300'}`} />
                          </button>
                        ))}
                      </div>
                    </div>

                    <div className="mb-6">
                      <label className="block text-xs font-bold text-slate-500 uppercase tracking-widest mb-3">Comentario</label>
                      <textarea
                        required
                        rows={4}
                        value={comentario}
                        onChange={(e) => setComentario(e.target.value)}
                        className="w-full px-4 py-3 bg-white border border-slate-200 rounded-2xl focus:ring-4 focus:ring-slate-900/10 focus:border-slate-900 transition-all outline-none resize-none font-medium text-sm shadow-inner"
                        placeholder="¿Qué te pareció este producto?"
                      />
                    </div>

                    <button
                      type="submit"
                      disabled={submitting || successMsg.length > 0}
                      className="w-full bg-slate-900 hover:bg-black text-white font-bold py-3.5 px-4 rounded-2xl transition-all shadow-md hover:shadow-xl hover:-translate-y-0.5 disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none flex items-center justify-center gap-2"
                    >
                      {submitting ? "Enviando..." : successMsg ? "¡Listo!" : editReviewId ? "Actualizar Reseña" : "Publicar Reseña"}
                    </button>

                    {editReviewId && (
                      <button
                        type="button"
                        onClick={() => {
                          setEditReviewId(null);
                          setComentario("");
                          setRating(5);
                        }}
                        className="w-full mt-3 bg-white text-slate-500 font-bold py-3.5 px-4 rounded-2xl transition-all shadow-sm border border-slate-200 hover:bg-slate-50"
                      >
                        Cancelar Edición
                      </button>
                    )}

                    {/* Toast Success Message Inline */}
                    {successMsg && (
                      <div className="mt-4 bg-emerald-50 text-emerald-600 border border-emerald-100 p-3 rounded-xl text-sm font-bold text-center flex items-center justify-center gap-2 animate-in fade-in slide-in-from-bottom-2 duration-300">
                        <ShieldCheck className="w-4 h-4" />
                        {successMsg}
                      </div>
                    )}
                  </div>
                </form>
              ) : (
                <div className="bg-slate-50 p-8 rounded-3xl border border-slate-100 text-center shadow-sm">
                  <div className="w-16 h-16 bg-white rounded-2xl shadow-sm border border-slate-100 flex items-center justify-center mx-auto mb-4">
                    <Star className="w-8 h-8 text-amber-400 fill-amber-400" />
                  </div>
                  <h4 className="font-black text-slate-900 mb-2">¡Gracias por tu opinión!</h4>
                  <p className="text-slate-500 font-medium text-sm leading-relaxed mb-4">
                    Ya has dejado una reseña para este producto. Puedes editarla o eliminarla desde la lista.
                  </p>
                </div>
              )
            ) : (
              <div className="bg-slate-50 p-8 rounded-3xl border border-slate-100 text-center shadow-sm">
                <div className="w-16 h-16 bg-white rounded-2xl shadow-sm border border-slate-100 flex items-center justify-center mx-auto mb-4">
                  <Star className="w-8 h-8 text-slate-300" />
                </div>
                <h4 className="font-black text-slate-900 mb-2">Solo compradores</h4>
                <p className="text-slate-500 font-medium text-sm leading-relaxed mb-4">
                  Para garantizar opiniones reales, debes comprar este producto para poder dejar una reseña.
                </p>
              </div>
            )
          ) : (
            <div className="bg-slate-50 p-8 rounded-3xl border border-slate-100 text-center shadow-sm">
              <div className="w-16 h-16 bg-white rounded-2xl shadow-sm border border-slate-100 flex items-center justify-center mx-auto mb-4">
                <MessageSquare className="w-8 h-8 text-slate-300" />
              </div>
              <p className="text-slate-600 font-bold mb-6">Inicia sesión para compartir tu opinión con la comunidad</p>
              <button
                onClick={() => router.push("/login")}
                className="inline-block w-full bg-white border border-slate-200 hover:border-slate-900 hover:text-slate-900 hover:shadow-md font-bold px-6 py-3 rounded-2xl transition-all"
              >
                Iniciar Sesión
              </button>
            </div>
          )}
        </div>

        {/* Lista de Reseñas */}
        <div className="lg:col-span-2 space-y-6">
          {resenas.length === 0 ? (
            <div className="text-center py-12 text-slate-500">
              <p className="text-lg">No hay reseñas todavía.</p>
              <p className="text-sm">¡Sé el primero en opinar!</p>
            </div>
          ) : (
            resenas.map((resena: any) => (
              <div key={resena.id?.toString() || Math.random()} className="bg-slate-50/50 hover:bg-white rounded-3xl p-6 relative group transition-all duration-300 border border-slate-100 hover:shadow-xl hover:-translate-y-1 mb-4 overflow-hidden">
                <MessageSquare className="w-24 h-24 text-slate-100 absolute -bottom-6 -right-6 -rotate-12 opacity-50 group-hover:text-slate-200 group-hover:scale-110 transition-all duration-500" />
                
                <div className="relative z-10 flex flex-col sm:flex-row justify-between items-start gap-4 mb-4">
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 rounded-2xl bg-indigo-50 text-indigo-600 flex items-center justify-center font-black text-xl shadow-inner border border-indigo-100">
                      {resena.users?.name?.charAt(0).toUpperCase() || "A"}
                    </div>
                    <div>
                      <p className="font-black text-slate-900 tracking-tight">{resena.users?.name || "Anónimo"}</p>
                      <p className="text-xs font-bold text-slate-400 mt-0.5">
                        {tiempoTranscurrido(resena.created_at)}
                      </p>
                    </div>
                  </div>
                  <div className="flex flex-col items-end gap-2">
                    <div className="flex bg-white px-3 py-1.5 rounded-full shadow-sm border border-slate-100">
                      {[...Array(5)].map((_, i) => (
                        <Star key={i} className={`w-4 h-4 ${i < resena.calificacion ? 'fill-amber-400 text-amber-400' : 'text-slate-100'}`} />
                      ))}
                    </div>
                    {session?.user?.id && session.user.id.toString() === resena.user_id?.toString() && (
                      <div className="flex gap-2">
                        <button
                          onClick={() => {
                            setEditReviewId(resena.id.toString());
                            setRating(resena.calificacion);
                            setComentario(resena.comentario || "");
                            document.getElementById("review-form")?.scrollIntoView({ behavior: 'smooth', block: 'center' });
                          }}
                          className="text-xs text-slate-400 hover:text-indigo-500 font-bold flex items-center gap-1 transition-colors bg-white px-2 py-1 rounded-md border border-transparent hover:border-indigo-100 shadow-sm"
                        >
                          <Edit2 className="w-3 h-3" /> Editar
                        </button>
                        <button
                          onClick={() => setReviewToDelete(resena.id.toString())}
                          className="text-xs text-slate-400 hover:text-rose-500 font-bold flex items-center gap-1 transition-colors bg-white px-2 py-1 rounded-md border border-transparent hover:border-rose-100 shadow-sm"
                        >
                          <Trash2 className="w-3 h-3" /> Eliminar
                        </button>
                      </div>
                    )}
                  </div>
                </div>
                <p className="text-slate-600 leading-relaxed relative z-10 font-medium">"{resena.comentario}"</p>
              </div>
            ))
          )}
        </div>
      </div>

      {/* Modal de Confirmación de Eliminación */}
      {reviewToDelete && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 backdrop-blur-sm p-4 animate-in fade-in duration-200">
          <div className="bg-white rounded-3xl p-8 max-w-sm w-full shadow-2xl border border-slate-100 animate-in zoom-in-95 duration-200">
            <div className="w-16 h-16 bg-rose-50 text-rose-500 rounded-full flex items-center justify-center mx-auto mb-6">
              <Trash2 className="w-8 h-8" />
            </div>
            <h3 className="text-xl font-black text-slate-900 text-center mb-2">¿Eliminar reseña?</h3>
            <p className="text-slate-500 text-center mb-8 font-medium">
              Esta acción no se puede deshacer. Tu opinión desaparecerá permanentemente.
            </p>
            <div className="flex gap-3">
              <button
                onClick={() => setReviewToDelete(null)}
                className="flex-1 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold py-3 px-4 rounded-2xl transition-colors"
              >
                Cancelar
              </button>
              <button
                onClick={async () => {
                  setSubmitting(true);
                  try {
                    await fetch(`/api/resenas/${reviewToDelete}`, { method: 'DELETE' });
                    setResenas(resenas.filter((r: any) => r.id.toString() !== reviewToDelete));
                    setReviewToDelete(null);
                    router.refresh();
                  } finally {
                    setSubmitting(false);
                  }
                }}
                disabled={submitting}
                className="flex-1 bg-rose-500 hover:bg-rose-600 text-white font-bold py-3 px-4 rounded-2xl transition-all shadow-md hover:shadow-lg disabled:opacity-50 flex justify-center items-center"
              >
                {submitting ? "Eliminando..." : "Sí, eliminar"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

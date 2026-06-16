"use client";

import { useCartStore } from "@/store/useCartStore";
import { useSession } from "next-auth/react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, useEffect } from "react";
import { motion } from "framer-motion";

export default function CheckoutPage() {
  const { items, getCartTotal, clearCart } = useCartStore();
  const { data: session, status } = useSession();
  const router = useRouter();
  
  const formatter = new Intl.NumberFormat('es-MX', {
    style: 'currency',
    currency: 'MXN',
  });
  
  const [mounted, setMounted] = useState(false);
  const [procesando, setProcesando] = useState(false);
  const [pagoExitoso, setPagoExitoso] = useState(false);

  // Perfil y Validación
  const [profile, setProfile] = useState<any>(null);
  const [profileLoading, setProfileLoading] = useState(true);

  // Tarjeta Manual
  const [ccNumber, setCcNumber] = useState("");
  const [ccExpiry, setCcExpiry] = useState("");
  const [ccCvc, setCcCvc] = useState("");

  // Cupón
  const [codigoCupon, setCodigoCupon] = useState("");
  const [cuponData, setCuponData] = useState<any>(null);
  const [cuponError, setCuponError] = useState("");
  const [validandoCupon, setValidandoCupon] = useState(false);

  // Tarjeta Seleccionada (ID)
  const [selectedCardId, setSelectedCardId] = useState<string>("manual");

  useEffect(() => {
    setMounted(true);
    if (status === "unauthenticated") {
      router.push("/login?callbackUrl=/checkout");
    } else if (status === "authenticated") {
      fetch("/api/user/profile")
        .then(res => res.json())
        .then(data => {
          setProfile(data);
          setProfileLoading(false);
        })
        .catch(() => setProfileLoading(false));
    }
  }, [status, router]);

  if (!mounted || status === "loading" || profileLoading) {
    return <div className="min-h-screen flex items-center justify-center"><div className="animate-spin rounded-full h-12 w-12 border-b-2 border-slate-900"></div></div>;
  }

  if (status === "unauthenticated") return null;

  const isProfileComplete = profile && profile.telefono && profile.direccion && profile.rfc;

  if (!isProfileComplete && status === "authenticated" && !profileLoading && !pagoExitoso) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center py-20 px-4">
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white p-10 sm:p-14 rounded-[2.5rem] shadow-xl max-w-lg w-full text-center border border-slate-100"
        >
          <div className="w-24 h-24 bg-rose-50 rounded-full flex items-center justify-center mx-auto mb-8 relative">
            <div className="w-16 h-16 bg-rose-100 text-rose-500 rounded-full flex items-center justify-center">
              <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"></path></svg>
            </div>
          </div>
          <h2 className="text-3xl font-black text-slate-800 mb-4 tracking-tight">Faltan Tus Datos</h2>
          <p className="text-slate-500 mb-10 leading-relaxed">Para poder enviarte tus productos y generar el recibo, necesitamos tu información de contacto (Teléfono, Dirección y RFC).</p>
          <Link href="/mi-cuenta" className="inline-flex items-center justify-center w-full bg-slate-900 text-white font-bold py-4 px-8 rounded-2xl hover:bg-black transition-all shadow-xl hover:shadow-indigo-600/30 group">
            <span>Completar mi Perfil</span>
            <svg className="w-5 h-5 ml-2 transform group-hover:translate-x-1 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M14 5l7 7m0 0l-7 7m7-7H3"></path></svg>
          </Link>
        </motion.div>
      </div>
    );
  }

  if (pagoExitoso) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center py-20 px-4 overflow-hidden relative">
        {/* Decorative background elements */}
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] bg-gradient-to-tr from-emerald-100/40 to-teal-50/40 rounded-full blur-3xl -z-10"></div>
        
        <motion.div 
          initial={{ opacity: 0, scale: 0.9, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          transition={{ duration: 0.5, type: "spring" }}
          className="bg-white p-10 sm:p-14 rounded-[2.5rem] shadow-2xl max-w-lg w-full text-center border border-slate-100 relative z-10 overflow-hidden"
        >
          <div className="absolute top-0 left-0 w-full h-32 bg-gradient-to-b from-emerald-50 to-transparent pointer-events-none"></div>
          
          <motion.div 
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ delay: 0.2, type: "spring", stiffness: 200 }}
            className="w-28 h-28 bg-emerald-100 rounded-full flex items-center justify-center mx-auto mb-8 relative shadow-inner"
          >
            <div className="w-20 h-20 bg-emerald-500 rounded-full flex items-center justify-center shadow-lg shadow-emerald-500/40">
              <svg className="w-10 h-10 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth="3">
                <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7"></path>
              </svg>
            </div>
          </motion.div>
          
          <h2 className="text-4xl font-black text-slate-900 mb-4 tracking-tight">¡Compra Exitosa!</h2>
          <p className="text-lg text-slate-500 mb-10 leading-relaxed">
            Tu pedido ha sido procesado de forma segura y ya estamos preparándolo. Hemos enviado tu comprobante a <span className="font-bold text-slate-700">{session?.user?.email}</span>.
          </p>
          
          <div className="bg-slate-50 rounded-2xl p-6 mb-10 border border-slate-100 text-left">
            <p className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-3">Se enviará a:</p>
            <p className="font-medium text-slate-800 flex items-start gap-3 mb-2">
              <svg className="w-5 h-5 text-slate-700 mt-0.5 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"></path><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z"></path></svg>
              <span>{profile?.direccion}</span>
            </p>
          </div>

          <Link href="/" className="inline-flex items-center justify-center w-full bg-slate-900 text-white font-bold py-4 px-8 rounded-2xl hover:bg-slate-800 transition-all shadow-xl hover:shadow-slate-900/20 group">
            <span>Volver a la Tienda</span>
            <svg className="w-5 h-5 ml-2 transform group-hover:translate-x-1 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M14 5l7 7m0 0l-7 7m7-7H3"></path></svg>
          </Link>
        </motion.div>
      </div>
    );
  }

  const handlePagar = async () => {
    setProcesando(true);
    
    try {
      const payload = { 
        items, 
        total: getCartTotal(),
        cupon_id: cuponData?.cupon_id || null
      };

      const res = await fetch("/api/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      });
      
      if (!res.ok) {
        throw new Error("Error en el checkout");
      }
      
      setProcesando(false);
      setPagoExitoso(true);
      clearCart();
    } catch (error) {
      console.error(error);
      setProcesando(false);
      alert("Hubo un error al procesar tu pago. Por favor intenta de nuevo.");
    }
  };

  const handleAplicarCupon = async () => {
    if (!codigoCupon.trim()) return;
    setValidandoCupon(true);
    setCuponError("");
    try {
      const res = await fetch("/api/checkout/apply-coupon", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ codigo: codigoCupon, items })
      });
      const data = await res.json();
      if (data.valid) {
        setCuponData(data);
      } else {
        setCuponError(data.message);
        setCuponData(null);
      }
    } catch (err) {
      setCuponError("Error al aplicar cupón");
      setCuponData(null);
    } finally {
      setValidandoCupon(false);
    }
  };

  const subtotal = getCartTotal();
  const total = Math.max(0, subtotal - (cuponData?.descuento_monto || 0));
  
  const isManualCardValid = ccNumber.replace(/\s/g, '').length >= 15 && ccExpiry.length >= 4 && ccCvc.length >= 3;
  const isCardValid = selectedCardId !== "manual" || isManualCardValid;

  return (
    <div className="min-h-screen bg-slate-50 pt-8 pb-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <h1 className="text-3xl font-black text-slate-900 mb-8">Checkout Seguro</h1>

        <div className="lg:grid lg:grid-cols-12 lg:gap-12">
          {/* Detalles de envío y pago */}
          <div className="lg:col-span-7 space-y-8">
            <div className="bg-white rounded-3xl p-8 shadow-sm border border-slate-100">
              <h2 className="text-xl font-bold text-slate-800 mb-6 flex items-center">
                <span className="w-8 h-8 rounded-full bg-slate-200 text-slate-900 flex items-center justify-center mr-3 text-sm">1</span>
                Información de Contacto
              </h2>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Nombre Completo</label>
                  <input type="text" value={session?.user?.name || ""} disabled className="w-full px-4 py-3 rounded-xl border border-slate-200 bg-slate-50 text-slate-500" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Correo Electrónico</label>
                  <input type="email" value={session?.user?.email || ""} disabled className="w-full px-4 py-3 rounded-xl border border-slate-200 bg-slate-50 text-slate-500" />
                </div>
              </div>
            </div>

            <div className="bg-white rounded-3xl p-8 shadow-sm border border-slate-100">
              <h2 className="text-xl font-bold text-slate-800 mb-6 flex items-center">
                <span className="w-8 h-8 rounded-full bg-slate-200 text-slate-900 flex items-center justify-center mr-3 text-sm">2</span>
                Método de Pago
              </h2>
              
              <div className="space-y-4">
                {profile?.tarjetas?.map((tarjeta: any) => (
                  <div 
                    key={tarjeta.id}
                    onClick={() => setSelectedCardId(tarjeta.id)}
                    className={`border-2 rounded-xl p-4 flex items-center cursor-pointer transition-all ${selectedCardId === tarjeta.id ? 'border-slate-900 bg-slate-100/50' : 'border-slate-100 hover:border-slate-300 bg-white'}`}
                  >
                    <input type="radio" checked={selectedCardId === tarjeta.id} readOnly className="w-5 h-5 text-slate-900" />
                    <div className="ml-4 flex-1 flex justify-between items-center">
                      <div>
                        <span className="font-bold text-slate-800 block">{tarjeta.marca} que termina en {tarjeta.ultimos_cuatro}</span>
                        <span className="text-xs text-slate-500">Vence: {tarjeta.mes_expiracion}/{tarjeta.anio_expiracion} - {tarjeta.nombre_titular}</span>
                      </div>
                      <svg className={`w-8 h-8 ${selectedCardId === tarjeta.id ? 'text-slate-900' : 'text-slate-300'}`} fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z"></path></svg>
                    </div>
                  </div>
                ))}

                <div 
                  onClick={() => setSelectedCardId("manual")}
                  className={`border-2 rounded-xl p-4 flex flex-col cursor-pointer transition-all ${selectedCardId === "manual" ? 'border-slate-900 bg-slate-100/50' : 'border-slate-100 hover:border-slate-300 bg-white'}`}
                >
                  <div className="flex items-center">
                    <input type="radio" checked={selectedCardId === "manual"} readOnly className="w-5 h-5 text-slate-900" />
                    <div className="ml-4 flex-1 flex justify-between items-center">
                      <span className="font-bold text-slate-800">Ingresar otra tarjeta (Simulación)</span>
                      <div className="flex space-x-2">
                        <div className={`w-8 h-5 rounded ${selectedCardId === "manual" ? 'bg-indigo-200' : 'bg-slate-200'}`}></div>
                        <div className={`w-8 h-5 rounded ${selectedCardId === "manual" ? 'bg-indigo-200' : 'bg-slate-200'}`}></div>
                      </div>
                    </div>
                  </div>

                  {selectedCardId === "manual" && (
                    <motion.div 
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: "auto" }}
                      className="mt-6 grid grid-cols-2 gap-4 ml-9"
                    >
                      <div className="col-span-2">
                        <input 
                          type="text" 
                          value={ccNumber} 
                          onChange={e => setCcNumber(e.target.value.replace(/\D/g, '').replace(/(.{4})/g, '$1 ').trim())} 
                          maxLength={19} 
                          placeholder="Número de tarjeta (ej. 4111 1111 1111 1111)" 
                          className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-slate-900 outline-none transition-all font-mono tracking-wider bg-slate-50" 
                        />
                      </div>
                      <div>
                        <input 
                          type="text" 
                          value={ccExpiry} 
                          onChange={e => {
                            let val = e.target.value.replace(/\D/g, '');
                            
                            if (val.length >= 1) {
                              const firstDigit = parseInt(val[0]);
                              if (firstDigit > 1) {
                                val = `0${firstDigit}` + val.substring(1);
                              }
                            }
                            
                            if (val.length >= 2) {
                              const month = parseInt(val.substring(0, 2));
                              if (month > 12) {
                                val = '12' + val.substring(2);
                              } else if (month === 0) {
                                val = '01' + val.substring(2);
                              }
                              
                              if (val.length > 2) {
                                val = val.substring(0, 2) + '/' + val.substring(2, 4);
                              }
                            }
                            
                            setCcExpiry(val);
                          }} 
                          maxLength={5} 
                          placeholder="MM/AA" 
                          className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-slate-900 outline-none transition-all font-mono tracking-widest text-center bg-slate-50" 
                        />
                      </div>
                      <div>
                        <input 
                          type="password" 
                          value={ccCvc} 
                          onChange={e => setCcCvc(e.target.value.replace(/\D/g, ''))} 
                          maxLength={4} 
                          placeholder="CVC" 
                          className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-slate-900 outline-none transition-all font-mono tracking-widest text-center bg-slate-50" 
                        />
                      </div>
                    </motion.div>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* Resumen del pedido */}
          <div className="lg:col-span-5 mt-8 lg:mt-0">
            <div className="bg-white rounded-3xl p-8 shadow-xl shadow-slate-200/50 border border-slate-100 sticky top-24">
              <h3 className="text-2xl font-black text-slate-800 mb-6">Tu Pedido</h3>
              
              <div className="max-h-64 overflow-y-auto pr-2 space-y-4 mb-6 scrollbar-thin scrollbar-thumb-slate-200">
                {items.map((item) => (
                  <div key={item.id} className="flex items-center gap-4">
                    <div className="w-16 h-16 bg-slate-50 rounded-lg flex items-center justify-center p-1 flex-shrink-0 relative">
                      <img src={item.imagen ? `/storage/${item.imagen}` : "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=800&q=80"} alt={item.nombre} className="object-contain w-full h-full mix-blend-multiply" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <h4 className="text-sm font-bold text-slate-800 truncate">{item.nombre}</h4>
                      <p className="text-sm text-slate-500">Cant: {item.cantidad}</p>
                    </div>
                    <div className="text-right">
                      <p className="font-bold text-slate-800">{formatter.format(item.precio * item.cantidad)}</p>
                    </div>
                  </div>
                ))}
              </div>

              <div className="space-y-3 pt-4 border-t border-slate-100">
                <div className="pb-4">
                  <label className="block text-sm font-bold text-slate-700 mb-2">Código de Descuento</label>
                  <div className="flex gap-2">
                    <input 
                      type="text" 
                      value={codigoCupon}
                      onChange={(e) => setCodigoCupon(e.target.value.toUpperCase())}
                      placeholder="Ej. VERANO2026"
                      disabled={cuponData !== null}
                      className="flex-1 px-4 py-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-slate-900 outline-none transition-all font-mono uppercase bg-slate-50 disabled:opacity-50"
                    />
                    {cuponData ? (
                      <button 
                        onClick={() => { setCuponData(null); setCodigoCupon(""); }}
                        className="px-4 py-3 bg-red-50 text-red-600 rounded-xl font-bold hover:bg-red-100 transition-colors"
                      >
                        Quitar
                      </button>
                    ) : (
                      <button 
                        onClick={handleAplicarCupon}
                        disabled={validandoCupon || !codigoCupon.trim()}
                        className="px-6 py-3 bg-slate-900 text-white rounded-xl font-bold hover:bg-slate-800 transition-colors disabled:opacity-50"
                      >
                        {validandoCupon ? "..." : "Aplicar"}
                      </button>
                    )}
                  </div>
                  {cuponError && <p className="text-red-500 text-sm mt-2 font-medium">{cuponError}</p>}
                  {cuponData && <p className="text-emerald-600 text-sm mt-2 font-medium">¡Cupón aplicado correctamente!</p>}
                </div>

                <div className="flex justify-between text-slate-500">
                  <span>Subtotal</span>
                  <span className="font-medium text-slate-800">{formatter.format(subtotal)}</span>
                </div>
                {cuponData && (
                  <div className="flex justify-between text-rose-500">
                    <span>Descuento ({cuponData.codigo})</span>
                    <span className="font-medium">-{formatter.format(cuponData.descuento_monto)}</span>
                  </div>
                )}
                <div className="flex justify-between text-slate-500">
                  <span>Envío</span>
                  <span className="font-medium text-emerald-600">Gratis</span>
                </div>
              </div>
              
              <div className="pt-4 mt-4 border-t-2 border-slate-100 border-dashed">
                <div className="flex justify-between items-center mb-6">
                  <span className="text-lg font-bold text-slate-800">Total a Pagar</span>
                  <span className="text-3xl font-black text-slate-900">{formatter.format(total)}</span>
                </div>

                <button 
                  onClick={handlePagar}
                  disabled={procesando || items.length === 0 || !isCardValid}
                  className="w-full bg-slate-900 text-white flex items-center justify-center space-x-2 py-4 rounded-xl font-bold hover:bg-slate-800 transition-all shadow-lg hover:shadow-slate-900/30 disabled:opacity-50 disabled:cursor-not-allowed group"
                >
                  {procesando ? (
                    <div className="flex items-center space-x-2">
                      <div className="w-5 h-5 border-2 border-white/20 border-t-white rounded-full animate-spin"></div>
                      <span>Procesando...</span>
                    </div>
                  ) : (
                    <span>Pagar Ahora</span>
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

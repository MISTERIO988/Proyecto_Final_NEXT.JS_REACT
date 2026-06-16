"use client";

import { useCartStore } from "@/store/useCartStore";
import Link from "next/link";
import Image from "next/image";
import { useEffect, useState } from "react";
import { motion } from "framer-motion";

export default function CarritoPage() {
  const { items, updateQuantity, removeItem, getCartTotal } = useCartStore();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const formatter = new Intl.NumberFormat('es-MX', {
    style: 'currency',
    currency: 'MXN',
  });

  if (!mounted) return <div className="min-h-screen flex items-center justify-center"><div className="animate-spin rounded-full h-12 w-12 border-b-2 border-slate-900"></div></div>;

  return (
    <div className="min-h-screen bg-slate-50 pt-8 pb-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center space-x-2 mb-8">
          <Link href="/" className="text-slate-500 hover:text-slate-900 transition-colors">Inicio</Link>
          <span className="text-slate-400">/</span>
          <span className="font-semibold text-slate-800">Mi Carrito</span>
        </div>

        <h1 className="text-4xl font-black text-slate-900 mb-8">Carrito de Compras</h1>

        {items.length === 0 ? (
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-white rounded-3xl p-12 text-center shadow-sm border border-slate-100"
          >
            <div className="w-24 h-24 bg-slate-100 rounded-full flex items-center justify-center mx-auto mb-6">
              <svg className="w-12 h-12 text-slate-700" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z"></path>
              </svg>
            </div>
            <h2 className="text-2xl font-bold text-slate-800 mb-2">Tu carrito está vacío</h2>
            <p className="text-slate-500 mb-8 max-w-md mx-auto">Parece que aún no has agregado ningún producto. ¡Explora nuestra tienda y encuentra algo increíble!</p>
            <Link href="/" className="inline-block bg-slate-900 text-white px-8 py-4 rounded-xl font-bold hover:bg-black transition-all shadow-lg hover:shadow-indigo-600/30">
              Ir de Compras
            </Link>
          </motion.div>
        ) : (
          <div className="lg:grid lg:grid-cols-12 lg:gap-12 items-start">
            <div className="lg:col-span-8 space-y-6">
              {items.map((item, index) => (
                <motion.div 
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: index * 0.1 }}
                  key={item.id} 
                  className="bg-white rounded-3xl p-6 shadow-sm border border-slate-100 flex flex-col sm:flex-row gap-6 relative group"
                >
                  <button 
                    onClick={() => removeItem(item.id)}
                    className="absolute top-4 right-4 p-2 text-rose-400 hover:text-white hover:bg-rose-500 rounded-xl transition-all shadow-sm hover:shadow-rose-500/30 opacity-0 group-hover:opacity-100 sm:opacity-100"
                  >
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"></path>
                    </svg>
                  </button>

                  <div className="w-full sm:w-32 h-32 bg-slate-50 rounded-2xl relative flex items-center justify-center p-2 flex-shrink-0">
                    <img
                      src={item.imagen ? `/storage/${item.imagen}` : "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=800&q=80"}
                      alt={item.nombre}
                      className="object-contain w-full h-full mix-blend-multiply"
                    />
                  </div>

                  <div className="flex-1 flex flex-col justify-between">
                    <div>
                      <h3 className="text-xl font-bold text-slate-800 pr-8">{item.nombre}</h3>
                      <p className="text-2xl font-black text-slate-900 mt-2">{formatter.format(item.precio)}</p>
                    </div>

                    <div className="flex items-center justify-between mt-6">
                      <div className="flex items-center border-2 border-slate-100 rounded-xl bg-slate-50 p-1">
                        <button 
                          onClick={() => updateQuantity(item.id, Math.max(1, item.cantidad - 1))}
                          className="w-8 h-8 flex items-center justify-center text-slate-500 hover:bg-white hover:text-slate-800 rounded-lg shadow-sm transition-all"
                        >
                          -
                        </button>
                        <span className="w-12 text-center font-bold text-slate-800">{item.cantidad}</span>
                        <button 
                          onClick={() => updateQuantity(item.id, Math.min(item.stock, item.cantidad + 1))}
                          disabled={item.cantidad >= item.stock}
                          className="w-8 h-8 flex items-center justify-center text-slate-500 hover:bg-white hover:text-slate-800 rounded-lg shadow-sm transition-all disabled:opacity-30 disabled:cursor-not-allowed"
                        >
                          +
                        </button>
                      </div>
                      
                      <p className="font-bold text-slate-500 hidden sm:block">
                        Subtotal: <span className="text-slate-800">{formatter.format(item.precio * item.cantidad)}</span>
                      </p>
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>

            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
              className="lg:col-span-4 mt-8 lg:mt-0"
            >
              <div className="bg-white rounded-3xl p-8 shadow-xl shadow-slate-200/50 border border-slate-100 sticky top-24">
                <h3 className="text-2xl font-black text-slate-800 mb-6">Resumen de Orden</h3>
                
                <div className="space-y-4 mb-6">
                  <div className="flex justify-between text-slate-500">
                    <span>Subtotal</span>
                    <span className="font-medium text-slate-800">{formatter.format(getCartTotal())}</span>
                  </div>
                  <div className="flex justify-between text-slate-500">
                    <span>Envío</span>
                    <span className="font-medium text-emerald-600">Gratis</span>
                  </div>
                  
                  <div className="pt-4 mt-4 border-t-2 border-slate-100 border-dashed">
                    <div className="flex justify-between items-center">
                      <span className="text-lg font-bold text-slate-800">Total</span>
                      <span className="text-3xl font-black text-slate-900">{formatter.format(getCartTotal())}</span>
                    </div>
                    <p className="text-xs text-slate-400 mt-1 text-right">IVA incluido</p>
                  </div>
                </div>

                <Link href="/checkout" className="w-full bg-slate-900 text-white flex items-center justify-center space-x-2 py-4 rounded-xl font-bold hover:bg-slate-800 transition-all shadow-lg hover:shadow-slate-900/30">
                  <span>Proceder al Pago</span>
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M14 5l7 7m0 0l-7 7m7-7H3"></path>
                  </svg>
                </Link>

                <div className="mt-6 flex items-center justify-center space-x-4 text-slate-400">
                  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z"></path></svg>
                  <span className="text-sm">Pago 100% Seguro</span>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </div>
    </div>
  );
}

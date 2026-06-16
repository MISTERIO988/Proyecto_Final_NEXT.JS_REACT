"use client";

import { useState } from "react";
import { Plus } from "lucide-react";
import { agregarTarjeta } from "./actions";
import toast from "react-hot-toast";

export default function CardForm() {
  const [numero, setNumero] = useState("");
  const [fecha, setFecha] = useState("");
  const [cvc, setCvc] = useState("");
  const [nombre, setNombre] = useState("");
  const [isPending, setIsPending] = useState(false);

  const getCardType = (num: string) => {
    if (num.startsWith("4")) return "VISA";
    if (num.startsWith("5")) return "MASTERCARD";
    if (num.startsWith("3")) return "AMEX";
    return "TARJETA";
  };

  const getCardGradient = (marca: string) => {
    switch (marca.toUpperCase()) {
      case "VISA": return "from-blue-900 to-blue-800";
      case "MASTERCARD": return "from-rose-600 to-orange-500";
      case "AMEX": return "from-cyan-900 to-blue-900";
      default: return "from-slate-900 to-slate-800";
    }
  };

  const handleNumeroChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value.replace(/\D/g, '');
    let formatted = val;
    if (val.length > 0) {
      formatted = val.match(/.{1,4}/g)?.join(' ') || val;
    }
    setNumero(formatted.substring(0, 19));
  };

  const handleFechaChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    let val = e.target.value.replace(/\D/g, '');
    
    if (val.length >= 1) {
      const firstDigit = parseInt(val[0]);
      // Si el primer número es mayor a 1, asumimos que es el mes y agregamos un 0
      if (firstDigit > 1) {
        val = `0${firstDigit}` + val.substring(1);
      }
    }
    
    if (val.length >= 2) {
      const month = parseInt(val.substring(0, 2));
      // Si el mes es mayor a 12, lo limitamos a 12
      if (month > 12) {
        val = '12' + val.substring(2);
      } else if (month === 0) {
        // No existe el mes 00
        val = '01' + val.substring(2);
      }
      
      if (val.length > 2) {
        val = val.substring(0, 2) + '/' + val.substring(2, 4);
      }
    }
    
    setFecha(val);
  };

  const handleSubmit = async (formData: FormData) => {
    setIsPending(true);
    const res = await agregarTarjeta(formData);
    setIsPending(false);
    if (res.success) {
      toast.success("Tarjeta vinculada correctamente", {
        style: { borderRadius: '1rem', background: '#10b981', color: '#fff', fontWeight: 'bold' }
      });
      setNumero("");
      setFecha("");
      setCvc("");
      setNombre("");
    } else {
      toast.error(res.error || "Ocurrió un error");
    }
  };

  const isComplete = numero.length >= 19 && fecha.length === 5 && cvc.length >= 3 && nombre.trim().length > 0;

  return (
    <div className="space-y-8">
      {/* Interactive Card Preview */}
      <div className={`w-full max-w-sm mx-auto h-[13rem] bg-gradient-to-tr ${getCardGradient(getCardType(numero))} rounded-3xl shadow-2xl p-6 sm:p-8 text-white relative overflow-hidden transition-all duration-500 transform hover:scale-[1.03]`}>
        <div className="absolute top-0 right-0 w-40 h-40 bg-white/10 rounded-full -mr-10 -mt-10 blur-2xl transition-all duration-500"></div>
        <div className="absolute bottom-0 left-0 w-32 h-32 bg-black/20 rounded-full -ml-10 -mb-10 blur-xl transition-all duration-500"></div>
        
        <div className="relative z-10 flex flex-col h-full justify-between">
          <div className="flex justify-between items-start">
            <svg className="w-10 h-10 opacity-80" viewBox="0 0 48 48" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path d="M4 14C4 10.6863 6.68629 8 10 8H38C41.3137 8 44 10.6863 44 14V34C44 37.3137 41.3137 40 38 40H10C6.68629 40 4 37.3137 4 34V14Z" fill="white" fillOpacity="0.2"/>
              <path d="M12 20C12 18.8954 12.8954 18 14 18H20C21.1046 18 22 18.8954 22 20V24C22 25.1046 21.1046 26 20 26H14C12.8954 26 12 25.1046 12 24V20Z" fill="white" fillOpacity="0.8"/>
            </svg>
            <span className="font-black text-2xl tracking-wider italic text-white/90 drop-shadow-sm transition-all duration-300">
              {getCardType(numero)}
            </span>
          </div>
          
          <div>
            <p className="font-mono text-xl sm:text-2xl tracking-[0.15em] sm:tracking-[0.2em] mb-4 drop-shadow-md">
              {numero || "•••• •••• •••• ••••"}
            </p>
            <div className="flex justify-between items-end">
              <div className="overflow-hidden">
                <p className="text-[10px] uppercase opacity-70 tracking-widest mb-1">Titular</p>
                <p className="font-bold text-sm tracking-widest uppercase truncate max-w-[180px]">
                  {nombre || "NOMBRE DEL TITULAR"}
                </p>
              </div>
              <div className="text-right">
                <p className="text-[10px] uppercase opacity-70 tracking-widest mb-1">Vence</p>
                <p className="font-mono text-sm tracking-widest">
                  {fecha || "MM/YY"}
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      <form action={handleSubmit} className="bg-slate-50 p-6 sm:p-8 rounded-3xl border border-slate-100 space-y-5">
        <div className="space-y-2">
          <label className="text-xs font-bold text-slate-700 uppercase tracking-wider">Nombre en la Tarjeta</label>
          <input 
            required
            type="text" 
            name="nombre"
            value={nombre}
            onChange={(e) => setNombre(e.target.value.toUpperCase())}
            placeholder="JUAN PEREZ" 
            className="w-full px-4 py-3 bg-white border border-slate-200 rounded-xl focus:ring-4 focus:ring-slate-900/20 focus:border-slate-900 transition-all outline-none" 
          />
        </div>

        <div className="space-y-2">
          <label className="text-xs font-bold text-slate-700 uppercase tracking-wider">Número de Tarjeta</label>
          <input 
            required
            type="text" 
            name="numero"
            value={numero}
            onChange={handleNumeroChange}
            maxLength={19}
            placeholder="0000 0000 0000 0000" 
            className="w-full px-4 py-3 bg-white border border-slate-200 rounded-xl font-mono focus:ring-4 focus:ring-slate-900/20 focus:border-slate-900 transition-all outline-none tracking-widest" 
          />
        </div>
        
        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-2">
            <label className="text-xs font-bold text-slate-700 uppercase tracking-wider">Vencimiento</label>
            <input 
              required
              type="text" 
              name="fecha_expiracion"
              value={fecha}
              onChange={handleFechaChange}
              placeholder="MM/YY" 
              maxLength={5}
              className="w-full px-4 py-3 bg-white border border-slate-200 rounded-xl font-mono focus:ring-4 focus:ring-slate-900/20 focus:border-slate-900 transition-all outline-none text-center tracking-widest" 
            />
          </div>
          <div className="space-y-2">
            <label className="text-xs font-bold text-slate-700 uppercase tracking-wider">CVC</label>
            <input 
              required
              type="password" 
              name="cvc"
              value={cvc}
              onChange={(e) => setCvc(e.target.value.replace(/\D/g, ''))}
              placeholder="123" 
              maxLength={4}
              className="w-full px-4 py-3 bg-white border border-slate-200 rounded-xl font-mono focus:ring-4 focus:ring-slate-900/20 focus:border-slate-900 transition-all outline-none text-center tracking-widest" 
            />
          </div>
        </div>

        <div className="pt-4">
          <button 
            type="submit" 
            disabled={isPending || !isComplete}
            className="w-full bg-slate-900 hover:bg-slate-800 text-white py-4 rounded-xl font-bold transition-all shadow-xl hover:shadow-slate-900/30 flex items-center justify-center gap-2 transform hover:-translate-y-0.5 disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none disabled:shadow-none group"
          >
            {isPending ? (
              <div className="w-5 h-5 border-2 border-white/20 border-t-white rounded-full animate-spin"></div>
            ) : (
              <Plus className="w-5 h-5 transform group-hover:rotate-90 transition-transform" />
            )}
            {isPending ? "Vinculando..." : "Vincular Tarjeta"}
          </button>
        </div>
      </form>
    </div>
  );
}

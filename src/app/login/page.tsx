"use client";

import { signIn, getSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { useState, useEffect } from "react";
import Link from "next/link";
import toast from "react-hot-toast";

export default function LoginPage() {
  const router = useRouter();
  const [isRightPanelActive, setIsRightPanelActive] = useState(false);
  
  // Login State
  const [loginEmail, setLoginEmail] = useState("");
  const [loginPassword, setLoginPassword] = useState("");
  const [loginError, setLoginError] = useState("");
  const [loginLoading, setLoginLoading] = useState(false);

  // Register State
  const [regName, setRegName] = useState("");
  const [regEmail, setRegEmail] = useState("");
  const [regPassword, setRegPassword] = useState("");
  const [regPasswordConfirm, setRegPasswordConfirm] = useState("");
  const [regError, setRegError] = useState("");
  const [regLoading, setRegLoading] = useState(false);
  const [registerSuccess, setRegisterSuccess] = useState(false);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    if (params.get("verified") === "true") {
      toast.success("¡Tu cuenta ha sido verificada! Ya puedes iniciar sesión.", { duration: 5000 });
      // Limpiar URL para que no vuelva a mostrar el toast al refrescar
      window.history.replaceState(null, "", "/login");
    }
    if (params.get("error") === "InvalidToken") {
      setLoginError("El enlace de verificación no es válido o ha expirado.");
    }
    if (params.get("error") === "VerificationFailed") {
      setLoginError("Ocurrió un error al verificar tu cuenta.");
    }
  }, []);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoginError("");
    setLoginLoading(true);

    const res = await signIn("credentials", {
      email: loginEmail,
      password: loginPassword,
      redirect: false,
    });

    if (res?.error) {
      if (res.error === "EmailNotVerified") {
        setLoginError("Debes confirmar tu correo electrónico antes de iniciar sesión. Por favor, revisa tu bandeja de entrada.");
      } else {
        setLoginError("Credenciales inválidas.");
      }
      setLoginLoading(false);
    } else {
      const session = await getSession();
      if ((session?.user as any)?.idperfil == 1) {
        router.push("/admin");
      } else {
        router.push("/");
      }
      router.refresh();
    }
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setRegError("");

    if (regPassword !== regPasswordConfirm) {
      setRegError("Las contraseñas no coinciden.");
      return;
    }

    setRegLoading(true);
    try {
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: regName, email: regEmail, password: regPassword }),
      });

      const data = await res.json();

      if (!res.ok) {
        setRegError(data.message || "Error al registrarse.");
        setRegLoading(false);
        return;
      }

      setRegLoading(false);
      setRegisterSuccess(true);
      
    } catch (error) {
      setRegError("Ocurrió un error inesperado.");
      setRegLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-100 flex items-center justify-center p-4 lg:p-8">
      
      <Link href="/" className="absolute top-8 left-8 text-slate-500 hover:text-slate-900 font-bold transition-colors z-[100]">
        ← Volver a la Tienda
      </Link>

      <div className="w-full max-w-4xl h-[600px] shadow-2xl rounded-3xl relative overflow-hidden bg-white">
        
        <div className={`slider-container relative w-full h-full bg-white overflow-hidden rounded-3xl ${isRightPanelActive ? "right-panel-active" : ""}`}>
          
          {/* Registro Panel */}
          <div className="form-container sign-up-container absolute top-0 h-full left-0 w-1/2 opacity-0">
            <form onSubmit={handleRegister} className="flex items-center justify-center flex-col px-8 lg:px-12 h-full text-center bg-white">
              {registerSuccess ? (
                <div className="flex flex-col items-center justify-center animate-in zoom-in duration-300">
                  <div className="w-20 h-20 bg-slate-200 text-slate-900 rounded-full flex items-center justify-center mb-6 shadow-inner">
                    <svg className="w-10 h-10" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"></path></svg>
                  </div>
                  <h2 className="text-2xl font-black text-slate-900 mb-2">¡Cuenta Creada!</h2>
                  <p className="text-slate-500 mb-8 px-4 leading-relaxed">
                    Hemos enviado un correo a <span className="font-bold text-slate-700">{regEmail}</span> con tus datos de acceso.
                  </p>
                  <button 
                    type="button"
                    onClick={() => {
                      setRegisterSuccess(false);
                      setIsRightPanelActive(false);
                      setLoginEmail(regEmail);
                    }}
                    className="bg-gradient-to-r from-slate-900 to-slate-800 text-white rounded-full font-bold text-sm px-10 py-3 uppercase tracking-wider shadow-lg hover:shadow-xl transition-all"
                  >
                    Ir a Iniciar Sesión
                  </button>
                </div>
              ) : (
                <>
                  <h1 className="font-bold text-3xl mb-4 text-slate-900">Crear Cuenta</h1>
                  
                  <div className="flex gap-4 mb-6">
                    <a href="#" className="border border-slate-200 rounded-full w-10 h-10 flex items-center justify-center hover:bg-slate-50 transition-colors">f</a>
                    <a href="#" className="border border-slate-200 rounded-full w-10 h-10 flex items-center justify-center hover:bg-slate-50 transition-colors">G+</a>
                    <a href="#" className="border border-slate-200 rounded-full w-10 h-10 flex items-center justify-center hover:bg-slate-50 transition-colors">in</a>
                  </div>
                  
                  <span className="text-sm text-slate-500 mb-4">o usa tu correo para registrarte</span>

                  {regError && <div className="text-rose-500 text-xs mb-2 font-bold bg-rose-50 p-2 rounded">{regError}</div>}

                  <input value={regName} onChange={e => setRegName(e.target.value)} className="w-full bg-slate-100 border-none rounded-xl mb-3 px-4 py-3 text-sm focus:ring-2 focus:ring-slate-900 outline-none transition-all" type="text" placeholder="Nombre Completo" required disabled={regLoading} />
                  <input value={regEmail} onChange={e => setRegEmail(e.target.value)} className="w-full bg-slate-100 border-none rounded-xl mb-3 px-4 py-3 text-sm focus:ring-2 focus:ring-slate-900 outline-none transition-all" type="email" placeholder="Correo Electrónico" required disabled={regLoading} />
                  <input value={regPassword} onChange={e => setRegPassword(e.target.value)} className="w-full bg-slate-100 border-none rounded-xl mb-3 px-4 py-3 text-sm focus:ring-2 focus:ring-slate-900 outline-none transition-all" type="password" placeholder="Contraseña" required disabled={regLoading} />
                  <input value={regPasswordConfirm} onChange={e => setRegPasswordConfirm(e.target.value)} className="w-full bg-slate-100 border-none rounded-xl mb-4 px-4 py-3 text-sm focus:ring-2 focus:ring-slate-900 outline-none transition-all" type="password" placeholder="Confirmar Contraseña" required disabled={regLoading} />

                  <button disabled={regLoading} className="bg-gradient-to-r from-slate-900 to-slate-800 text-white rounded-full font-bold text-sm px-10 py-3 uppercase tracking-wider transform transition-transform active:scale-95 hover:shadow-lg mt-2 disabled:opacity-70 disabled:cursor-not-allowed">
                    {regLoading ? "Registrando..." : "Registrarse"}
                  </button>
                </>
              )}
            </form>
          </div>

          {/* Login Panel */}
          <div className="form-container sign-in-container absolute top-0 h-full left-0 w-1/2">
            <form onSubmit={handleLogin} className="flex items-center justify-center flex-col px-8 lg:px-12 h-full text-center bg-white">
              <h1 className="font-bold text-3xl mb-4 text-slate-900">Iniciar Sesión</h1>
              
              <div className="flex gap-4 mb-6">
                <a href="#" className="border border-slate-200 rounded-full w-10 h-10 flex items-center justify-center hover:bg-slate-50 transition-colors">f</a>
                <a href="#" className="border border-slate-200 rounded-full w-10 h-10 flex items-center justify-center hover:bg-slate-50 transition-colors">G+</a>
                <a href="#" className="border border-slate-200 rounded-full w-10 h-10 flex items-center justify-center hover:bg-slate-50 transition-colors">in</a>
              </div>
              
              <span className="text-sm text-slate-500 mb-4">o usa tu cuenta existente</span>

              {loginError && <div className="text-rose-500 text-xs mb-2 font-bold">{loginError}</div>}

              <input value={loginEmail} onChange={e => setLoginEmail(e.target.value)} className="w-full bg-slate-100 border-none rounded-xl mb-3 px-4 py-3 text-sm focus:ring-2 focus:ring-slate-900 outline-none" type="email" placeholder="Correo Electrónico" required disabled={loginLoading} />
              <input value={loginPassword} onChange={e => setLoginPassword(e.target.value)} className="w-full bg-slate-100 border-none rounded-xl mb-3 px-4 py-3 text-sm focus:ring-2 focus:ring-slate-900 outline-none" type="password" placeholder="Contraseña" required disabled={loginLoading} />

              <a href="#" className="text-sm text-slate-500 hover:text-slate-900 my-3">¿Olvidaste tu contraseña?</a>

              <button disabled={loginLoading} className="bg-gradient-to-r from-slate-900 to-slate-800 text-white rounded-full font-bold text-sm px-10 py-3 uppercase tracking-wider transform transition-transform active:scale-95 hover:shadow-lg mt-2 disabled:opacity-70 disabled:cursor-not-allowed">
                {loginLoading ? "Entrando..." : "Entrar"}
              </button>
            </form>
          </div>

          {/* Overlay Panel */}
          <div className="overlay-container absolute top-0 left-1/2 w-1/2 h-full overflow-hidden z-[100]">
            <div className="overlay bg-gradient-to-r from-slate-900 to-slate-800 text-white relative -left-full h-full w-[200%]">
              
              <div className="overlay-panel overlay-left absolute flex items-center justify-center flex-col px-10 text-center top-0 h-full w-1/2">
                <h1 className="font-bold text-4xl mb-4">¡Hola de nuevo!</h1>
                <p className="text-indigo-100 text-sm mb-8 px-4 font-medium leading-relaxed">Si ya tienes una cuenta con nosotros, por favor inicia sesión con tu información personal.</p>
                <button type="button" onClick={() => setIsRightPanelActive(false)} className="ghost bg-transparent border-2 border-white text-white rounded-full font-bold text-sm px-10 py-3 uppercase tracking-wider transform transition-transform active:scale-95 hover:bg-white hover:text-slate-900">
                  Iniciar Sesión
                </button>
              </div>
              
              <div className="overlay-panel overlay-right absolute flex items-center justify-center flex-col px-10 text-center top-0 h-full w-1/2 right-0">
                <h1 className="font-bold text-4xl mb-4">¡Bienvenido!</h1>
                <p className="text-indigo-100 text-sm mb-8 px-4 font-medium leading-relaxed">Ingresa tus datos personales y Crea tu cuenta hoy mismo con nosotros.</p>
                <button type="button" onClick={() => setIsRightPanelActive(true)} className="ghost bg-transparent border-2 border-white text-white rounded-full font-bold text-sm px-10 py-3 uppercase tracking-wider transform transition-transform active:scale-95 hover:bg-white hover:text-slate-900">
                  Crear Cuenta
                </button>
              </div>
              
            </div>
          </div>
        </div>
      </div>

      <style dangerouslySetInnerHTML={{__html: `
        /* Base transitions and z-indexes */
        .form-container {
            transition: all 0.6s ease-in-out;
        }
        
        .sign-in-container {
            z-index: 2;
        }
        
        .sign-up-container {
            z-index: 1;
        }

        .overlay-container {
            transition: transform 0.6s ease-in-out;
        }

        .overlay {
            transition: transform 0.6s ease-in-out;
        }

        .overlay-panel {
            transition: transform 0.6s ease-in-out;
        }

        .overlay-left {
            transform: translateX(-20%);
        }

        .overlay-right {
            transform: translateX(0);
        }

        /* Animations for the slider when right panel is active */
        .slider-container.right-panel-active .sign-in-container {
            transform: translateX(100%);
        }
        
        .slider-container.right-panel-active .sign-up-container {
            transform: translateX(100%);
            opacity: 1;
            z-index: 5;
            animation: show 0.6s;
        }

        @keyframes show {
            0%, 49.99% { opacity: 0; z-index: 1; }
            50%, 100% { opacity: 1; z-index: 5; }
        }

        .slider-container.right-panel-active .overlay-container {
            transform: translateX(-100%);
        }

        .slider-container.right-panel-active .overlay {
            transform: translateX(50%);
        }

        .slider-container.right-panel-active .overlay-left {
            transform: translateX(0);
        }

        .slider-container.right-panel-active .overlay-right {
            transform: translateX(20%);
        }
      `}} />
    </div>
  );
}

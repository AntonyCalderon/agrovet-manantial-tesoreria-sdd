import React, { useState } from 'react';
import { 
  Lock, 
  Mail, 
  Eye, 
  EyeOff, 
  ShieldCheck, 
  ArrowRight, 
  Building2,
  UserPlus
} from 'lucide-react';

interface LoginScreenProps {
  onLogin: (email: string, password: string) => Promise<void>;
}

export default function LoginScreen({ onLogin }: LoginScreenProps) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) {
      setErrorMessage('Por favor ingrese su correo institucional.');
      return;
    }
    setErrorMessage('');
    setIsLoading(true);
    
    try { await onLogin(email,password); } catch(e) { setErrorMessage(e instanceof Error?e.message:'No se pudo iniciar sesión'); } finally { setIsLoading(false); }
  };

  return (
    <div className="min-h-screen w-full bg-[#faf9f4] flex flex-col justify-between selection:bg-[#cdecb8] selection:text-[#091c00]">
      {/* Top Brand Bar */}
      <header className="w-full px-8 py-5 border-b border-[#e3e3de] bg-[#faf9f4]/90 backdrop-blur-sm flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-[#163300] flex items-center justify-center text-white shadow-sm">
            <Building2 className="w-4 h-4 text-[#cdecb8]" />
          </div>
          <div>
            <span className="text-sm font-black tracking-tight text-[#091c00] block leading-none">
              AGROVET MANANTIAL
            </span>
            <span className="text-[10px] uppercase font-bold text-[#74796c] tracking-widest block mt-0.5">
              Gestión Financiera & Caja
            </span>
          </div>
        </div>

        <div className="hidden sm:flex items-center gap-2 text-xs font-semibold text-[#43483d] bg-white border border-[#e3e3de] px-3 py-1.5 rounded-full shadow-xs">
          <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
          Servidor Contable En Línea
        </div>
      </header>

      {/* Main Authentication Container */}
      <main className="flex-1 flex items-center justify-center px-4 py-12">
        <div className="w-full max-w-[440px]">
          {/* Card Frame */}
          <div className="bg-white border border-[#e3e3de] rounded-2xl p-8 shadow-sm">
            {/* Header within card */}
            <div className="text-center mb-8">
              <div className="w-12 h-12 rounded-2xl bg-[#f5f4ef] border border-[#e3e3de] flex items-center justify-center mx-auto mb-4 text-[#163300]">
                <Lock className="w-6 h-6 text-[#304f18]" />
              </div>
              <h1 className="text-2xl font-black text-[#091c00] tracking-tight">
                Iniciar Sesión
              </h1>
              <p className="text-xs font-semibold text-[#74796c] mt-1.5">
                Ingrese sus credenciales autorizadas para acceder al módulo de gestión financiera.
              </p>
            </div>

            {errorMessage && (
              <div className="mb-5 p-3 rounded-lg bg-[#ffdad6] border border-[#ba1a1a]/30 text-[#93000a] text-xs font-bold flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 shrink-0" />
                <span>{errorMessage}</span>
              </div>
            )}

            {/* Login Form */}
            <form onSubmit={handleSubmit} className="space-y-4">
              {/* Field: Correo / Usuario */}
              <div>
                <label className="block text-xs font-bold text-[#091c00] uppercase tracking-wider mb-1.5">
                  Correo Institucional o Usuario
                </label>
                <div className="relative flex items-center">
                  <span className="absolute left-3.5 text-[#74796c]">
                    <Mail className="w-4 h-4" />
                  </span>
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="usuario@agrovetmanantial.com"
                    className="w-full pl-10 pr-4 py-2.5 bg-[#faf9f4] border border-[#e3e3de] rounded-lg text-xs font-semibold text-[#1b1c19] focus:outline-none focus:border-[#091c00] focus:ring-1 focus:ring-[#091c00] transition-all placeholder-[#74796c]/60"
                    id="login-email"
                  />
                </div>
              </div>

              {/* Field: Contraseña */}
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="block text-xs font-bold text-[#091c00] uppercase tracking-wider">
                    Contraseña
                  </label>
                  <a
                    href="#recuperar"
                    onClick={(e) => {
                      e.preventDefault();
                      alert('Para restablecer su clave, comuníquese con el Administrador de Sistemas de Agrovet Manantial.');
                    }}
                    className="text-[11px] font-bold text-[#304f18] hover:underline"
                  >
                    ¿Olvidó su contraseña?
                  </a>
                </div>
                <div className="relative flex items-center">
                  <span className="absolute left-3.5 text-[#74796c]">
                    <Lock className="w-4 h-4" />
                  </span>
                  <input
                    type={showPassword ? 'text' : 'password'}
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••••••"
                    className="w-full pl-10 pr-10 py-2.5 bg-[#faf9f4] border border-[#e3e3de] rounded-lg text-xs font-semibold text-[#1b1c19] focus:outline-none focus:border-[#091c00] focus:ring-1 focus:ring-[#091c00] transition-all placeholder-[#74796c]/60"
                    id="login-password"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 text-[#74796c] hover:text-[#091c00] transition-colors p-1"
                    title={showPassword ? 'Ocultar contraseña' : 'Ver contraseña'}
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              {/* Remember Me Checkbox */}
              <div className="flex items-center justify-between pt-1">
                <label className="flex items-center gap-2 cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={rememberMe}
                    onChange={(e) => setRememberMe(e.target.checked)}
                    className="w-4 h-4 rounded border-[#e3e3de] text-[#163300] focus:ring-[#163300]"
                  />
                  <span className="text-xs font-semibold text-[#43483d]">
                    Recordar credenciales
                  </span>
                </label>
              </div>

              {/* Submit Button */}
              <button
                type="submit"
                disabled={isLoading}
                className="w-full py-3 px-4 bg-[#163300] hover:bg-[#091c00] text-white rounded-lg text-xs font-extrabold uppercase tracking-wider flex items-center justify-center gap-2 shadow-sm transition-all active:scale-[0.99] disabled:opacity-75 cursor-pointer mt-2"
                id="login-submit-button"
              >
                {isLoading ? (
                  <div className="flex items-center gap-2">
                    <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></span>
                    <span>Ingresando al sistema...</span>
                  </div>
                ) : (
                  <>
                    <span>Ingresar a Gestión Financiera</span>
                    <ArrowRight className="w-4 h-4" />
                  </>
                )}
              </button>
            </form>

            {/* Create Account Action */}
            <div className="mt-6 pt-5 border-t border-[#e3e3de] text-center">
              <p className="text-xs text-[#74796c] font-medium mb-3">
                ¿No cuenta con credenciales o necesita dar de alta un operador?
              </p>
              <button
                type="button"
                onClick={() => setErrorMessage('Solicite el alta al administrador de Sistemas.')}
                className="w-full py-2.5 px-4 bg-white border border-[#e3e3de] hover:bg-[#f5f4ef] text-[#091c00] rounded-lg text-xs font-bold transition-all flex items-center justify-center gap-2 shadow-2xs hover:border-[#74796c] cursor-pointer group"
                id="btn-crear-cuenta-login"
              >
                <UserPlus className="w-4 h-4 text-[#304f18] group-hover:scale-110 transition-transform" />
                <span>Solicitar acceso a Sistemas</span>
              </button>
            </div>
          </div>

          {/* Footer inside page */}
          <div className="text-center mt-6 text-[#74796c] text-[11px] font-semibold space-y-1">
            <p className="flex items-center justify-center gap-1.5">
              <ShieldCheck className="w-3.5 h-3.5 text-[#304f18]" />
              <span>Sistema Contable Agrovet Manantial</span>
            </p>
            <p className="text-[#74796c]/70 text-[10px]">
              © {new Date().getFullYear()} Agrovet Manantial S.A.C. Todos los derechos reservados.
            </p>
          </div>
        </div>
      </main>
    </div>
  );
}

import React, { useState } from 'react';
import { 
  Building2, 
  ArrowLeft, 
  UserPlus, 
  Mail, 
  Lock, 
  Eye, 
  EyeOff, 
  ShieldCheck, 
  CheckCircle2, 
  Briefcase, 
  MapPin, 
  User, 
  KeyRound 
} from 'lucide-react';

interface CrearCuentaScreenProps {
  onNavigateToLogin: () => void;
  onAccountCreated: (userData: { name: string; email: string; role: string }) => void;
}

export default function CrearCuentaScreen({ 
  onNavigateToLogin, 
  onAccountCreated 
}: CrearCuentaScreenProps) {
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [role, setRole] = useState('Operador de Caja');
  const [branch, setBranch] = useState('Sede Principal - Huamanga');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [securityCode, setSecurityCode] = useState('AGRO-2026');
  const [acceptTerms, setAcceptTerms] = useState(true);

  const [isLoading, setIsLoading] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage('');

    if (!fullName.trim()) {
      setErrorMessage('Por favor ingrese su nombre y apellido completo.');
      return;
    }
    if (!email.trim() || !email.includes('@')) {
      setErrorMessage('Por favor ingrese un correo institucional válido.');
      return;
    }
    if (password.length < 6) {
      setErrorMessage('La contraseña debe tener al menos 6 caracteres.');
      return;
    }
    if (password !== confirmPassword) {
      setErrorMessage('Las contraseñas no coinciden. Verifíquelas.');
      return;
    }
    if (!securityCode.trim()) {
      setErrorMessage('Debe ingresar el código de autorización corporativo.');
      return;
    }

    setIsLoading(true);

    setTimeout(() => {
      setIsLoading(false);
      setIsSuccess(true);
    }, 700);
  };

  const handleStartSession = () => {
    onAccountCreated({
      name: fullName,
      email: email,
      role: role
    });
  };

  return (
    <div className="min-h-screen w-full bg-[#faf9f4] flex flex-col justify-between selection:bg-[#cdecb8] selection:text-[#091c00]">
      {/* Top Brand Bar */}
      <header className="w-full px-8 py-5 border-b border-[#e3e3de] bg-[#faf9f4]/90 backdrop-blur-sm flex items-center justify-between sticky top-0 z-30">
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

        <button
          onClick={onNavigateToLogin}
          className="flex items-center gap-2 text-xs font-bold text-[#43483d] hover:text-[#091c00] bg-white border border-[#e3e3de] px-3.5 py-1.5 rounded-lg shadow-xs hover:bg-[#f5f4ef] transition-all cursor-pointer"
          id="btn-volver-login-top"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Volver al Inicio de Sesión</span>
        </button>
      </header>

      {/* Main Registration Layout */}
      <main className="flex-1 flex items-center justify-center px-4 py-10">
        <div className="w-full max-w-[640px]">
          {isSuccess ? (
            /* Success confirmation card */
            <div className="bg-white border border-[#e3e3de] rounded-2xl p-8 shadow-sm text-center animate-in fade-in zoom-in-95 duration-200">
              <div className="w-16 h-16 rounded-2xl bg-[#cdecb8] text-[#163300] flex items-center justify-center mx-auto mb-4 shadow-inner">
                <CheckCircle2 className="w-9 h-9 text-[#304f18]" />
              </div>
              <h2 className="text-2xl font-black text-[#091c00] tracking-tight">
                ¡Cuenta Creada Exitosamente!
              </h2>
              <p className="text-xs text-[#43483d] font-medium max-w-md mx-auto mt-2 leading-relaxed">
                El operador <strong className="text-[#091c00]">{fullName}</strong> ha sido dado de alta correctamente en el sistema contable de Agrovet Manantial con el rol de <strong className="text-[#091c00]">{role}</strong>.
              </p>

              <div className="mt-6 p-4 rounded-xl bg-[#faf9f4] border border-[#e3e3de] text-left max-w-md mx-auto text-xs space-y-2">
                <div className="flex justify-between py-1 border-b border-[#e3e3de]">
                  <span className="text-[#74796c] font-semibold">Correo de acceso:</span>
                  <span className="font-bold text-[#091c00]">{email}</span>
                </div>
                <div className="flex justify-between py-1 border-b border-[#e3e3de]">
                  <span className="text-[#74796c] font-semibold">Sucursal asignada:</span>
                  <span className="font-bold text-[#091c00]">{branch}</span>
                </div>
                <div className="flex justify-between py-1">
                  <span className="text-[#74796c] font-semibold">Estado de credenciales:</span>
                  <span className="font-bold text-emerald-700 flex items-center gap-1">
                    <span className="w-2 h-2 rounded-full bg-emerald-500"></span>
                    Activa y autorizada
                  </span>
                </div>
              </div>

              <div className="mt-8 flex flex-col sm:flex-row items-center justify-center gap-3">
                <button
                  onClick={handleStartSession}
                  className="w-full sm:w-auto px-6 py-2.5 bg-[#163300] hover:bg-[#091c00] text-white rounded-lg text-xs font-extrabold uppercase tracking-wider transition-all shadow-sm active:scale-95 cursor-pointer"
                  id="btn-ingresar-nueva-cuenta"
                >
                  Ingresar a Gestión Financiera
                </button>
                <button
                  onClick={onNavigateToLogin}
                  className="w-full sm:w-auto px-5 py-2.5 bg-white border border-[#e3e3de] hover:bg-[#f5f4ef] text-[#43483d] rounded-lg text-xs font-bold transition-all cursor-pointer"
                  id="btn-ir-pantalla-login"
                >
                  Ir al Login
                </button>
              </div>
            </div>
          ) : (
            /* Registration Form Card */
            <div className="bg-white border border-[#e3e3de] rounded-2xl p-8 shadow-sm">
              <div className="mb-6 pb-5 border-b border-[#e3e3de]">
                <div className="flex items-center gap-2 mb-1">
                  <span className="p-1.5 rounded-lg bg-[#cdecb8] text-[#163300]">
                    <UserPlus className="w-5 h-5" />
                  </span>
                  <h1 className="text-2xl font-black text-[#091c00] tracking-tight">
                    Crear Cuenta de Operador
                  </h1>
                </div>
                <p className="text-xs font-semibold text-[#74796c] mt-1">
                  Complete los datos solicitados para dar de alta una nueva cuenta con acceso a la gestión de caja y libros financieros.
                </p>
              </div>

              {errorMessage && (
                <div className="mb-5 p-3 rounded-lg bg-[#ffdad6] border border-[#ba1a1a]/30 text-[#93000a] text-xs font-bold flex items-center gap-2">
                  <ShieldCheck className="w-4 h-4 shrink-0" />
                  <span>{errorMessage}</span>
                </div>
              )}

              <form onSubmit={handleSubmit} className="space-y-4">
                {/* 2 Column Layout for Names & Email */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {/* Nombres y Apellidos */}
                  <div>
                    <label className="block text-xs font-bold text-[#091c00] uppercase tracking-wider mb-1.5">
                      Nombres y Apellidos *
                    </label>
                    <div className="relative flex items-center">
                      <span className="absolute left-3.5 text-[#74796c]">
                        <User className="w-4 h-4" />
                      </span>
                      <input
                        type="text"
                        required
                        value={fullName}
                        onChange={(e) => setFullName(e.target.value)}
                        placeholder="Ej. Carlos Mendoza Ramos"
                        className="w-full pl-10 pr-4 py-2.5 bg-[#faf9f4] border border-[#e3e3de] rounded-lg text-xs font-semibold text-[#1b1c19] focus:outline-none focus:border-[#091c00] focus:ring-1 focus:ring-[#091c00] transition-all placeholder-[#74796c]/60"
                        id="register-fullname"
                      />
                    </div>
                  </div>

                  {/* Correo Institucional */}
                  <div>
                    <label className="block text-xs font-bold text-[#091c00] uppercase tracking-wider mb-1.5">
                      Correo Institucional *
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
                        placeholder="carlos.mendoza@agrovetmanantial.com"
                        className="w-full pl-10 pr-4 py-2.5 bg-[#faf9f4] border border-[#e3e3de] rounded-lg text-xs font-semibold text-[#1b1c19] focus:outline-none focus:border-[#091c00] focus:ring-1 focus:ring-[#091c00] transition-all placeholder-[#74796c]/60"
                        id="register-email"
                      />
                    </div>
                  </div>
                </div>

                {/* 2 Column Layout for Rol & Sede */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {/* Rol en la Empresa */}
                  <div>
                    <label className="block text-xs font-bold text-[#091c00] uppercase tracking-wider mb-1.5">
                      Rol Asignado *
                    </label>
                    <div className="relative flex items-center">
                      <span className="absolute left-3.5 text-[#74796c] pointer-events-none">
                        <Briefcase className="w-4 h-4" />
                      </span>
                      <select
                        value={role}
                        onChange={(e) => setRole(e.target.value)}
                        className="w-full pl-10 pr-4 py-2.5 bg-[#faf9f4] border border-[#e3e3de] rounded-lg text-xs font-semibold text-[#1b1c19] focus:outline-none focus:border-[#091c00] focus:ring-1 focus:ring-[#091c00] transition-all"
                        id="register-role"
                      >
                        <option value="Operador de Caja">Operador de Caja</option>
                        <option value="Supervisor Contable">Supervisor Contable</option>
                        <option value="Analista Financiero">Analista Financiero</option>
                        <option value="Auditor Interno">Auditor Interno</option>
                        <option value="Administrador General">Administrador General</option>
                      </select>
                    </div>
                  </div>

                  {/* Sucursal */}
                  <div>
                    <label className="block text-xs font-bold text-[#091c00] uppercase tracking-wider mb-1.5">
                      Sucursal / Sede *
                    </label>
                    <div className="relative flex items-center">
                      <span className="absolute left-3.5 text-[#74796c] pointer-events-none">
                        <MapPin className="w-4 h-4" />
                      </span>
                      <select
                        value={branch}
                        onChange={(e) => setBranch(e.target.value)}
                        className="w-full pl-10 pr-4 py-2.5 bg-[#faf9f4] border border-[#e3e3de] rounded-lg text-xs font-semibold text-[#1b1c19] focus:outline-none focus:border-[#091c00] focus:ring-1 focus:ring-[#091c00] transition-all"
                        id="register-branch"
                      >
                        <option value="Sede Principal - Huamanga">Sede Principal - Huamanga</option>
                        <option value="Almacén Central Ayacucho">Almacén Central Ayacucho</option>
                        <option value="Agencia San Juan Bautista">Agencia San Juan Bautista</option>
                        <option value="Sucursal Carmen Alto">Sucursal Carmen Alto</option>
                      </select>
                    </div>
                  </div>
                </div>

                {/* 2 Column Layout for Contraseña & Confirmación */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {/* Contraseña */}
                  <div>
                    <label className="block text-xs font-bold text-[#091c00] uppercase tracking-wider mb-1.5">
                      Contraseña *
                    </label>
                    <div className="relative flex items-center">
                      <span className="absolute left-3.5 text-[#74796c]">
                        <Lock className="w-4 h-4" />
                      </span>
                      <input
                        type={showPassword ? 'text' : 'password'}
                        required
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        placeholder="Mínimo 6 caracteres"
                        className="w-full pl-10 pr-10 py-2.5 bg-[#faf9f4] border border-[#e3e3de] rounded-lg text-xs font-semibold text-[#1b1c19] focus:outline-none focus:border-[#091c00] focus:ring-1 focus:ring-[#091c00] transition-all placeholder-[#74796c]/60"
                        id="register-password"
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword(!showPassword)}
                        className="absolute right-3 text-[#74796c] hover:text-[#091c00] transition-colors p-1"
                      >
                        {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                      </button>
                    </div>
                  </div>

                  {/* Confirmar Contraseña */}
                  <div>
                    <label className="block text-xs font-bold text-[#091c00] uppercase tracking-wider mb-1.5">
                      Confirmar Contraseña *
                    </label>
                    <div className="relative flex items-center">
                      <span className="absolute left-3.5 text-[#74796c]">
                        <Lock className="w-4 h-4" />
                      </span>
                      <input
                        type={showPassword ? 'text' : 'password'}
                        required
                        value={confirmPassword}
                        onChange={(e) => setConfirmPassword(e.target.value)}
                        placeholder="Repita la contraseña"
                        className="w-full pl-10 pr-4 py-2.5 bg-[#faf9f4] border border-[#e3e3de] rounded-lg text-xs font-semibold text-[#1b1c19] focus:outline-none focus:border-[#091c00] focus:ring-1 focus:ring-[#091c00] transition-all placeholder-[#74796c]/60"
                        id="register-confirm-password"
                      />
                    </div>
                  </div>
                </div>

                {/* Código de Autorización Corporativa */}
                <div>
                  <div className="flex items-center justify-between mb-1.5">
                    <label className="block text-xs font-bold text-[#091c00] uppercase tracking-wider">
                      Código de Autorización Corporativa *
                    </label>
                    <span className="text-[11px] text-[#74796c] font-medium">
                      Emitido por Administración
                    </span>
                  </div>
                  <div className="relative flex items-center">
                    <span className="absolute left-3.5 text-[#74796c]">
                      <KeyRound className="w-4 h-4" />
                    </span>
                    <input
                      type="text"
                      required
                      value={securityCode}
                      onChange={(e) => setSecurityCode(e.target.value)}
                      placeholder="Ej. AGRO-2026"
                      className="w-full pl-10 pr-4 py-2.5 bg-[#faf9f4] border border-[#e3e3de] rounded-lg text-xs font-semibold text-[#1b1c19] focus:outline-none focus:border-[#091c00] focus:ring-1 focus:ring-[#091c00] transition-all"
                      id="register-security-code"
                    />
                  </div>
                </div>

                {/* Terms checkbox */}
                <div className="pt-2">
                  <label className="flex items-start gap-2.5 cursor-pointer select-none">
                    <input
                      type="checkbox"
                      checked={acceptTerms}
                      onChange={(e) => setAcceptTerms(e.target.checked)}
                      className="w-4 h-4 mt-0.5 rounded border-[#e3e3de] text-[#163300] focus:ring-[#163300]"
                      required
                    />
                    <span className="text-xs font-medium text-[#43483d] leading-relaxed">
                      Acepto las políticas de confidencialidad y los lineamientos de auditoría financiera de Agrovet Manantial S.A.C.
                    </span>
                  </label>
                </div>

                {/* Submit & Cancel buttons */}
                <div className="pt-4 flex flex-col sm:flex-row items-center gap-3">
                  <button
                    type="submit"
                    disabled={isLoading}
                    className="w-full sm:flex-1 py-3 px-4 bg-[#163300] hover:bg-[#091c00] text-white rounded-lg text-xs font-extrabold uppercase tracking-wider flex items-center justify-center gap-2 shadow-sm transition-all active:scale-[0.99] disabled:opacity-75 cursor-pointer"
                    id="register-submit-button"
                  >
                    {isLoading ? (
                      <div className="flex items-center gap-2">
                        <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></span>
                        <span>Creando cuenta de operador...</span>
                      </div>
                    ) : (
                      <>
                        <UserPlus className="w-4 h-4" />
                        <span>Crear Cuenta de Operador</span>
                      </>
                    )}
                  </button>

                  <button
                    type="button"
                    onClick={onNavigateToLogin}
                    className="w-full sm:w-auto py-3 px-5 border border-[#e3e3de] text-[#43483d] bg-white hover:bg-[#f5f4ef] rounded-lg text-xs font-bold transition-colors cursor-pointer"
                    id="register-cancel-btn"
                  >
                    Cancelar
                  </button>
                </div>
              </form>
            </div>
          )}

          {/* Footer security badge */}
          <div className="text-center mt-6 text-[#74796c] text-[11px] font-semibold space-y-1">
            <p className="flex items-center justify-center gap-1.5">
              <ShieldCheck className="w-3.5 h-3.5 text-[#304f18]" />
              <span>Plataforma Oficial de Registro • Agrovet Manantial</span>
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

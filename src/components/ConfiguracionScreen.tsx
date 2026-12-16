import React, { useState } from 'react';
import { Plus, Trash2, CheckCircle2 } from 'lucide-react';
import { FinancialAccount, TransactionType } from '../types';

interface ConfiguracionScreenProps {
  accounts: FinancialAccount[];
  onAddAccount: (account: Omit<FinancialAccount, 'id' | 'createdAt'>) => void;
  onDeleteAccount: (id: string) => void;
}

export default function ConfiguracionScreen({
  accounts,
  onAddAccount,
  onDeleteAccount,
}: ConfiguracionScreenProps) {
  // Formulario Crear Cuenta: exactamente los 3 campos solicitados: nombre ("ingreso"/"egreso"), codigo de cuenta, moneda
  const [accountName, setAccountName] = useState('');
  const [accountCode, setAccountCode] = useState('');
  const [accountCurrency, setAccountCurrency] = useState('PEN');
  const [accountType,setAccountType]=useState<TransactionType>('ingreso');

  // Mensaje de éxito
  const [notification, setNotification] = useState<string | null>(null);

  const showNotification = (msg: string) => {
    setNotification(msg);
    setTimeout(() => setNotification(null), 3000);
  };

  const handleCreateAccount = (e: React.FormEvent) => {
    e.preventDefault();
    if (!accountName.trim()) {
      alert('Por favor escriba el nombre de la cuenta (ej. ingreso o egreso).');
      return;
    }
    if (!accountCode.trim()) {
      alert('Por favor ingrese el código de cuenta.');
      return;
    }

    onAddAccount({
      name: accountName.trim(),
      code: accountCode.trim(),
      currency: accountCurrency,
      type:accountType,
      status: 'activa',
    });

    showNotification(`Cuenta "${accountName.trim()}" creada exitosamente.`);
    setAccountName('');
    setAccountCode('');
  };

  return (
    <div className="max-w-[700px] w-full mx-auto px-6 py-8 flex flex-col gap-6">
      {/* Header simple */}
      <div className="w-full text-center mx-auto">
        <h2 className="text-3xl font-extrabold text-[#091c00]">
          Configuración
        </h2>
        <p className="text-[#43483d] text-xs font-semibold max-w-md mx-auto mt-2">
          Gestione la creación de cuentas financieras (ingreso y egreso) para el sistema.
        </p>
      </div>

      {/* Notificación de éxito */}
      {notification && (
        <div className="p-3 bg-[#cdecb8] text-[#163300] text-xs font-bold rounded-lg border border-[#304f18]/30 flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-[#304f18]" />
          <span>{notification}</span>
        </div>
      )}

      {/* CAJA: CREAR CUENTA FINANCIERA */}
      <div className="bg-white border border-[#e3e3de] rounded-xl p-6 shadow-sm flex flex-col gap-5 text-left">
        <div>
          <h3 className="text-base font-bold text-[#091c00]">
            Crear Cuenta Financiera
          </h3>
          <p className="text-xs text-[#43483d] mt-1">
            Ingrese los datos para crear las cuentas del sistema (ej. ingreso, egreso).
          </p>
        </div>

        <form onSubmit={handleCreateAccount} className="flex flex-col gap-4">
          {/* Campo 1: Nombre de la cuenta (escribir ingreso / egreso) */}
          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-bold text-[#43483d]" htmlFor="cfg-cuenta-nombre">
              Nombre de la Cuenta
            </label>
            <input
              type="text"
              id="cfg-cuenta-nombre"
              value={accountName}
              onChange={(e) => setAccountName(e.target.value)}
              placeholder="Escriba ingreso o egreso"
              className="w-full px-3.5 py-2.5 rounded-lg border border-[#e3e3de] focus:border-[#091c00] focus:ring-1 focus:ring-[#091c00] transition-all bg-[#faf9f4] text-xs font-semibold focus:outline-none"
              required
            />
          </div>

          {/* Campo 2: Código de cuenta */}
          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-bold text-[#43483d]" htmlFor="cfg-cuenta-codigo">
              Código de Cuenta
            </label>
            <input
              type="text"
              id="cfg-cuenta-codigo"
              value={accountCode}
              onChange={(e) => setAccountCode(e.target.value)}
              placeholder="Ej. 001, CTA-01"
              className="w-full px-3.5 py-2.5 rounded-lg border border-[#e3e3de] focus:border-[#091c00] focus:ring-1 focus:ring-[#091c00] transition-all bg-[#faf9f4] text-xs font-semibold focus:outline-none"
              required
            />
          </div>

          <div className="flex flex-col gap-1.5"><label className="text-xs font-bold text-[#43483d]" htmlFor="cfg-cuenta-tipo">Tipo</label><select id="cfg-cuenta-tipo" value={accountType} onChange={e=>setAccountType(e.target.value as TransactionType)} className="w-full px-3.5 py-2.5 rounded-lg border border-[#e3e3de] bg-[#faf9f4] text-xs font-semibold"><option value="ingreso">Ingreso</option><option value="egreso">Egreso</option></select></div>
          {/* Campo 3: Moneda */}
          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-bold text-[#43483d]" htmlFor="cfg-cuenta-moneda">
              Moneda
            </label>
            <select
              id="cfg-cuenta-moneda"
              value={accountCurrency}
              onChange={(e) => setAccountCurrency(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-lg border border-[#e3e3de] focus:border-[#091c00] focus:ring-1 focus:ring-[#091c00] transition-all bg-[#faf9f4] text-xs font-semibold focus:outline-none cursor-pointer"
            >
              <option value="PEN">PEN (S/)</option>
            </select>
          </div>

          {/* Botón Crear Cuenta */}
          <button
            type="submit"
            id="btn-crear-cuenta-cfg"
            className="mt-1 bg-[#163300] hover:bg-[#091c00] text-white py-2.5 px-4 rounded-lg text-xs font-bold flex items-center justify-center gap-2 transition-all shadow-sm active:scale-95 cursor-pointer"
          >
            <Plus className="w-4 h-4 text-[#cdecb8]" />
            Crear Cuenta
          </button>
        </form>

        {/* Lista de Cuentas Creadas */}
        <div className="border-t border-[#e3e3de] pt-4 flex flex-col gap-2.5">
          <h4 className="text-xs font-bold text-[#091c00] uppercase tracking-wider">
            Cuentas Creadas ({accounts.length})
          </h4>

          {accounts.length > 0 ? (
            <div className="divide-y divide-[#e3e3de] border border-[#e3e3de] rounded-lg overflow-hidden max-h-[260px] overflow-y-auto">
              {accounts.map((acc) => (
                <div key={acc.id} className="p-3 flex items-center justify-between hover:bg-[#faf9f4] transition-colors">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-bold text-[#091c00] capitalize">{acc.name}</span>
                      <span className={`text-[10px] font-bold px-2 py-0.5 rounded border ${
                        acc.type === 'ingreso'
                          ? 'bg-[#cdecb8] text-[#0c2000] border-[#304f18]/30'
                          : 'bg-[#ffe4e6] text-rose-950 border-rose-800/30'
                      }`}>
                        {acc.type}
                      </span>
                    </div>
                    <span className="text-[11px] text-[#74796c] block mt-0.5">
                      Código: {acc.code} • Moneda: {acc.currency}
                    </span>
                  </div>

                  <button
                    onClick={() => onDeleteAccount(acc.id)}
                    className="p-1.5 text-[#74796c] hover:text-[#ba1a1a] hover:bg-red-50 rounded transition-all cursor-pointer"
                    title="Inactivar cuenta"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
            </div>
          ) : (
            <div className="p-4 bg-[#faf9f4] border border-[#e3e3de] rounded-lg text-center text-xs text-[#74796c]">
              Aún no ha creado cuentas. Use el formulario superior para crear "ingreso" y "egreso".
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

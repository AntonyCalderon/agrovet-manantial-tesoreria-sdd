import React, { useState } from 'react';
import { Plus, Trash2, CheckCircle2 } from 'lucide-react';
import { FinancialAccount, FinancialConcept } from '../types';

interface ConceptosScreenProps {
  accounts: FinancialAccount[];
  concepts: FinancialConcept[];
  onAddConcept: (concept: Omit<FinancialConcept, 'id' | 'createdAt'>) => void;
  onDeleteConcept: (id: string) => void;
}

export default function ConceptosScreen({
  accounts,
  concepts,
  onAddConcept,
  onDeleteConcept,
}: ConceptosScreenProps) {
  const [conceptName, setConceptName] = useState('');
  const [selectedAccountId, setSelectedAccountId] = useState('');

  // Mensaje de éxito
  const [notification, setNotification] = useState<string | null>(null);

  const showNotification = (msg: string) => {
    setNotification(msg);
    setTimeout(() => setNotification(null), 3000);
  };

  const handleCreateConcept = (e: React.FormEvent) => {
    e.preventDefault();
    if (!conceptName.trim()) {
      alert('Por favor escriba el nombre del concepto.');
      return;
    }

    const linkedAccount = accounts.find((a) => a.id === selectedAccountId);

    onAddConcept({
      name: conceptName.trim(),
      accountId: linkedAccount ? linkedAccount.id : undefined,
      accountName: linkedAccount ? linkedAccount.name : undefined,
      type: linkedAccount ? linkedAccount.type : 'ingreso',
      status: 'activo',
    });

    showNotification(`Concepto "${conceptName.trim()}" creado exitosamente.`);
    setConceptName('');
    setSelectedAccountId('');
  };

  return (
    <div className="max-w-[700px] w-full mx-auto px-6 py-8 flex flex-col gap-6">
      {/* Header simple */}
      <div className="w-full text-center mx-auto">
        <h2 className="text-3xl font-extrabold text-[#091c00]">
          Conceptos
        </h2>
        <p className="text-[#43483d] text-xs font-semibold max-w-md mx-auto mt-2">
          Defina los conceptos contables que se utilizarán para clasificar las transacciones.
        </p>
      </div>

      {/* Notificación de éxito */}
      {notification && (
        <div className="p-3 bg-[#cdecb8] text-[#163300] text-xs font-bold rounded-lg border border-[#304f18]/30 flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-[#304f18]" />
          <span>{notification}</span>
        </div>
      )}

      {/* CAJA: CREAR CONCEPTOS */}
      <div className="bg-white border border-[#e3e3de] rounded-xl p-6 shadow-sm flex flex-col gap-5 text-left">
        <div>
          <h3 className="text-base font-bold text-[#091c00]">
            Crear Concepto
          </h3>
          <p className="text-xs text-[#43483d] mt-1">
            Defina los conceptos que aparecerán en el apartado de transacciones.
          </p>
        </div>

        <form onSubmit={handleCreateConcept} className="flex flex-col gap-4">
          {/* Campo: Nombre del concepto */}
          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-bold text-[#43483d]" htmlFor="cpt-concepto-nombre">
              Nombre del Concepto
            </label>
            <input
              type="text"
              id="cpt-concepto-nombre"
              value={conceptName}
              onChange={(e) => setConceptName(e.target.value)}
              placeholder="Ej. Venta de suministros, Pago de servicios"
              className="w-full px-3.5 py-2.5 rounded-lg border border-[#e3e3de] focus:border-[#091c00] focus:ring-1 focus:ring-[#091c00] transition-all bg-[#faf9f4] text-xs font-semibold focus:outline-none"
              required
            />
          </div>

          {/* Campo: Cuenta asignada */}
          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-bold text-[#43483d]" htmlFor="cpt-concepto-cuenta">
              Cuenta Asignada
            </label>
            <select
              id="cpt-concepto-cuenta"
              value={selectedAccountId}
              onChange={(e) => setSelectedAccountId(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-lg border border-[#e3e3de] focus:border-[#091c00] focus:ring-1 focus:ring-[#091c00] transition-all bg-[#faf9f4] text-xs font-semibold focus:outline-none cursor-pointer"
            >
              <option value="">-- Seleccionar cuenta (opcional) --</option>
              {accounts.map((acc) => (
                <option key={acc.id} value={acc.id}>
                  {acc.name} ({acc.code})
                </option>
              ))}
            </select>
            {accounts.length === 0 && (
              <span className="text-[10px] text-[#74796c] italic">
                * No hay cuentas creadas aún. Puede crear cuentas en Configuración.
              </span>
            )}
          </div>

          {/* Botón Crear Concepto */}
          <button
            type="submit"
            id="btn-crear-concepto-screen"
            className="mt-1 bg-[#163300] hover:bg-[#091c00] text-white py-2.5 px-4 rounded-lg text-xs font-bold flex items-center justify-center gap-2 transition-all shadow-sm active:scale-95 cursor-pointer"
          >
            <Plus className="w-4 h-4 text-[#cdecb8]" />
            Crear Concepto
          </button>
        </form>

        {/* Lista de Conceptos Creados */}
        <div className="border-t border-[#e3e3de] pt-4 flex flex-col gap-2.5">
          <h4 className="text-xs font-bold text-[#091c00] uppercase tracking-wider">
            Conceptos Creados ({concepts.length})
          </h4>

          {concepts.length > 0 ? (
            <div className="divide-y divide-[#e3e3de] border border-[#e3e3de] rounded-lg overflow-hidden max-h-[260px] overflow-y-auto">
              {concepts.map((item) => (
                <div key={item.id} className="p-3 flex items-center justify-between hover:bg-[#faf9f4] transition-colors">
                  <div>
                    <span className="text-xs font-bold text-[#091c00] block">{item.name}</span>
                    <span className="text-[11px] text-[#74796c] block mt-0.5">
                      {item.accountName ? `Cuenta: ${item.accountName}` : 'Cuenta: General'}
                    </span>
                  </div>

                  <button
                    onClick={() => onDeleteConcept(item.id)}
                    className="p-1.5 text-[#74796c] hover:text-[#ba1a1a] hover:bg-red-50 rounded transition-all cursor-pointer"
                    title="Inactivar concepto"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
            </div>
          ) : (
            <div className="p-4 bg-[#faf9f4] border border-[#e3e3de] rounded-lg text-center text-xs text-[#74796c]">
              Aún no ha creado conceptos. Cree uno para que aparezca en Transacciones.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

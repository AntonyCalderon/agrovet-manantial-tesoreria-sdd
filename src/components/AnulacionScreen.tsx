import React, { useEffect,useState } from 'react';
import { AlertTriangle, Info, Check, CornerDownLeft, Undo2 } from 'lucide-react';
import { Transaction, ScreenId } from '../types';
import { transactionService } from '../features/transactions/services/transactionService';

interface AnulacionScreenProps {
  selectedTransactionId?: string;
  onNavigate: (screen: ScreenId, transition: 'none' | 'push_back' | 'slide_left') => void;
}

export default function AnulacionScreen({
  selectedTransactionId,
  onNavigate,
}: AnulacionScreenProps) {
  const [transactions,setTransactions]=useState<Transaction[]>([]);
  const [selected,setSelected]=useState(selectedTransactionId??'');
  const [error,setError]=useState('');
  const [loading,setLoading]=useState(true);
  const [busy,setBusy]=useState(false);
  useEffect(()=>{transactionService.list(new URLSearchParams({status:'vigente',pageSize:'100'})).then(page=>setTransactions(page.items.map(t=>({id:t.id,concept:t.conceptText,amount:t.amount,currency:t.currency,date:t.operationDate,account:t.accountName,type:t.type,annulled:false,version:t.version})))).catch(e=>setError(e instanceof Error?e.message:'No se pudo cargar')).finally(()=>setLoading(false))},[]);
  const [reason, setReason] = useState('');
  const [isErrorShake, setIsErrorShake] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);

  // Find the selected transaction, default to first active transaction if none or wrong id
  const activeTransactions = transactions.filter((t) => !t.annulled);

  let currentTx = transactions.find((t) => t.id === selected);
  if (!currentTx || currentTx.annulled) {
    currentTx = activeTransactions[0] || null;
  }

  const handleConfirmAnnulment = async () => {
    if (!currentTx||busy) return;

    if (!reason.trim()) {
      setIsErrorShake(true);
      setTimeout(() => setIsErrorShake(false), 800);
      return;
    }

    setBusy(true);
    try{await transactionService.annul(currentTx.id,currentTx.version??1,reason,crypto.randomUUID());setError('');}catch(e){setError(e instanceof Error?e.message:'No se pudo anular');return}finally{setBusy(false)}
    setIsSuccess(true);
    setReason('');
    
    // Redirect directly to the Transacciones Anuladas screen as requested
    setTimeout(() => {
      setIsSuccess(false);
      onNavigate('transacciones_anuladas', 'slide_left');
    }, 700);
  };

  return (
    <div className="max-w-[1000px] mx-auto px-8 py-8">
      {/* Title block */}
      <div className="mb-6">
        <h2 className="text-3xl font-extrabold text-[#091c00] tracking-tight">
          Anular Transacción
        </h2>
        <p className="text-xs text-[#43483d] font-semibold mt-1">
          Anulación lógica con historial permanente para libros de Agrovet Manantial.
        </p>
      </div>

      {/* Main card */}
      <div className="bg-white border border-[#e3e3de] rounded-xl overflow-hidden shadow-sm mb-6">
        
        {/* Card Header with choice of active transactions */}
        <div className="p-6 border-b border-[#e3e3de] bg-[#faf9f4]">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <h3 className="text-lg font-bold text-[#091c00]">
                Detalles de la Transacción a Anular
              </h3>
              <p className="text-xs text-[#43483d] font-semibold mt-0.5">
                Seleccione de la lista o complete el formulario de motivo para proceder.
              </p>
            </div>

            {/* Quick selector dropdown */}
            {activeTransactions.length > 1 && (
              <div className="flex items-center gap-2">
                <label htmlFor="transaction-selector" className="text-xs font-bold text-[#43483d]">Transacción:</label>
                <select
                  value={currentTx?.id || ''}
                  onChange={(e) => setSelected(e.target.value)}
                  className="bg-white border border-[#e3e3de] rounded-lg px-2.5 py-1 text-xs font-semibold text-[#1b1c19] focus:outline-none focus:border-[#091c00]"
                  id="transaction-selector"
                >
                  {activeTransactions.map((tx) => (
                    <option key={tx.id} value={tx.id}>
                      {tx.concept} - S/
                      {tx.amount}
                    </option>
                  ))}
                </select>
              </div>
            )}
          </div>

          {loading&&<div role="status" className="text-xs p-4">Cargando transacciones…</div>}
          {currentTx ? (
            <div className="flex flex-wrap justify-between items-end mt-6 pt-4 border-t border-[#e3e3de]/60">
              <div>
                <p className="text-xs font-medium text-[#43483d]">Concepto</p>
                <p className="text-base font-bold text-[#1b1c19]">{currentTx.concept}</p>
              </div>
              <div className="text-right">
                <p className="text-xs font-medium text-[#43483d]">Monto</p>
                <p className="text-2xl font-extrabold text-[#091c00]">
                  S/
                  {currentTx.amount} {currentTx.currency}
                </p>
              </div>
            </div>
          ) : (
            <div className="text-center py-4 text-xs font-semibold text-[#ba1a1a]">
              No hay transacciones activas disponibles para anular. Rigistre una nueva primero.
            </div>
          )}
        </div>

        {/* Card columns */}
        {currentTx && (
          <div className="grid grid-cols-1 md:grid-cols-2">
            
            {/* Left Details Pane */}
            <div className="p-6 border-r border-[#e3e3de] space-y-4 bg-white">
              <div>
                <span className="text-[11px] font-bold uppercase tracking-wider text-[#74796c]">
                  Fecha original
                </span>
                <p className="text-sm font-semibold text-[#1b1c19] mt-0.5">{currentTx.date}</p>
              </div>
              <div>
                <span className="text-[11px] font-bold uppercase tracking-wider text-[#74796c]">
                  Cuenta origen
                </span>
                <p className="text-sm font-semibold text-[#1b1c19] mt-0.5">{currentTx.account}</p>
              </div>
              <div>
                <span className="text-[11px] font-bold uppercase tracking-wider text-[#74796c]">
                  ID de Auditoría
                </span>
                <p className="text-sm font-mono text-[#74796c] mt-0.5">{currentTx.id}</p>
              </div>
              <div>
                <span className="text-[11px] font-bold uppercase tracking-wider text-[#74796c]">
                  Tipo de flujo
                </span>
                <span className={`inline-block text-[10px] font-bold uppercase tracking-wide px-2.5 py-0.5 rounded-full ml-2 ${
                  currentTx.type === 'ingreso' 
                    ? 'bg-[#cdecb8] text-[#304f18]' 
                    : 'bg-red-50 text-red-700'
                }`}>
                  {currentTx.type}
                </span>
              </div>
            </div>

            {/* Right Form Pane */}
            <div className="p-6 flex flex-col justify-between bg-white">
              <div>
                <label 
                  className="block text-md font-bold text-[#091c00] mb-2" 
                  htmlFor="motivo"
                >
                  Motivo de la anulación
                </label>
                
                <div className="relative">
                  <textarea
                    id="motivo"
                    maxLength={500}
                    value={reason}
                    onChange={(e) => setReason(e.target.value)}
                    placeholder="Explique el motivo de la anulación..."
                    className={`w-full min-h-[140px] p-4 bg-white border rounded-lg text-xs font-semibold focus:outline-none focus:ring-1 focus:ring-[#091c00] focus:border-[#091c00] transition-all resize-none ${
                      isErrorShake ? 'border-[#ba1a1a] animate-bounce' : 'border-[#e3e3de]'
                    }`}
                  ></textarea>
                  
                  {/* Character count indicator */}
                  <div 
                    className={`absolute bottom-3 right-3 text-[10px] font-bold px-1.5 py-0.5 rounded ${
                      reason.length > 450 ? 'text-[#ba1a1a] bg-red-50' : 'text-[#74796c]'
                    }`}
                    id="char-count"
                  >
                    {reason.length}/500
                  </div>
                </div>
              </div>
              
              <p className="text-[11px] text-[#43483d] font-medium mt-2">
                Por favor, proporcione una explicación clara. Esta descripción formará parte del registro permanente de auditoría fiscal.
              </p>
            </div>

          </div>
        )}

        {error&&<p role="alert" className="p-3 text-xs text-[#93000a]">{error}</p>}
        {/* Action Footer */}
        <div className="p-6 bg-[#f5f4ef] flex flex-wrap items-center justify-between gap-4 border-t border-[#e3e3de]">
          {isSuccess ? (
            <div className="flex items-center gap-2 text-emerald-800 text-xs font-bold bg-emerald-50 px-4 py-2 rounded-lg border border-emerald-200">
              <Check className="w-4 h-4 text-emerald-700" />
              ¡Transacción anulada correctamente en el sistema!
            </div>
          ) : (
            <div className="text-xs text-[#74796c] font-semibold">
              * Todos los campos son requeridos para fines contables.
            </div>
          )}

          <div className="flex items-center gap-3">
            {/* 
                Requirement Spec check:
                Element (xpath: `//button[contains(., 'Cancelar')]`) → Registro de Transacciones de Caja (push_back transition)
            */}
            <button
              onClick={() => onNavigate('registro', 'push_back')}
              className="px-5 py-2.5 border border-[#091c00] text-[#091c00] rounded-lg text-xs font-bold hover:bg-[#e9e8e3] transition-colors active:scale-95 cursor-pointer"
              id="cancel-annulment-btn"
            >
              Cancelar
            </button>

            {currentTx && (
              <button
                onClick={handleConfirmAnnulment}
                disabled={busy}
                aria-busy={busy}
                className="px-5 py-2.5 bg-red-700 text-white hover:bg-red-800 rounded-lg text-xs font-bold flex items-center gap-2 transition-all shadow-sm active:scale-95 cursor-pointer"
                id="confirm-annulment-btn"
              >
                <span>{busy?'Anulando…':'Confirmar Anulación'}</span>
                <span className="material-symbols-outlined text-[16px] leading-none" data-icon="warning">
                  warning
                </span>
              </button>
            )}
          </div>
        </div>

      </div>

      {/* Warning irreversible banner */}
      <div className="p-4 bg-red-50 border border-red-200 rounded-xl flex gap-3.5 items-start shadow-sm mb-8">
        <Info className="w-5 h-5 text-[#ba1a1a] shrink-0 mt-0.5" />
        <div>
          <h4 className="text-xs font-bold text-[#ba1a1a]">
            Acción irreversible
          </h4>
          <p className="text-xs text-[#ba1a1a]/90 font-medium mt-1 leading-relaxed">
            Una vez confirmada la anulación, esta transacción pasará al historial y dejará de participar en el saldo. No se crea un movimiento inverso.
          </p>
        </div>
      </div>
    </div>
  );
}

import React, { useEffect,useState } from 'react';
import { 
  Ban, 
  Search, 
  Calendar, 
  ArrowDownLeft, 
  AlertCircle, 
  CornerDownLeft, 
  PlusCircle, 
  FileText, 
  DollarSign, 
  ShieldAlert 
} from 'lucide-react';
import { Transaction, ScreenId } from '../types';
import { cents,money } from '../shared/money';
import { transactionService } from '../features/transactions/services/transactionService';

interface TransaccionesAnuladasScreenProps {
  onNavigate: (screen: ScreenId, transition: 'none' | 'push_back' | 'slide_left') => void;
  onSelectTransaction?: (id:string)=>void;
}

export default function TransaccionesAnuladasScreen({
  onNavigate,
  onSelectTransaction,
}: TransaccionesAnuladasScreenProps) {
  const [filterText, setFilterText] = useState('');
  const [transactions,setTransactions]=useState<Transaction[]>([]);
  const [error,setError]=useState('');
  useEffect(()=>{transactionService.list(new URLSearchParams({status:'anulada',pageSize:'100'})).then(page=>setTransactions(page.items.map(t=>({id:t.id,concept:t.conceptText,amount:t.amount,currency:t.currency,date:t.operationDate,account:t.accountName,type:t.type,annulled:true,annulmentReason:t.annulment?.reason,annulmentDate:t.annulment?.at,registeredAt:t.registeredAt,createdByName:t.createdByName,version:t.version})))).catch(e=>setError(e instanceof Error?e.message:'No se pudo consultar'))},[]);

  const annulledList = transactions.filter((t) => t.annulled);

  const filteredAnnulled = annulledList.filter((t) => {
    if (!filterText) return true;
    const q = filterText.toLowerCase();
    return (
      t.id.toLowerCase().includes(q) ||
      t.concept.toLowerCase().includes(q) ||
      (t.annulmentReason && t.annulmentReason.toLowerCase().includes(q)) ||
      t.amount.toString().includes(q)
    );
  });

  const totalReverted = money(annulledList.reduce((acc, curr) => acc + cents(curr.amount), 0n));

  return (
    <div className="max-w-[1000px] mx-auto px-8 py-8">
      {/* Top Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="p-1.5 rounded-lg bg-red-100 text-[#ba1a1a]">
              <Ban className="w-5 h-5" />
            </span>
            <h2 className="text-3xl font-extrabold text-[#091c00] tracking-tight">
              Transacciones Anuladas
            </h2>
          </div>
          <p className="text-xs text-[#43483d] font-semibold">
            Historial de transacciones anuladas conservadas para auditoría.
          </p>
        </div>

        {/* Header Action Buttons */}
        <div className="flex items-center gap-3">
          <button
            onClick={() => onNavigate('registro', 'push_back')}
            className="px-4 py-2 border border-[#e3e3de] text-[#43483d] bg-white hover:bg-[#f5f4ef] rounded-lg text-xs font-bold transition-colors active:scale-95 cursor-pointer"
            id="cancel-to-caja-btn"
          >
            Cancelar
          </button>
          
          <button
            onClick={() => onNavigate('anulacion', 'slide_left')}
            className="px-4 py-2 bg-red-700 hover:bg-red-800 text-white rounded-lg text-xs font-bold flex items-center gap-2 transition-all shadow-sm active:scale-95 cursor-pointer"
            id="anular-nueva-btn"
          >
            <PlusCircle className="w-4 h-4" />
            <span>Anular Transacción</span>
          </button>
        </div>
      </div>

      {/* Metrics Banner */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
        <div className="bg-white border border-[#e3e3de] rounded-xl p-4 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold uppercase tracking-wider text-[#74796c]">
              Total Anuladas
            </span>
            <ShieldAlert className="w-4 h-4 text-[#ba1a1a]" />
          </div>
          <p className="text-2xl font-extrabold text-[#091c00] mt-1">
            {annulledList.length}
          </p>
          <p className="text-[11px] text-[#74796c] font-medium mt-0.5">
            Operaciones canceladas
          </p>
        </div>

        <div className="bg-white border border-[#e3e3de] rounded-xl p-4 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold uppercase tracking-wider text-[#74796c]">
              Monto de Movimientos Anulados
            </span>
            <DollarSign className="w-4 h-4 text-emerald-700" />
          </div>
          <p className="text-2xl font-extrabold text-[#ba1a1a] mt-1">
            S/ {totalReverted} PEN
          </p>
          <p className="text-[11px] text-[#74796c] font-medium mt-0.5">
            Excluidos del saldo vigente
          </p>
        </div>

        <div className="bg-white border border-[#e3e3de] rounded-xl p-4 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold uppercase tracking-wider text-[#74796c]">
              Estado de Auditoría
            </span>
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-500"></span>
          </div>
          <p className="text-base font-bold text-[#091c00] mt-1">
            Libro Contable Conciliado
          </p>
          <p className="text-[11px] text-[#74796c] font-medium mt-0.5">
            Registro inmutable protegido
          </p>
        </div>
      </div>

      {/* Search & Filter Bar */}
      <div className="bg-white border border-[#e3e3de] rounded-xl p-4 shadow-sm mb-6 flex flex-col md:flex-row items-center justify-between gap-4">
        <div className="flex items-center gap-2 bg-[#faf9f4] border border-[#e3e3de] px-3 py-2 rounded-lg w-full md:max-w-md">
          <Search className="w-4 h-4 text-[#74796c]" />
          <input
            type="text"
            placeholder="Buscar por ID, concepto o motivo de anulación..."
            value={filterText}
            onChange={(e) => setFilterText(e.target.value)}
            className="bg-transparent border-none text-xs font-semibold w-full focus:outline-none text-[#1b1c19] placeholder-[#74796c]/70"
            id="search-annulled-input"
          />
        </div>

        <div className="text-xs font-semibold text-[#43483d] self-end md:self-center">
          Mostrando <span className="font-bold text-[#091c00]">{filteredAnnulled.length}</span> de {annulledList.length} transacciones anuladas
        </div>
      </div>

      {error&&<p role="alert" className="mb-3 p-3 rounded-lg bg-[#ffdad6] text-xs">{error}</p>}
      {/* Main Table Container */}
      <div className="bg-white border border-[#e3e3de] rounded-xl overflow-hidden shadow-sm">
        {filteredAnnulled.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="bg-[#faf9f4] border-b border-[#e3e3de] text-[#43483d] font-bold text-[11px] uppercase tracking-wider">
                  <th className="p-4">ID Auditoría</th>
                  <th className="p-4">Concepto Original</th>
                  <th className="p-4">Cuenta</th>
                  <th className="p-4">Importe Original</th>
                  <th className="p-4">Fecha Anulación</th>
                  <th className="p-4">Motivo de la Anulación</th>
                  <th className="p-4 text-center">Estado</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#e3e3de]/60 text-xs font-semibold text-[#1b1c19]">
                {filteredAnnulled.map((tx) => (
                  <tr key={tx.id} className="hover:bg-[#faf9f4]/60 transition-colors cursor-pointer" onClick={()=>onSelectTransaction?.(tx.id)}>
                    <td className="p-4 font-mono text-[#74796c] whitespace-nowrap">
                      {tx.id}
                    </td>
                    <td className="p-4 font-bold text-[#1b1c19]">
                      {tx.concept}
                      <span className="block text-[10px] font-normal text-[#74796c]">
                        Orig: {tx.date}
                      </span>
                    </td>
                    <td className="p-4 text-[#43483d] whitespace-nowrap">
                      {tx.account}
                    </td>
                    <td className="p-4 whitespace-nowrap font-bold text-[#ba1a1a]">
                      S/
                      {tx.amount} {tx.currency}
                    </td>
                    <td className="p-4 text-[#43483d] whitespace-nowrap">
                      {tx.annulmentDate || 'Reciente'}
                    </td>
                    <td className="p-4 max-w-[280px] text-[#43483d]">
                      <div className="bg-[#f5f4ef] p-2 rounded border border-[#e3e3de] text-[11px] font-medium leading-relaxed">
                        {tx.annulmentReason || 'Sin motivo especificado'}
                      </div>
                    </td>
                    <td className="p-4 text-center whitespace-nowrap">
                      <span className="inline-flex items-center px-2.5 py-1 rounded-full text-[10px] font-bold bg-[#ffdad6] text-[#93000a] border border-[#ba1a1a]/20">
                        Anulada
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="p-12 text-center flex flex-col items-center justify-center">
            <div className="w-12 h-12 rounded-full bg-[#f5f4ef] flex items-center justify-center mb-3 text-[#74796c]">
              <Ban className="w-6 h-6" />
            </div>
            <h3 className="text-sm font-bold text-[#091c00]">
              {filterText ? 'No se encontraron resultados para la búsqueda' : 'No hay transacciones anuladas registradas'}
            </h3>
            <p className="text-xs text-[#74796c] mt-1 max-w-sm">
              {filterText
                ? 'Intente buscar con otro identificador o concepto.'
                : 'Todas las transacciones de caja activas permanecen en el balance oficial.'}
            </p>
            {!filterText && (
              <button
                onClick={() => onNavigate('anulacion', 'slide_left')}
                className="mt-4 px-4 py-2 bg-[#163300] hover:bg-[#091c00] text-white rounded-lg text-xs font-bold transition-all shadow-sm cursor-pointer"
              >
                Anular una transacción
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

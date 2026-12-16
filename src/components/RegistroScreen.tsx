import React, { useState, useEffect, useRef } from 'react';
import { Calendar, ArrowDown, ArrowUp, Save, CheckCircle2, Landmark, Tag } from 'lucide-react';
import { Transaction, TransactionType, FinancialAccount, FinancialConcept } from '../types';
import type { Store,StoreBalance } from '../shared/api/types';
import { HttpError } from '../shared/api/client';
import { transactionService } from '../features/transactions/services/transactionService';
import type { Transaction as ApiTransaction } from '../shared/api/types';

interface RegistroScreenProps {
  searchQuery: string;
  stores: Store[];
  canCreate?: boolean;
  onSelectTransaction?: (id:string)=>void;
  accounts?: FinancialAccount[];
  concepts?: FinancialConcept[];
}

export default function RegistroScreen({
  searchQuery,
  stores,
  canCreate = true,
  onSelectTransaction,
  accounts = [],
  concepts = [],
}: RegistroScreenProps) {
  const [date, setDate] = useState(new Date().toISOString().slice(0,10));
  const [storeId,setStoreId]=useState(stores[0]?.id??'');
  const [storeBalance,setStoreBalance]=useState<StoreBalance|null>(null);
  const [recent,setRecent]=useState<string>('');
  const [transactions,setTransactions]=useState<Transaction[]>([]);
  const [listError,setListError]=useState('');
  const [listLoading,setListLoading]=useState(false);
  const listRequestId=useRef(0);
  const [saving,setSaving]=useState(false);
  const [notificationError,setNotificationError]=useState(false);
  const reloadTransactions=async()=>{const requestId=++listRequestId.current;setListLoading(true);try{const params=new URLSearchParams({status:'vigente',pageSize:'100'});if(storeId)params.set('storeId',storeId);if(searchQuery.trim())params.set('q',searchQuery.trim());const page=await transactionService.list(params);if(requestId!==listRequestId.current)return;setTransactions(page.items.map((t:ApiTransaction)=>({id:t.id,concept:t.conceptText,amount:t.amount,currency:t.currency,date:t.operationDate,account:t.accountName,type:t.type,annulled:t.status==='anulada',registeredAt:t.registeredAt,createdByName:t.createdByName,version:t.version})));setListError('')}catch(e){if(requestId===listRequestId.current)setListError(e instanceof Error?e.message:'No se pudo consultar')}finally{if(requestId===listRequestId.current)setListLoading(false)}};
  const [type, setType] = useState<TransactionType>('ingreso');
  const [selectedAccountId, setSelectedAccountId] = useState<string>('');
  const [concept, setConcept] = useState('');
  const [selectedConceptId,setSelectedConceptId]=useState<string|null>(null);
  const [entrada, setEntrada] = useState('');
  const [salida, setSalida] = useState('');
  
  const [notification, setNotification] = useState<string | null>(null);
  useEffect(()=>{if(storeId)transactionService.balance(storeId).then(setStoreBalance).catch(()=>setStoreBalance(null));else setStoreBalance(null)},[storeId]);
  useEffect(()=>{void reloadTransactions()},[storeId,searchQuery]);

  // Set default account when accounts change
  useEffect(() => {
    if (accounts.length > 0) {
      if (!accounts.some(a => a.id === selectedAccountId)) {
        setSelectedAccountId(accounts[0].id);
        setType(accounts[0].type);
      }
    }
  }, [accounts, selectedAccountId]);

  const filteredTxs = transactions;

  const handleFormSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if(saving)return;

    if (!concept.trim()) {
      setNotificationError(true);
      setNotification('Por favor ingrese o seleccione un concepto válido.');
      return;
    }

    const amount = type === 'ingreso' ? entrada : salida;
    if (!/^(0|[1-9]\d{0,15})\.\d{2}$/.test(amount) || amount === '0.00') {
      setNotificationError(true);
      setNotification(`Por favor ingrese un monto válido de ${type === 'ingreso' ? 'Entrada' : 'Salida'}.`);
      return;
    }

    if(!storeId||!selectedAccountId){setNotificationError(true);setNotification('Seleccione una tienda y una cuenta.');return;}
    if(accounts.find(a=>a.id===selectedAccountId)?.type!==type){setNotificationError(true);setNotification('La cuenta no corresponde al tipo de movimiento.');return;}
    const payload={storeId,accountId:selectedAccountId,conceptId:selectedConceptId,conceptText:concept.trim(),amount,operationDate:date};
    setSaving(true);
    try {const saved=await transactionService.create(payload,crypto.randomUUID());setRecent(saved.id + ' fecha de registro: ' + saved.registeredAt);setStoreBalance(await transactionService.balance(storeId));await reloadTransactions();}
    catch(err){if(err instanceof HttpError&&err.status===409&&typeof err.details?.currentBalance==='string'){
      const acknowledgedBalance=err.details.currentBalance;
      if(!window.confirm(`Saldo vigente S/ ${acknowledgedBalance}. El egreso lo supera. ¿Confirma registrar el egreso?`))return;
      try{const saved=await transactionService.create({...payload,confirmInsufficientBalance:true,acknowledgedBalance},crypto.randomUUID());setRecent(saved.id + ' fecha de registro: ' + saved.registeredAt);setStoreBalance(await transactionService.balance(storeId));await reloadTransactions();}
      catch(second){setNotificationError(true);setNotification(second instanceof Error?second.message:'No se pudo registrar');return;}
    }else{setNotificationError(true);setNotification(err instanceof Error?err.message:'No se pudo registrar');return;}}
    finally{setSaving(false)}

    // Provide feedback
    setNotificationError(false);
    setNotification('¡Transacción registrada exitosamente!');
    setTimeout(() => setNotification(null), 3000);

    // Reset fields
    setConcept('');
    setSelectedConceptId(null);
    setEntrada('');
    setSalida('');
  };

  const handleTypeChange = (newType: TransactionType, accountId?: string) => {
    setType(newType);
    setSelectedAccountId(accountId??accounts.find(a=>a.type===newType)?.id??'');
    setSelectedConceptId(null);
    if (newType === 'ingreso') {
      setSalida('');
    } else {
      setEntrada('');
    }
  };

  return (
    <div className={`max-w-[1100px] w-full mx-auto px-6 py-8 grid grid-cols-1 gap-8 items-start ${canCreate?'lg:grid-cols-2':'lg:grid-cols-1'}`}>
      {/* View Title */}
      <div className="col-span-1 lg:col-span-2 w-full max-w-[600px] mx-auto mb-2 text-center">
        <h2 className="text-3xl font-extrabold text-[#091c00]">
          {canCreate ? 'Registrar Transacción' : 'Consultar Transacciones'}
        </h2>
        <p className="text-[#43483d] text-xs font-semibold max-w-sm mx-auto mt-2.5">
          {canCreate ? 'Complete los detalles financieros para el registro oficial en los libros de Agrovet Manantial.' : 'Consulte los movimientos de las tiendas autorizadas.'}
        </p>
      </div>

      <div className="col-span-1 lg:col-span-2 flex items-center gap-3"><label className="text-xs font-bold text-[#43483d]" htmlFor="store">Tienda</label><select id="store" value={storeId} onChange={e=>setStoreId(e.target.value)} className="px-4 py-2.5 rounded-lg border border-[#e3e3de] bg-[#faf9f4] text-xs font-semibold"><option value="">Todas las tiendas autorizadas</option>{stores.map(s=><option key={s.id} value={s.id}>{s.name}</option>)}</select></div>
      {/* Main card */}
      {canCreate&&<div className="bg-white border border-[#e3e3de] rounded-xl w-full p-6 shadow-sm">
        
        {notification && (
          <div role={notificationError?'alert':'status'} className={`mb-4 p-3 text-xs font-bold rounded-lg border flex items-center gap-2 ${notificationError?'bg-[#ffdad6] text-[#93000a] border-[#ba1a1a]/30':'bg-[#cdecb8] text-[#304f18] border-[#7a9e5d]/40'}`}>
            <CheckCircle2 className="w-4 h-4 text-[#304f18]" />
            {notification}
          </div>
        )}

        <form onSubmit={handleFormSubmit} className="flex flex-col gap-5">
          <div className="flex flex-col gap-1.5 text-left">{storeBalance&&<span className="text-xs text-[#43483d]">Saldo vigente: S/ {storeBalance.balance}</span>}{recent&&<span className="text-xs text-[#304f18]">Último registro: {recent}</span>}</div>
          
          {/* Fecha Input */}
          <div className="flex flex-col gap-1.5 text-left">
            <label className="text-xs font-bold text-[#43483d]" htmlFor="fecha">
              Fecha
            </label>
            <div className="relative group">
              <Calendar className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[#74796c] transition-colors group-focus-within:text-[#091c00]" />
              <input
                type="date"
                id="fecha"
                required
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="w-full pl-10 pr-4 py-2.5 rounded-lg border border-[#e3e3de] focus:border-[#091c00] focus:ring-1 focus:ring-[#091c00] transition-all bg-[#faf9f4] text-xs font-semibold focus:outline-none"
              />
            </div>
          </div>

          {/* Cuenta - Muestra las cuentas creadas en Configuración (ej. ingreso y egreso) */}
          <div className="flex flex-col gap-1.5 text-left">
            <div className="flex items-center justify-between">
              <label className="text-xs font-bold text-[#43483d]">
                Cuenta
              </label>
              {accounts.length > 0 && (
                <span className="text-[10px] text-[#74796c]">
                  {accounts.length} {accounts.length === 1 ? 'cuenta creada' : 'cuentas creadas'}
                </span>
              )}
            </div>

            {accounts.length > 0 ? (
              <div className="grid grid-cols-2 gap-4">
                {accounts.map((acc) => {
                  const isSelected = selectedAccountId === acc.id;
                  const isIngreso = acc.type === 'ingreso';
                  return (
                    <button
                      key={acc.id}
                      type="button"
                      aria-pressed={isSelected}
                      onClick={() => {
                        handleTypeChange(acc.type,acc.id);
                      }}
                      className={`flex items-center justify-center gap-2.5 p-3.5 rounded-lg border transition-all cursor-pointer ${
                        isSelected
                          ? isIngreso
                            ? 'bg-[#cdecb8] border-[#304f18] text-[#0c2000] font-bold shadow-sm ring-1 ring-[#304f18]'
                            : 'bg-[#ffe4e6] border-rose-800 text-rose-950 font-bold shadow-sm ring-1 ring-rose-800'
                          : 'bg-white border-[#e3e3de] text-[#43483d] hover:border-[#091c00]'
                      }`}
                    >
                      {isIngreso ? (
                        <ArrowDown className="w-4 h-4 text-[#4c653d]" />
                      ) : (
                        <ArrowUp className="w-4 h-4 text-rose-700" />
                      )}
                      <div className="flex flex-col items-start leading-tight">
                        <span className="text-xs font-bold capitalize">{acc.name}</span>
                        <span className="text-[10px] opacity-70">
                          {acc.code} ({acc.currency})
                        </span>
                      </div>
                    </button>
                  );
                })}
              </div>
            ) : (
              <div className="grid grid-cols-2 gap-4">
                <button
                  type="button"
                  onClick={() => handleTypeChange('ingreso')}
                  className={`flex items-center justify-center gap-2.5 p-3.5 rounded-lg border transition-all cursor-pointer ${
                    type === 'ingreso'
                      ? 'bg-[#cdecb8] border-[#304f18] text-[#0c2000] font-bold shadow-sm ring-1 ring-[#304f18]'
                      : 'bg-white border-[#e3e3de] text-[#43483d] hover:border-[#091c00]'
                  }`}
                >
                  <ArrowDown className="w-4 h-4 text-[#4c653d]" />
                  <span className="text-xs font-semibold">Ingreso</span>
                </button>

                <button
                  type="button"
                  onClick={() => handleTypeChange('egreso')}
                  className={`flex items-center justify-center gap-2.5 p-3.5 rounded-lg border transition-all cursor-pointer ${
                    type === 'egreso'
                      ? 'bg-[#ffe4e6] border-rose-800 text-rose-950 font-bold shadow-sm ring-1 ring-rose-800'
                      : 'bg-white border-[#e3e3de] text-[#43483d] hover:border-[#091c00]'
                  }`}
                >
                  <ArrowUp className="w-4 h-4 text-rose-700" />
                  <span className="text-xs font-semibold">Egreso</span>
                </button>
              </div>
            )}
          </div>

          {/* Concepto Input with suggestion chips from Configuración */}
          <div className="flex flex-col gap-1.5 text-left">
            <div className="flex items-center justify-between">
              <label className="text-xs font-bold text-[#43483d]" htmlFor="concepto">
                Concepto / Glosa
              </label>
              {concepts.length > 0 && (
                <span className="text-[10px] text-[#74796c]">
                  {concepts.length} {concepts.length === 1 ? 'concepto registrado' : 'conceptos registrados'}
                </span>
              )}
            </div>
            
            <input
              type="text"
              id="concepto"
              value={concept}
              onChange={(e) => {setConcept(e.target.value);setSelectedConceptId(null)}}
              placeholder="Ej. Venta de suministros veterinarios"
              className="w-full px-4 py-2.5 rounded-lg border border-[#e3e3de] focus:border-[#091c00] focus:ring-1 focus:ring-[#091c00] transition-all bg-[#faf9f4] text-xs font-semibold focus:outline-none"
              required
            />

            {/* Quick Chips of Concepts from Configuracion */}
            {concepts.length > 0 && (
              <div className="flex flex-wrap gap-1.5 mt-1">
                <span className="text-[10px] text-[#74796c] flex items-center gap-1 mr-1">
                  <Tag className="w-2.5 h-2.5" />
                  Sugeridos:
                </span>
                {concepts.filter(c=>!c.accountId||c.accountId===selectedAccountId).map((c) => (
                  <button
                    key={c.id}
                    type="button"
                    onClick={() => {setConcept(c.name);setSelectedConceptId(c.id)}}
                    className="text-[10px] bg-[#f5f4ef] hover:bg-[#cdecb8] hover:text-[#0c2000] text-[#43483d] px-2 py-0.5 rounded transition-all cursor-pointer border border-[#e3e3de]"
                  >
                    {c.name}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Double column inputs for amounts */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-left">
            
            {/* Entrada Amount */}
            <div className={`flex flex-col gap-1.5 transition-opacity ${type === 'egreso' ? 'opacity-40' : 'opacity-100'}`}>
              <label className="text-xs font-bold text-[#43483d]" htmlFor="entrada">
                Entrada (Monto recibido)
              </label>
              <div className="relative">
                <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-xs font-bold text-[#74796c]">S/</span>
                <input
                  type="text"
                  inputMode="decimal"
                  id="entrada"
                  value={entrada}
                  disabled={type === 'egreso'}
                  required={type === 'ingreso'}
                  onChange={(e) => setEntrada(e.target.value)}
                  placeholder="0.00"
                  className="w-full pl-8 pr-4 py-2.5 rounded-lg border border-[#e3e3de] focus:border-[#091c00] focus:ring-1 focus:ring-[#091c00] transition-all bg-[#faf9f4] text-xs font-semibold focus:outline-none"
                />
              </div>
            </div>

            {/* Salida Amount */}
            <div className={`flex flex-col gap-1.5 transition-opacity ${type === 'ingreso' ? 'opacity-40' : 'opacity-100'}`}>
              <label className="text-xs font-bold text-[#43483d]" htmlFor="salida">
                Salida (Monto egresado)
              </label>
              <div className="relative">
                <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-xs font-bold text-[#74796c]">S/</span>
                <input
                  type="text"
                  inputMode="decimal"
                  id="salida"
                  value={salida}
                  disabled={type === 'ingreso'}
                  required={type === 'egreso'}
                  onChange={(e) => setSalida(e.target.value)}
                  placeholder="0.00"
                  className="w-full pl-8 pr-4 py-2.5 rounded-lg border border-[#e3e3de] focus:border-[#091c00] focus:ring-1 focus:ring-[#091c00] transition-all bg-[#faf9f4] text-xs font-semibold focus:outline-none"
                />
              </div>
            </div>

          </div>

          {/* Submit Button */}
          <button
            type="submit"
            disabled={saving||!storeId}
            aria-busy={saving}
            className="mt-2.5 bg-[#163300] hover:bg-[#091c00] text-white py-3 px-6 rounded-lg text-xs font-bold flex items-center justify-center gap-2 transition-all shadow-sm active:scale-95 cursor-pointer"
            id="save-transaction-btn"
          >
            <Save className="w-4 h-4 text-[#cdecb8]" />
            {saving?'Guardando…':'Guardar Transacción'}
          </button>

        </form>
      </div>}

      {/* Interactive List of Transactions for searching / inspecting */}
      <div className="w-full mt-0">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-xs font-bold text-[#091c00] uppercase tracking-wider">
            Transacciones Registradas ({filteredTxs.length})
          </h3>
          {searchQuery && (
            <span className="text-[10px] bg-[#efeee9] text-[#43483d] px-2 py-0.5 rounded font-bold">
              Filtrado
            </span>
          )}
        </div>

        <div className="bg-white border border-[#e3e3de] rounded-xl overflow-hidden shadow-sm max-h-[380px] overflow-y-auto">
          {listError&&<div role="alert" className="p-3 text-xs text-[#93000a]">{listError}</div>}
          {listLoading&&<div role="status" className="p-3 text-xs text-[#43483d]">Cargando transacciones…</div>}
          {!listLoading&&filteredTxs.length > 0 ? (
            <div className="divide-y divide-[#e3e3de]/60">
              {filteredTxs.map((tx) => (
                <div 
                  key={tx.id} 
                  className={`p-4 flex items-center justify-between text-xs font-semibold group hover:bg-[#faf9f4] transition-colors ${
                    tx.annulled ? 'opacity-50 line-through bg-[#efeee9]/30' : ''
                  }`}
                >
                  <div className="text-left">
                    <span className="text-[10px] font-mono text-[#74796c] block leading-none mb-1">
                      {tx.id} • operación: {tx.date} • registro: {tx.registeredAt} • {tx.createdByName}
                    </span>
                    <span className="text-[#1b1c19] text-xs font-bold">{tx.concept}</span>
                  </div>
                  
                  <div className="flex items-center gap-4">
                    <span className={`text-xs font-bold ${
                      tx.annulled 
                        ? 'text-[#74796c]' 
                        : tx.type === 'ingreso' 
                          ? 'text-[#091c00]' 
                          : 'text-[#ba1a1a]'
                    }`}>
                      {tx.type === 'ingreso' ? '+' : '-'} S/
                      {tx.amount}
                    </span>

                    {!tx.annulled && (
                      <button
                        onClick={() => onSelectTransaction?.(tx.id)}
                        className="text-[10px] bg-red-50 text-red-700 px-2 py-1 border border-red-200 rounded hover:bg-red-700 hover:text-white transition-all cursor-pointer opacity-0 group-hover:opacity-100 focus:opacity-100"
                        title="Ver detalle de esta transacción"
                      >
                        Ver detalle
                      </button>
                    )}
                    
                    {tx.annulled && (
                      <span className="text-[10px] bg-[#ffdad6] text-[#93000a] px-2 py-0.5 rounded border border-[#ba1a1a]/20 font-bold whitespace-nowrap">
                        Anulada
                      </span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          ) : !listLoading ? (
            <div className="p-8 text-center text-xs text-[#74796c] font-semibold">
              No se encontraron transacciones elegibles.
            </div>
          ) : null}
        </div>
      </div>

    </div>
  );
}

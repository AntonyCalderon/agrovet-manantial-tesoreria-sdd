import React from 'react';
import { 
  Home, 
  ArrowLeftRight, 
  Landmark, 
  FolderIcon, 
  BarChart3, 
  Settings, 
  Ban, 
  User,
  LogOut,
  CalendarDays
} from 'lucide-react';
import { ScreenId } from '../types';

interface SidebarProps {
  currentScreen: ScreenId;
  onNavigate: (screen: ScreenId, transition: 'none' | 'push_back' | 'slide_left') => void;
  onLogout?: () => void;
  permissions?: string[];
}

export default function Sidebar({ currentScreen, onNavigate, onLogout, permissions = [] }: SidebarProps) {
  return (
    <aside className="fixed left-0 top-0 h-full w-[260px] bg-[#faf9f4] border-r border-[#e3e3de] flex flex-col py-6 px-3 z-50 max-md:relative max-md:w-full max-md:h-auto max-md:py-3">
      {/* Branding */}
      <div className="mb-8 px-3">
        <h1 className="text-xl font-bold text-[#091c00] leading-tight">
          Agrovet Manantial
        </h1>
        <p className="text-xs text-[#43483d] font-medium tracking-wide">
          Gestión Financiera
        </p>
      </div>

      {/* Navigation list */}
      <nav aria-label="Navegación principal" className="flex-1 flex flex-col gap-1 overflow-y-auto pr-1 max-md:flex-row max-md:flex-none max-md:overflow-x-auto max-md:[&>*]:shrink-0 max-md:[&>*]:w-auto">
        
        {/* Navigation Item: Inicio */}
        <button
          onClick={() => onNavigate('inicio', 'none')}
          className={`flex items-center gap-3 px-4 py-3 rounded-lg transition-all w-full text-left cursor-pointer ${
            currentScreen === 'inicio'
              ? 'text-[#0c2000] font-bold border-l-4 border-[#304f18] bg-[#cdecb8]'
              : 'text-[#43483d] hover:bg-[#f5f4ef]'
          }`}
          id="nav-inicio"
          style={{display:permissions.includes('reports.read')?undefined:'none'}}
        >
          <Home className="w-[18px] h-[18px] opacity-70" />
          <span className="text-xs font-semibold">Inicio</span>
        </button>

        {/* Navigation Item: Transacciones - 
            Requirement Spec check:
            Element (xpath: `//a[contains(., 'Transacciones') and not(contains(., 'Anuladas'))]`)
            We build this as an <a> tag styled as a button to comply with xpath specification.
        */}
        <a
          href="#transacciones"
          onClick={(e) => {
            e.preventDefault();
            onNavigate('registro', 'none');
          }}
          className={`flex items-center gap-3 px-4 py-3 rounded-lg transition-all w-full text-left cursor-pointer group ${
            currentScreen === 'registro'
              ? 'text-[#0c2000] font-bold border-l-4 border-[#304f18] bg-[#cdecb8]'
              : 'text-[#43483d] hover:bg-[#f5f4ef]'
          }`}
          id="nav-transacciones"
          style={{display:permissions.includes('transactions.read')?undefined:'none'}}
        >
          <ArrowLeftRight className="w-[18px] h-[18px] text-[#4c653d]" />
          <span className="text-xs font-semibold">Transacciones</span>
        </a>

        {/* Action Button: Anular Transacciones under Transacciones */}
        <button
          onClick={() => onNavigate('anulacion', 'none')}
          className={`flex items-center gap-2.5 pl-6 pr-4 py-2 rounded-lg transition-all w-full text-left cursor-pointer ${
            currentScreen === 'anulacion'
              ? 'text-[#ba1a1a] font-bold bg-red-50 border-l-4 border-[#ba1a1a]'
              : 'text-[#555a4e] hover:bg-[#f5f4ef]'
          }`}
          id="nav-anular-transaccion"
          style={{display:permissions.includes('transactions.annul')?undefined:'none'}}
        >
          <span className="w-1.5 h-1.5 rounded-full bg-[#ba1a1a]"></span>
          <span className="text-xs font-semibold">Anular Transacciones</span>
        </button>

        {/* Navigation Item: Cuentas */}
        <button
          onClick={() => onNavigate('cuentas', 'none')}
          className={`flex items-center gap-3 px-4 py-3 rounded-lg transition-all w-full text-left cursor-pointer ${
            currentScreen === 'cuentas'
              ? 'text-[#0c2000] font-bold border-l-4 border-[#304f18] bg-[#cdecb8]'
              : 'text-[#43483d] hover:bg-[#f5f4ef]'
          }`}
          id="nav-cuentas"
          style={{display:permissions.includes('catalog.manage')?undefined:'none'}}
        >
          <Landmark className="w-[18px] h-[18px] opacity-70" />
          <span className="text-xs font-semibold">Cuentas</span>
        </button>

        {/* Navigation Item: Conceptos */}
        <button
          onClick={() => onNavigate('conceptos', 'none')}
          className={`flex items-center gap-3 px-4 py-3 rounded-lg transition-all w-full text-left cursor-pointer ${
            currentScreen === 'conceptos'
              ? 'text-[#0c2000] font-bold border-l-4 border-[#304f18] bg-[#cdecb8]'
              : 'text-[#43483d] hover:bg-[#f5f4ef]'
          }`}
          id="nav-conceptos"
          style={{display:permissions.includes('catalog.manage')?undefined:'none'}}
        >
          <FolderIcon className="w-[18px] h-[18px] opacity-70" />
          <span className="text-xs font-semibold">Conceptos</span>
        </button>

        {/* Navigation Item: Reportes */}
        <button
          onClick={() => onNavigate('reportes', 'none')}
          className={`flex items-center gap-3 px-4 py-3 rounded-lg transition-all w-full text-left cursor-pointer ${
            currentScreen === 'reportes'
              ? 'text-[#0c2000] font-bold border-l-4 border-[#304f18] bg-[#cdecb8]'
              : 'text-[#43483d] hover:bg-[#f5f4ef]'
          }`}
          id="nav-reportes"
          style={{display:permissions.includes('reports.read')?undefined:'none'}}
        >
          <BarChart3 className="w-[18px] h-[18px] opacity-70" />
          <span className="text-xs font-semibold">Reportes</span>
        </button>

        {/* Navigation Item: Configuración */}
        <button
          onClick={() => onNavigate('configuracion', 'none')}
          className={`flex items-center gap-3 px-4 py-3 rounded-lg transition-all w-full text-left cursor-pointer ${
            currentScreen === 'configuracion'
              ? 'text-[#0c2000] font-bold border-l-4 border-[#304f18] bg-[#cdecb8]'
              : 'text-[#43483d] hover:bg-[#f5f4ef]'
          }`}
          id="nav-configuracion"
          style={{display:permissions.includes('users.manage')?undefined:'none'}}
        >
          <Settings className="w-[18px] h-[18px] opacity-70" />
          <span className="text-xs font-semibold">Configuración</span>
        </button>

        {/* Navigation Item: Transacciones Anuladas -
            Requirement Spec check:
            Element (xpath: `//a[contains(., 'Transacciones Anuladas')]`)
            We build this as an <a> tag styled as a button to comply with xpath specification.
        */}
        <a
          href="#anuladas"
          onClick={(e) => {
            e.preventDefault();
            onNavigate('transacciones_anuladas', 'none');
          }}
          className={`flex items-center gap-3 px-4 py-3 rounded-lg transition-all w-full text-left cursor-pointer group ${
            currentScreen === 'transacciones_anuladas'
              ? 'text-[#0c2000] font-bold border-l-4 border-[#304f18] bg-[#cdecb8]'
              : 'text-[#43483d] hover:bg-[#f5f4ef]'
          }`}
          id="nav-anuladas"
          style={{display:permissions.includes('transactions.read')?undefined:'none'}}
        >
          <Ban className="w-[18px] h-[18px] text-[#ba1a1a]" />
          <span className="text-xs font-semibold">Transacciones Anuladas</span>
        </a>

        {(permissions.includes('periods.close')||permissions.includes('balance.read'))&&<button onClick={()=>onNavigate('periodos','none')} className={`flex items-center gap-3 px-4 py-3 rounded-lg transition-all w-full text-left cursor-pointer ${currentScreen==='periodos'?'text-[#0c2000] font-bold border-l-4 border-[#304f18] bg-[#cdecb8]':'text-[#43483d] hover:bg-[#f5f4ef]'}`}><CalendarDays className="w-[18px] h-[18px] opacity-70"/><span className="text-xs font-semibold">Periodos</span></button>}
      </nav>

      {/* User Perfil & Logout */}
      <div className="mt-auto border-t border-[#e3e3de] pt-3 px-1 space-y-1">
        <button
          onClick={() => onNavigate('perfil', 'none')}
          className={`flex items-center gap-3 px-4 py-2.5 rounded-lg transition-all w-full text-left cursor-pointer ${
            currentScreen === 'perfil'
              ? 'text-[#0c2000] font-bold border-l-4 border-[#304f18] bg-[#cdecb8]'
              : 'text-[#43483d] hover:bg-[#f5f4ef]'
          }`}
          id="nav-perfil"
          style={{display:'none'}}
        >
          <User className="w-[18px] h-[18px] opacity-70" />
          <span className="text-xs font-semibold">Perfil</span>
        </button>

        {onLogout && (
          <button
            onClick={onLogout}
            className="flex items-center gap-3 px-4 py-2.5 rounded-lg transition-all w-full text-left cursor-pointer text-[#ba1a1a] hover:bg-red-50 hover:text-[#93000a]"
            id="nav-logout-btn"
          >
            <LogOut className="w-[18px] h-[18px] opacity-80" />
            <span className="text-xs font-bold">Cerrar sesión</span>
          </button>
        )}
      </div>
    </aside>
  );
}

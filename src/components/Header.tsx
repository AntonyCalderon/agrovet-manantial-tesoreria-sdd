import React, { useState, useRef, useEffect } from 'react';
import { ChevronRight, Search, ChevronDown, LogOut, User, Settings, Shield } from 'lucide-react';
import { ScreenId } from '../types';

interface HeaderProps {
  currentScreen: ScreenId;
  searchQuery: string;
  setSearchQuery: (query: string) => void;
  onLogout: () => void;
  onNavigate: (screen: ScreenId, transition: 'none' | 'push_back' | 'slide_left') => void;
  userName?: string;
  userEmail?: string;
}

export default function Header({ 
  currentScreen, 
  searchQuery, 
  setSearchQuery, 
  onLogout, 
  onNavigate, userName, userEmail
}: HeaderProps) {
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  // Close dropdown on click outside
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsDropdownOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  return (
    <header className="sticky top-0 right-0 w-full bg-[#faf9f4]/90 backdrop-blur-md z-40 border-b border-[#e3e3de] flex items-center justify-between px-8 py-3.5">
      {/* Search Bar or Breadcrumb based on Screen */}
      <div className="flex items-center gap-4 flex-1">
        {currentScreen === 'anulacion' ? (
          <nav className="flex items-center text-[#43483d] text-xs font-medium gap-1.5">
            <span 
              onClick={() => onNavigate('inicio', 'none')} 
              className="hover:text-[#091c00] cursor-pointer transition-colors"
            >
              Inicio
            </span>
            <ChevronRight className="w-3.5 h-3.5 text-[#74796c]" />
            <span 
              onClick={() => onNavigate('registro', 'push_back')} 
              className="hover:text-[#091c00] cursor-pointer transition-colors"
            >
              Transacciones
            </span>
            <ChevronRight className="w-3.5 h-3.5 text-[#74796c]" />
            <span className="text-[#091c00] font-bold">Anular Transacción</span>
          </nav>
        ) : currentScreen === 'transacciones_anuladas' ? (
          <nav className="flex items-center text-[#43483d] text-xs font-medium gap-1.5">
            <span 
              onClick={() => onNavigate('inicio', 'none')} 
              className="hover:text-[#091c00] cursor-pointer transition-colors"
            >
              Inicio
            </span>
            <ChevronRight className="w-3.5 h-3.5 text-[#74796c]" />
            <span className="text-[#091c00] font-bold">Transacciones Anuladas</span>
          </nav>
        ) : currentScreen === 'registro' ? (
          <div className="flex items-center gap-2 bg-white border border-[#e3e3de] px-4 py-1.5 rounded-full w-full max-w-sm transition-all focus-within:border-[#091c00] focus-within:ring-1 focus-within:ring-[#091c00]">
            <Search className="w-4 h-4 text-[#74796c]" />
            <input
              type="text"
              placeholder="Buscar transacción..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="bg-transparent border-none text-xs font-medium w-full focus:outline-none focus:ring-0 text-[#1b1c19] placeholder-[#74796c]/70 py-0"
              id="global-search"
              aria-label="Buscar transacciones"
            />
          </div>
        ) : (
          <nav className="flex items-center text-[#43483d] text-xs font-medium gap-1.5">
            <span 
              onClick={() => onNavigate('inicio', 'none')} 
              className="hover:text-[#091c00] cursor-pointer transition-colors"
            >
              Inicio
            </span>
            <ChevronRight className="w-3.5 h-3.5 text-[#74796c]" />
            <span className="text-[#091c00] font-bold capitalize">{currentScreen}</span>
          </nav>
        )}
      </div>

      {/* Right User Profile with Dropdown Menu */}
      <div className="relative" ref={dropdownRef}>
        <button
          onClick={() => setIsDropdownOpen(!isDropdownOpen)}
          className="flex items-center gap-3 p-1 rounded-xl hover:bg-[#f5f4ef] transition-all cursor-pointer select-none group"
          id="header-user-profile-btn"
          aria-expanded={isDropdownOpen}
        >
          <div className="w-9 h-9 rounded-full bg-[#cdecb8] flex items-center justify-center overflow-hidden border border-[#e3e3de] shadow-inner shrink-0">
            <span className="font-bold text-[#304f18]">{userName?.slice(0,1).toUpperCase()}</span>
          </div>
          <div className="hidden sm:block text-left">
            <p className="text-xs font-bold text-[#1b1c19] leading-none group-hover:text-[#091c00]">
              {userName}
            </p>
            <p className="text-[10px] text-[#43483d] font-semibold leading-none mt-1">
              Agrovet Manantial
            </p>
          </div>
          <ChevronDown className={`w-3.5 h-3.5 text-[#74796c] transition-transform duration-200 ${isDropdownOpen ? 'rotate-180 text-[#091c00]' : ''}`} />
        </button>

        {/* Dropdown Menu */}
        {isDropdownOpen && (
          <div 
            className="absolute right-0 mt-2 w-64 bg-white border border-[#e3e3de] rounded-xl shadow-lg py-2 z-50 animate-in fade-in slide-in-from-top-2 duration-150"
            id="header-user-dropdown"
          >
            {/* User Identity Info */}
            <div className="px-4 py-3 border-b border-[#e3e3de]/80 bg-[#faf9f4]/60">
              <p className="text-xs font-bold text-[#091c00]">
                {userName}
              </p>
              <p className="text-[11px] text-[#74796c] font-medium truncate mt-0.5">
                {userEmail}
              </p>
              <div className="mt-2 inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full bg-[#cdecb8] text-[#304f18] text-[10px] font-bold border border-[#7a9e5d]/30">
                <Shield className="w-3 h-3" />
                <span>Usuario autorizado</span>
              </div>
            </div>

            {/* Navigation options */}
            <div className="py-1">
              <button
                onClick={() => {
                  setIsDropdownOpen(false);
                  onNavigate('perfil', 'none');
                }}
                className="w-full flex items-center gap-2.5 px-4 py-2 text-xs font-semibold text-[#43483d] hover:bg-[#f5f4ef] hover:text-[#091c00] transition-colors text-left cursor-pointer"
                id="menu-perfil-btn"
              >
                <User className="w-4 h-4 text-[#74796c]" />
                <span>Mi Perfil</span>
              </button>

              <button
                onClick={() => {
                  setIsDropdownOpen(false);
                  onNavigate('configuracion', 'none');
                }}
                className="w-full flex items-center gap-2.5 px-4 py-2 text-xs font-semibold text-[#43483d] hover:bg-[#f5f4ef] hover:text-[#091c00] transition-colors text-left cursor-pointer"
                id="menu-config-btn"
              >
                <Settings className="w-4 h-4 text-[#74796c]" />
                <span>Configuración</span>
              </button>
            </div>

            {/* Logout Action */}
            <div className="border-t border-[#e3e3de]/80 pt-1">
              <button
                onClick={() => {
                  setIsDropdownOpen(false);
                  onLogout();
                }}
                className="w-full flex items-center gap-2.5 px-4 py-2 text-xs font-bold text-[#ba1a1a] hover:bg-red-50 transition-colors text-left cursor-pointer"
                id="menu-logout-btn"
              >
                <LogOut className="w-4 h-4 text-[#ba1a1a]" />
                <span>Cerrar sesión</span>
              </button>
            </div>
          </div>
        )}
      </div>
    </header>
  );
}


import React from 'react';
import { 
  Landmark, 
  FolderIcon, 
  BarChart3, 
  Settings, 
  Home, 
  User, 
  Layers 
} from 'lucide-react';
import { ScreenId } from '../types';

interface PlaceholderScreenProps {
  screenId: ScreenId;
}

const screenConfig: Record<
  string, 
  { title: string; subtitle: string; icon: React.ComponentType<{ className?: string }> }
> = {
  cuentas: {
    title: 'Cuentas Bancarias y Cajas',
    subtitle: 'Administración de saldos, cuentas bancarias y libros de caja de Agrovet Manantial.',
    icon: Landmark,
  },
  conceptos: {
    title: 'Conceptos Financieros',
    subtitle: 'Catálogo clasificado de conceptos para ingresos y egresos contables.',
    icon: FolderIcon,
  },
  reportes: {
    title: 'Reportes y Balances',
    subtitle: 'Consolidados de flujo de efectivo, estados de cuenta y resúmenes periódicos.',
    icon: BarChart3,
  },
  configuracion: {
    title: 'Configuración del Sistema',
    subtitle: 'Parámetros contables, asignación de permisos, monedas y reglas de auditoría.',
    icon: Settings,
  },
  inicio: {
    title: 'Panel General',
    subtitle: 'Vista general ejecutiva del estado financiero de Agrovet Manantial.',
    icon: Home,
  },
  perfil: {
    title: 'Perfil de Usuario',
    subtitle: 'Información del operador financiero y preferencias de cuenta.',
    icon: User,
  },
};

export default function PlaceholderScreen({ screenId }: PlaceholderScreenProps) {
  const config = screenConfig[screenId] || {
    title: 'Módulo Principal',
    subtitle: 'Espacio de trabajo asignado en Agrovet Manantial.',
    icon: Layers,
  };

  const IconComponent = config.icon;

  return (
    <div className="max-w-[1000px] mx-auto px-8 py-8 flex flex-col items-center">
      {/* Header section */}
      <div className="w-full max-w-[700px] mb-8 text-center">
        <h2 className="text-3xl font-extrabold text-[#091c00]">
          {config.title}
        </h2>
        <p className="text-[#43483d] text-xs font-semibold max-w-md mx-auto mt-2.5">
          {config.subtitle}
        </p>
      </div>

      {/* Main Card Container */}
      <div className="bg-white border border-[#e3e3de] rounded-xl w-full max-w-[700px] p-10 shadow-sm min-h-[360px] flex flex-col items-center justify-center text-center">
        <div className="w-14 h-14 rounded-2xl bg-[#f5f4ef] border border-[#e3e3de] flex items-center justify-center mb-4 text-[#4c653d]">
          <IconComponent className="w-7 h-7" />
        </div>
        
        <h3 className="text-base font-bold text-[#091c00] mb-2">
          {config.title}
        </h3>
        
        <p className="text-xs text-[#43483d] max-w-sm leading-relaxed mb-6 font-medium">
          La estructura de la caja principal para este módulo se encuentra lista. Próximamente se integrarán las funciones y controles de esta sección.
        </p>

        <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#f5f4ef] border border-[#e3e3de] text-[11px] font-bold text-[#43483d]">
          <span className="w-2 h-2 rounded-full bg-[#4c653d]"></span>
          Caja Principal de Trabajo
        </div>
      </div>
    </div>
  );
}

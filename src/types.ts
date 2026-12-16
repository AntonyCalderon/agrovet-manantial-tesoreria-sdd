export type TransactionType = 'ingreso' | 'egreso';

export interface FinancialAccount {
  id: string;
  name: string;
  type: TransactionType;
  code: string;
  currency: string;
  institution?: string;
  status: 'activa' | 'inactiva';
  createdAt?: string;
}

export interface FinancialConcept {
  id: string;
  name: string;
  type: TransactionType;
  accountId?: string;
  accountName?: string;
  description?: string;
  status: 'activo' | 'inactivo';
  createdAt?: string;
}

export interface Transaction {
  id: string;
  concept: string;
  amount: string;
  currency: string;
  date: string;
  account: string;
  type: TransactionType;
  annulled: boolean;
  annulmentReason?: string;
  annulmentDate?: string;
  registeredAt?: string;
  createdByName?: string;
  version?: number;
}

export type ScreenId = 
  | 'anulacion' 
  | 'transacciones_anuladas'
  | 'registro' 
  | 'cuentas' 
  | 'conceptos' 
  | 'reportes' 
  | 'configuracion' 
  | 'inicio' 
  | 'perfil'
  | 'detalle'
  | 'editar'
  | 'periodos';

export interface AppState {
  currentScreen: ScreenId;
  transactions: Transaction[];
  currentTransactionIdToAnnul: string;
  navigationTransition: 'none' | 'push_back' | 'slide_left';
}

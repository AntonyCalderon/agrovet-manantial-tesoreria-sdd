import { api } from '../../../shared/api/client';
export type Period={storeId:string;month:string;status:'abierto'|'cerrado';closedBy:string|null;closedAt:string|null};
export const periodService={list:(storeId?:string)=>api<Period[]>(`/periods${storeId?`?storeId=${encodeURIComponent(storeId)}`:''}`),close:(storeId:string,month:string)=>api<Period>(`/periods/${storeId}/${month}/close`,{method:'POST'})};

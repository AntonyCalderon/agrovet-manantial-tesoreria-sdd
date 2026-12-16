import { api } from '../../../shared/api/client';
export type ReportSummary={from:string;to:string;currency:'PEN';income:string;expense:string;net:string;byStore:{storeId:string;storeName:string;income:string;expense:string;net:string}[]};
export const reportService={summary:(params:{from:string;to:string;storeId?:string;accountId?:string})=>api<ReportSummary>(`/reports/summary?${new URLSearchParams(Object.entries(params).filter(([,v])=>v!==undefined) as [string,string][]).toString()}`)};

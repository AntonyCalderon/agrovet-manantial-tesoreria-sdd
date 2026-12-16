import { invalid } from './errors.js';
export function cents(value: string): bigint { if (typeof value !== 'string' || !/^-?(0|[1-9]\d{0,15})\.\d{2}$/.test(value)) throw invalid('Importe decimal de dos cifras requerido'); const negative=value.startsWith('-'); const digits=value.replace('-','').replace('.',''); return BigInt(digits)*(negative?-1n:1n); }
export function positiveCents(value: string): bigint { const n=cents(value); if(n<=0n) throw invalid('El importe debe ser positivo'); return n; }
export function money(value: bigint): string { const sign=value<0n?'-':''; const n=value<0n?-value:value; return `${sign}${n/100n}.${(n%100n).toString().padStart(2,'0')}`; }

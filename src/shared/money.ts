export function cents(value:string):bigint {const [integer,fraction]=value.split('.');return BigInt(integer)*100n+(BigInt(integer)<0n?-BigInt(fraction):BigInt(fraction))}
export function money(value:bigint):string {const sign=value<0n?'-':'';const n=value<0n?-value:value;return `${sign}${n/100n}.${String(n%100n).padStart(2,'0')}`}

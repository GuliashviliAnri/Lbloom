import type {Item} from './types';
import {hasDiscount} from './pricing';
import {findVariant,itemVariants,variantPrice} from './variants';
export type GardenKind='plant'|'furniture';
export type GardenEntry={id:string;kind:GardenKind;quantity:number;size?:string};
export type GardenProduct={item:Item;kind:GardenKind};
export const gardenStorageKey='lbloom-garden-list:v1';
export function gardenKey(entry:{id:string;kind:GardenKind;size?:string}){return entry.kind+':'+entry.id+(entry.size?':'+entry.size:'')}
export function parseGardenList(raw:string|null):GardenEntry[]{
 try{const data=JSON.parse(raw||'[]');if(!Array.isArray(data))return [];const seen=new Set<string>();return data.slice(0,100).flatMap(row=>{if(!row||typeof row.id!=='string'||!row.id||!['plant','furniture'].includes(row.kind)||!Number.isInteger(row.quantity)||row.quantity<1||row.quantity>999)return [];if(row.size!==undefined&&(typeof row.size!=='string'||!row.size.trim()||row.size.length>40))return [];const size=typeof row.size==='string'?row.size.trim():undefined;const key=gardenKey({id:row.id,kind:row.kind,size});if(seen.has(key))return [];seen.add(key);return [size?{id:row.id,kind:row.kind,quantity:row.quantity,size}:{id:row.id,kind:row.kind,quantity:row.quantity}]})}catch{return []}
}
export function gardenPrice(item:Item,size?:string){if(itemVariants(item).length){const v=findVariant(item,size);return v?variantPrice(v):null}if(typeof item.price!=='number'||!Number.isFinite(item.price)||item.price<0)return null;return hasDiscount(item.price,item.sale_price)?item.sale_price!:item.price}
export function gardenTotal(entries:GardenEntry[],products:GardenProduct[]){
 let total=0,unknown=0,quantity=0;
 for(const entry of entries){quantity+=entry.quantity;const product=products.find(p=>p.item.id===entry.id&&p.kind===entry.kind);const price=product?gardenPrice(product.item,entry.size):null;if(price===null)unknown+=entry.quantity;else total+=price*entry.quantity}
 return {total:Math.round(total*100)/100,unknown,quantity};
}
export function gardenWhatsApp(base:string,message:string){try{const url=new URL(base);if(url.protocol!=='https:'||!['wa.me','api.whatsapp.com','web.whatsapp.com','www.whatsapp.com','whatsapp.com'].includes(url.hostname))return null;url.searchParams.set('text',message);return url.href}catch{return null}}

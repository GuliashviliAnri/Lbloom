'use client';
import {useEffect,useId,useRef,useState} from 'react';
import {Check,Plus,X} from 'lucide-react';
import type {Item} from '@/lib/types';
import {itemVariants,cheapestVariant,variantPrice} from '@/lib/variants';
import {gardenKey} from '@/lib/garden-list';
import {useGarden,addToGarden} from './garden-store';

const money=(n:number)=>n.toLocaleString('ka-GE',{maximumFractionDigits:2})+' ₾';
const focusable='button:not([disabled]),[href],input:not([disabled]),[tabindex]:not([tabindex="-1"])';

/**
 * "+" on a product card for a product with sizes (lb-Fixes.png): opens a small "აირჩიე ზომა"
 * window on the card (a sheet from the bottom on phones). Escape or a click outside closes it,
 * Tab stays inside it, and after "ჩემს ეზოში დამატება" it closes and the header counter grows.
 */
export default function SizePicker({item,furniture=false,compact=false}:{item:Item;furniture?:boolean;compact?:boolean}){
 const entries=useGarden();const kind=furniture?'furniture':'plant';
 const variants=itemVariants(item);
 const [open,setOpen]=useState(false);
 const [size,setSize]=useState(()=>(cheapestVariant(variants)??variants[0])?.size??'');
 const trigger=useRef<HTMLButtonElement>(null);const panel=useRef<HTMLDivElement>(null);
 const titleId=useId();const panelId=useId();
 const inList=(s:string)=>entries.some(e=>gardenKey(e)===gardenKey({id:item.id,kind,size:s}));
 const anySaved=variants.some(v=>inList(v.size));

 function close(returnFocus=true){setOpen(false);if(returnFocus)trigger.current?.focus();}
 useEffect(()=>{
  if(!open)return;
  const box=panel.current;
  box?.querySelector<HTMLElement>('[aria-pressed="true"]')?.focus();
  const outside=(event:PointerEvent)=>{const target=event.target as Node;if(!box?.contains(target)&&!trigger.current?.contains(target))close(false);};
  document.addEventListener('pointerdown',outside);
  // The phone sheet covers the bottom of the screen, so the page must not scroll under it.
  const phone=window.matchMedia('(max-width:600px)').matches;const overflow=document.body.style.overflow;if(phone)document.body.style.overflow='hidden';
  return()=>{document.removeEventListener('pointerdown',outside);if(phone)document.body.style.overflow=overflow;};
 },[open]);
 function keys(event:React.KeyboardEvent){
  if(event.key==='Escape'){event.preventDefault();close();return}
  if(event.key!=='Tab'||!panel.current)return;
  const items=[...panel.current.querySelectorAll<HTMLElement>(focusable)];if(!items.length)return;
  const first=items[0],last=items[items.length-1];
  if(event.shiftKey&&document.activeElement===first){event.preventDefault();last.focus()}
  else if(!event.shiftKey&&document.activeElement===last){event.preventDefault();first.focus()}
 }
 function add(){if(!size||inList(size))return;addToGarden(item,kind,size);close();}

 const label=(anySaved?'ზომის არჩევა, ჩემი ეზოს სიაშია':'ზომის არჩევა')+': '+item.name;
 return <span className={'size-picker'+(compact?' is-compact':'')}>
  <button ref={trigger} type="button" className={'garden-add-button'+(compact?' is-compact':'')+(anySaved?' is-saved':'')} aria-haspopup="dialog" aria-expanded={open} aria-controls={open?panelId:undefined} title="ზომის არჩევა" aria-label={label} onClick={()=>setOpen(v=>!v)}>
   {anySaved?<Check size={compact?18:19}/>:<Plus size={compact?18:19}/>}{!compact&&<span>ჩემს ეზოში დამატება</span>}
  </button>
  {open&&<>
   <span className="size-picker-backdrop" aria-hidden="true"/>
   <div ref={panel} id={panelId} className="size-picker-panel" role="dialog" aria-modal="true" aria-labelledby={titleId} onKeyDown={keys}>
    <div className="size-picker-head"><h3 id={titleId}>აირჩიე ზომა</h3><button type="button" className="size-picker-close" aria-label="დახურვა" onClick={()=>close()}><X size={18}/></button></div>
    <div className="size-picker-options" role="group" aria-label={item.name+': ზომები'}>
     {variants.map(v=>{const price=variantPrice(v);const saved=inList(v.size);return <button key={v.size} type="button" aria-pressed={size===v.size} onClick={()=>setSize(v.size)}>
      <strong>{v.size}</strong><span>{saved?'სიაშია':price===null?'ფასი დასაზუსტებელია':money(price)}</span>
     </button>})}
    </div>
    <button type="button" className="button size-picker-add" disabled={!size||inList(size)||entries.length>=100} onClick={add}>{size&&inList(size)?'ეს ზომა უკვე სიაშია':'ჩემს ეზოში დამატება'}</button>
   </div>
  </>}
 </span>;
}

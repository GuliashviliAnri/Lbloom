"use client";

import JellyNav from './jelly-nav';
import {GardenListLink} from './garden-list';
import {phoneHref} from '@/lib/phone';
import {georgianAddress} from '@/lib/shop';
import DirectionIcon from './direction-icon';
import {WhatsAppIcon} from './contact-icons';
import {usePathname} from 'next/navigation';
import {useState,useRef,useId,useEffect} from 'react';
import {Menu,X,Phone} from 'lucide-react';
import type {Settings} from '@/lib/types';
import {nav} from './site-navigation';

export function Header({settings:s}:{settings:Settings}){
 const [open,setOpen]=useState(false);
 const [scrolled,setScrolled]=useState(false);
 const pathname=usePathname();
 const menuId=useId();
 const menuButton=useRef<HTMLButtonElement>(null);
 const menu=useRef<HTMLDivElement>(null);
 const isActive=(href:string)=>pathname===href||(href!=='/'&&pathname.startsWith(href+'/'));
 useEffect(()=>{const update=()=>setScrolled(window.scrollY>8);update();window.addEventListener('scroll',update,{passive:true});return()=>window.removeEventListener('scroll',update)},[]);
 // While the phone menu is open the page underneath does not scroll; focus moves into the menu.
 useEffect(()=>{if(!open)return;const overflow=document.body.style.overflow;document.body.style.overflow='hidden';menu.current?.querySelector<HTMLElement>('a')?.focus();return()=>{document.body.style.overflow=overflow}},[open]);
 const close=(focusButton=false)=>{setOpen(false);if(focusButton)menuButton.current?.focus()};
 return <header className={'site-header'+(scrolled?' is-scrolled':'')+(open?' is-open':'')} onKeyDown={event=>{if(event.key==='Escape'&&open)close(true)}}>
  <div className="container site-header-bar">
   <a href="/" className="brand"><img src="/logo-mark-ui.webp" alt="" width={52} height={52}/><span><b>LBLOOM</b><small>საბაღე ცენტრი</small></span></a>
   <JellyNav links={nav} pathname={pathname}/>
   <div className="site-header-actions">
    <a className="site-header-phone" href={phoneHref(s.phone)}><Phone size={17} aria-hidden="true"/>{s.phone}</a>
    <GardenListLink/>
    <button type="button" ref={menuButton} className="site-menu-toggle" onClick={()=>setOpen(!open)} aria-label={open?'მენიუს დახურვა':'მენიუს გახსნა'} aria-expanded={open} aria-controls={menuId}>{open?<X size={22}/>:<Menu size={22}/>}</button>
   </div>
  </div>
  <div ref={menu} id={menuId} className="site-menu" hidden={!open}>
   <nav aria-label="მობილური ნავიგაცია"><ul>{nav.map(([name,href])=><li key={href}><a href={href} onClick={()=>close()} aria-current={isActive(href)?'page':undefined}><span>{name}</span><DirectionIcon size={18}/></a></li>)}</ul></nav>
   <div className="site-menu-actions"><a className="button" href={phoneHref(s.phone)} onClick={()=>close()}><Phone size={18} aria-hidden="true"/>დარეკვა</a>{s.whatsapp_url&&<a className="button secondary" href={s.whatsapp_url} target="_blank" rel="noopener noreferrer" onClick={()=>close()}><WhatsAppIcon/>WhatsApp</a>}</div>
   <p className="site-menu-info">{georgianAddress(s.address)} · ყოველდღე {s.working_hours}</p>
  </div>
 </header>;
}

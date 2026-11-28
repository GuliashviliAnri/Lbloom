/* eslint-disable @next/next/no-html-link-for-pages -- Native links preserve navigation in the Sites runtime. */
import {Check,Phone} from 'lucide-react';
import type {Service,Settings} from '@/lib/types';
import {phoneHref} from '@/lib/phone';
import ResponsiveImage from './responsive-image';
import {WhatsAppIcon} from './contact-icons';
/** One service as a row card: photo, number, title, short text, checklist, price and contact buttons. */
export default function ServiceRow({service:s,index,settings}:{service:Service;index:number;settings:Settings}){
 const whatsapp=settings.whatsapp_url?settings.whatsapp_url+'?text='+encodeURIComponent('გამარჯობა, მაინტერესებს '+s.title+'.'):'';
 const includes=(s.includes??[]).filter(item=>item.trim());
 const titleId='service-'+s.slug;
 return <li className="service-row" aria-labelledby={titleId}>
  <a className="service-row-photo" href={'/services/'+s.slug} tabIndex={-1} aria-hidden="true"><ResponsiveImage src={s.image_url} alt="" width={900} height={700} loading={index===0?'eager':'lazy'} fetchPriority={index===0?'high':undefined} sizes="(max-width:767px) 100vw, 40vw"/></a>
  <div className="service-row-body">
   <span className="service-row-number" aria-hidden="true">{String(index+1).padStart(2,'0')}</span>
   <h2 id={titleId}><a href={'/services/'+s.slug}>{s.title}</a></h2>
   <p className="service-row-text">{s.description}</p>
   {includes.length>0&&<><h3 className="sr-only">რას მოიცავს</h3><ul className="service-checklist">{includes.map(item=><li key={item}><span aria-hidden="true"><Check size={14} strokeWidth={2.4}/></span>{item}</li>)}</ul></>}
   <div className="service-row-footer">
    <p className="service-price">ფასი: <strong>{s.price_label?.trim()||'შეთანხმებით'}</strong></p>
    <div className="service-row-actions">{whatsapp&&<a className="button" href={whatsapp} target="_blank" rel="noopener noreferrer"><WhatsAppIcon/>მოგვწერე WhatsApp-ზე</a>}<a className="button secondary" href={phoneHref(settings.phone)}><Phone size={17} aria-hidden="true"/>დარეკვა</a></div>
   </div>
  </div>
 </li>;
}

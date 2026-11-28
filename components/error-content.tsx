'use client';
/* eslint-disable @next/next/no-html-link-for-pages -- Native links preserve navigation in the Sites runtime. */
import {Phone,RotateCcw} from 'lucide-react';
import {StatusPage} from './status-page';
import {WhatsAppIcon} from './contact-icons';
// Shown when the app itself fails, so the details are fixed here instead of loaded from the database.
export default function ErrorContent({reset}:{reset:()=>void}){
 return <StatusPage title="საიტი რამდენიმე წუთით ისვენებს" text="ტექნიკური შეფერხებაა და მალე გავასწორებთ. ბაზრობაზე კი ჩვეულებრივ ვმუშაობთ.">
  <div className="status-card"><strong>ამასობაში ასე დაგვიკავშირდი:</strong><p>574 240 286 · რაფიელ აგლაძის 16ა, ელიავას ბაზრობა · ყოველდღე 10:00–19:00</p></div>
  <div className="status-links"><a className="button" href="tel:+995574240286"><Phone size={18} aria-hidden="true"/>დარეკვა</a><a className="button secondary" href="https://wa.me/995574240286" target="_blank" rel="noopener noreferrer"><WhatsAppIcon/>WhatsApp</a><button type="button" className="button secondary" onClick={reset}><RotateCcw size={18} aria-hidden="true"/>თავიდან ცდა</button></div>
 </StatusPage>;
}

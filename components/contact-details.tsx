import {MapPin,Phone,Route} from 'lucide-react';
import type {Settings} from '@/lib/types';
import {phoneHref} from '@/lib/phone';
import {WhatsAppIcon} from './contact-icons';

// Fixed shop facts for the contact page (lb-Contact.png); the phone, hours and links come from the admin settings.
export const shopAddress='რაფიელ აგლაძის 16ა, ელიავას ბაზრობა';
const directions=['გამოდი წერეთლის მეტროდან','გაჰყევი ქუჩას (პარკი შემოღობილია, შიგნით ვერ გაივლი)','შემოდი ზედა შესასვლელიდან, რუკაზე „ელბლუმი“'];
/** Only Google's own embed address for an iframe; anything else falls back to the link. */
function safeMapEmbed(value:string){try{const url=new URL(value);return url.protocol==='https:'&&url.hostname==='www.google.com'&&url.pathname==='/maps/embed'?url.href:null}catch{return null}}

export default function ContactDetails({settings:s}:{settings:Settings}){
 // Admin-entered address is shown only when it is in Georgian; otherwise the known address.
 const address=/[ა-ჿ]/.test(s.address)&&!/დასაზუსტ|დაგვიკავშირდით/.test(s.address)?s.address:shopAddress;
 const map=safeMapEmbed(s.google_maps_embed_url);
 const socials=[['Facebook',s.facebook_url],['Instagram',s.instagram_url],['Messenger',s.messenger_url]].filter(([,url])=>/^https:\/\//.test(url));
 return <section className="container section contact-page">
  <h1>კონტაქტი</h1>
  <p className="contact-intro">ელიავას ბაზრობაზე ვართ. დაგვირეკე, მოგვწერე ან მოდი და ნახე ცოცხლად.</p>
  <div className="contact-layout">
   <div className="contact-card">
    <div className="contact-buttons">
     <a className="button" href={phoneHref(s.phone)}><Phone size={19} aria-hidden="true"/>დარეკვა</a>
     {s.whatsapp_url&&<a className="button secondary" href={s.whatsapp_url} target="_blank" rel="noopener noreferrer"><WhatsAppIcon/>WhatsApp</a>}
     {s.google_maps_url&&<a className="button secondary" href={s.google_maps_url} target="_blank" rel="noopener noreferrer"><Route size={19} aria-hidden="true"/>მარშრუტი</a>}
    </div>
    <dl className="contact-facts">
     <div><dt>მისამართი</dt><dd>{address}</dd></div>
     <div><dt>ტელეფონი</dt><dd><a href={phoneHref(s.phone)}>{s.phone}</a></dd></div>
     <div><dt>საათები</dt><dd>ყოველდღე {s.working_hours}</dd></div>
     <div><dt>მიტანა</dt><dd>Yandex ტაქსით, ღირებულებას იხდის მყიდველი</dd></div>
    </dl>
    <h2 className="contact-subheading">როგორ მოგვაგნო</h2>
    <ol className="contact-directions">{directions.map(step=><li key={step}>{step}</li>)}</ol>
    {socials.length>0&&<p className="contact-socials">{socials.map(([name,url],i)=><span key={name}>{i>0&&<span aria-hidden="true"> · </span>}<a href={url} target="_blank" rel="noopener noreferrer">{name}</a></span>)}</p>}
   </div>
   <div className="contact-map">
    {/* The note sits under the frame, so the box is never blank while the map loads or if it is blocked. */}
    <div className="contact-map-fallback"><MapPin size={34} aria-hidden="true"/><p>რუკა იტვირთება…</p>{s.google_maps_url&&<a href={s.google_maps_url} target="_blank" rel="noopener noreferrer">გახსენი Google Maps-ში</a>}</div>
    {map&&<iframe title="Lbloom — ზედა შესასვლელი Google Maps-ზე" src={map} loading="lazy" referrerPolicy="strict-origin-when-cross-origin" allowFullScreen/>}
   </div>
  </div>
 </section>;
}

"use client";
import {GardenListLink,GardenAddButton} from './garden-list';
import {itemVariants,cheapestVariant} from '@/lib/variants';
import TopGeCounter from '@/components/top-ge-counter';
import HomeProducts from './home-products';
import ResponsiveImage from './responsive-image';
import {phoneHref} from '@/lib/phone';
import {BrandIcon,brandColors,type Brand} from './brand-icons';
import {georgianAddress} from '@/lib/shop';
import {PlantCareChips,PlantCareSection,FurnitureDetailsSection} from './plant-care';
import {hasText} from '@/lib/plant-care';
import DirectionIcon from './direction-icon';
import {WhatsAppIcon,MessengerIcon} from './contact-icons';

import ProductGallery from './product-gallery';
import Price from './price';
import {hasDiscount} from '@/lib/pricing';
import SocialLinks from './social-links';
import {heightInCentimeters} from '@/lib/measurements';
import {usePathname} from 'next/navigation';import {useState,useRef,useId,useEffect} from 'react';import {Menu,X,Phone,Clock,MapPin,Flame,Truck} from 'lucide-react';import type {Item,Service,Settings} from '@/lib/types';
const nav=[['მთავარი','/'],['საბაღე ამბები','/garden-stories'],['მცენარეები','/plants'],['ეზოს ავეჯი','/furniture'],['სერვისები','/services'],['კონტაქტი','/contact']];
export function Button({href,children,secondary=false}:{href:string;children:React.ReactNode;secondary?:boolean}){return <a className={'button '+(secondary?'secondary':'')} href={href}>{children}</a>}
/** Site navbar (lb-NavFooter.png): logo, menu and phone + "ჩემი ეზო" on one line; sticky, turning white
 * with a light shadow once the page scrolls. Below 1024px the menu opens as a full-height panel. */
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
   <a href="/" className="brand"><img src="/logo-mark.webp" alt="" width={52} height={52}/><span><b>LBLOOM</b><small>საბაღე ცენტრი</small></span></a>
   <nav className="site-nav" aria-label="მთავარი ნავიგაცია">{nav.map(([name,href])=><a href={href} key={href} aria-current={isActive(href)?'page':undefined}>{name}</a>)}</nav>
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
// Footer category links (plant groups as on /plants, then furniture and services).
const footerCategories=[['წიწვოვანი მცენარეები','/plants?category=conifers'],['ფოთლოვანი ხეები და ბუჩქები','/plants?category=trees-shrubs'],['ეზოს ავეჯი','/furniture'],['სერვისები','/services']];
/** Round white buttons with the official brand logos; links come from the admin settings. */
export function SocialIconLinks({settings:s}:{settings:Settings}){
 const links:[Brand,string,string][]=[['facebook','Facebook',s.facebook_url],['instagram','Instagram',s.instagram_url],['whatsapp','WhatsApp',s.whatsapp_url],['messenger','Messenger',s.messenger_url]];
 return <ul className="social-icon-links">{links.filter(([,,url])=>/^https:\/\//.test(url)).map(([brand,name,url])=><li key={brand}><a href={url} target="_blank" rel="noopener noreferrer" aria-label={'Lbloom '+name+'-ზე'} style={{color:brandColors[brand]}}><BrandIcon brand={brand} size={22}/></a></li>)}</ul>;
}
/** Footer (lb-NavFooter.png): visit/write strip, four columns, bottom line. */
export function Footer({settings:s}:{settings:Settings}){
 return <footer className="site-footer"><div className="container">
  <div className="site-footer-cta"><div><h2>მოდი ელიავაზე ან მოგვწერე</h2><p>მცენარეს ცოცხლად გაჩვენებთ და შეგირჩევთ.</p></div>
   <div className="site-footer-cta-actions"><a className="site-footer-call" href={phoneHref(s.phone)}>დარეკვა: {s.phone}</a>{s.whatsapp_url&&<a className="site-footer-whatsapp" href={s.whatsapp_url} target="_blank" rel="noopener noreferrer">WhatsApp</a>}</div></div>
  <div className="site-footer-columns">
   <div className="site-footer-about"><a href="/" className="brand"><img src="/logo-mark.webp" alt="" width={44} height={44}/><span><b>LBLOOM</b><small>საბაღე ცენტრი</small></span></a><p>მცენარეები და ეზოს ავეჯი ელიავას ბაზრობაზე, თბილისში.</p><SocialIconLinks settings={s}/></div>
   <nav aria-labelledby="footer-nav-title"><h3 id="footer-nav-title">ნავიგაცია</h3><ul>{nav.map(([name,href])=><li key={href}><a href={href}>{name}</a></li>)}</ul></nav>
   <nav aria-labelledby="footer-cat-title"><h3 id="footer-cat-title">კატეგორიები</h3><ul>{footerCategories.map(([name,href])=><li key={href}><a href={href}>{name}</a></li>)}</ul></nav>
   <div className="site-footer-contact"><h3>კონტაქტი</h3><ul><li>{georgianAddress(s.address)}</li><li><a href={phoneHref(s.phone)}>{s.phone}</a></li><li>ყოველდღე {s.working_hours}</li><li>მიტანა Yandex ტაქსით</li></ul></div>
  </div>
  <div className="site-footer-bottom"><span>© {new Date().getFullYear()} Lbloom საბაღე ცენტრი</span><span className="site-footer-bottom-links"><a href="/privacy">კონფიდენციალურობა</a><a href="#top">ზემოთ ↑</a><TopGeCounter/></span></div>
 </div></footer>;
}
export function FloatingContactButtons({settings:s}:{settings:Settings}){return <div className="floating">{s.whatsapp_url&&<a href={s.whatsapp_url} target="_blank" rel="noreferrer" className="whatsapp-contact" aria-label="WhatsApp" title="WhatsApp"><WhatsAppIcon/></a>}{s.messenger_url&&<a href={s.messenger_url} target="_blank" rel="noreferrer" className="messenger-contact" aria-label="Messenger" title="Messenger"><MessengerIcon/></a>}</div>}
export function Shell({settings,children}:{settings:Settings;children:React.ReactNode}){return <div className="site-shell" id="top"><Header settings={settings}/><main id="main">{children}</main><Footer settings={settings}/><FloatingContactButtons settings={settings}/></div>}
export function SectionHeader({title,link,label,level=2}:{title:string;link?:string;label?:string;level?:1|2}){const Heading=level===1?'h1':'h2';return <div className="section-heading"><Heading>{title}</Heading><span className="section-rule" aria-hidden="true"/>{link&&<a href={link}>{label??'ყველას ნახვა'}<DirectionIcon size={18}/></a>}</div>}
/** `priority`: 'high' for the first card a visitor sees, 'eager' for the rest of the first row. */
export function ProductCard({item,furniture=false,priority}:{item:Item;furniture?:boolean;priority?:'high'|'eager'}){return <div className="garden-product-shell"><a className={'product-card '+(furniture?'furniture-card':'plant-card')} href={(furniture?'/furniture/':'/plants/')+item.slug}><div className="product-image"><ResponsiveImage src={item.image_url} alt={item.name} width={600} height={600} loading={priority?'eager':'lazy'} fetchPriority={priority==='high'?'high':undefined}/>{hasDiscount(item.price,item.sale_price)&&<span className="discount-badge"><span className="discount-badge-label"><Flame size={16} fill="currentColor" aria-hidden="true"/>ფასდაკლება</span>{Math.floor((item.price!-item.sale_price!)/item.price!*100)>=1&&<strong className="discount-badge-percent">−{Math.floor((item.price!-item.sale_price!)/item.price!*100)}%</strong>}</span>}</div><div className="product-body"><h3>{item.name}</h3>{furniture?<p>{item.dimensions_or_set_details}</p>:<><p className="product-description">{item.description.split(/(?<=[.!?])\s+/)[0]}</p>{itemVariants(item).length>0?<p className="product-height"><span>ზომები:</span> {itemVariants(item).map(v=>v.size).join(' · ')}</p>:<p className="product-height"><span>სიმაღლე:</span> {heightInCentimeters(item.height??'')}</p>}</>}<div className="product-bottom"><Price price={item.price} salePrice={item.sale_price} from={itemVariants(item).length>1}/><span className="view">ნახვა <DirectionIcon/></span></div></div></a><GardenAddButton item={item} furniture={furniture} compact/></div>}
export function FurnitureCard({item,priority}:{item:Item;priority?:'high'|'eager'}){return <ProductCard item={item} furniture priority={priority}/>}
export function ServiceCard({service:s}:{service:Service}){return <a href={'/services/'+s.slug} className="service-card"><ResponsiveImage src={s.image_url} alt={s.title} loading="lazy"/><div><h3>{s.title}</h3><p>{s.description}</p><span className="service-view">ნახვა <DirectionIcon/></span></div></a>}
/** The one Google map used by the home contact block, /contact and /location, with the green route bar under it. */
export function LocationMap({settings:s}:{settings:Settings}){
 // Only Google's own embed address goes into the frame.
 const embed=/^https:\/\/(www\.)?google\.com\/maps\/embed\?/.test(s.google_maps_embed_url)||/^https:\/\/maps\.google\.com\/maps\?/.test(s.google_maps_embed_url)?s.google_maps_embed_url:'';
 return <div className="location-map-panel"><div className="map">
  {embed?<iframe title="Lbloom ლოკაცია Google Maps-ზე" src={embed} loading="lazy" referrerPolicy="no-referrer-when-downgrade" allowFullScreen/>:<div className="map-empty"><MapPin size={36}/><h3>გვეწვიეთ საბაღე ცენტრში</h3><p>ზუსტი მისამართი დააზუსტეთ ტელეფონით.</p><a href={phoneHref(s.phone)}>{s.phone}</a></div>}
 </div>{s.google_maps_url?<a className="button location-route" href={s.google_maps_url} target="_blank" rel="noopener noreferrer"><MapPin size={18}/>მარშრუტის გახსნა<DirectionIcon/></a>:<p className="muted">ზუსტი ლოკაცია მალე დაემატება.</p>}</div>;
}
/** Contact block (icon rows, social buttons, map). Home and /location show it with a section heading;
 * /contact (variant "page") has its own H1 above it and adds the delivery row. */
export function LocationSection({settings:s,title="ლოკაცია",headingLevel=2,variant='section'}:{settings:Settings;title?:string;headingLevel?:1|2;variant?:'section'|'page'}){
 const page=variant==='page';
 const grid=<div className="location-grid">
   <div className="location-copy"><span className="location-kicker">გვეწვიეთ ან მოგვწერეთ</span><h2 className="location-brand">LBLOOM საბაღე ცენტრი</h2>
    <div className="location-info">
     <p className="contact-row"><span className="contact-icon"><MapPin/></span><span><small>მისამართი</small><strong>{s.address}</strong></span></p>
     <a className="contact-row" href={phoneHref(s.phone)}><span className="contact-icon"><Phone/></span><span><small>დაგვირეკეთ</small><strong>{s.phone}</strong></span></a>
     <p className="contact-row"><span className="contact-icon"><Clock/></span><span><small>სამუშაო საათები</small><strong>{page?'ყოველდღე ':''}{s.working_hours}</strong></span></p>
     {page&&<p className="contact-row"><span className="contact-icon"><Truck/></span><span><small>მიტანა</small><strong>Yandex ტაქსით, ღირებულებას იხდის მყიდველი</strong></span></p>}
    </div>
    <SocialLinks settings={s}/><div className="location-messaging">
     {s.whatsapp_url&&<a className="social-whatsapp" href={s.whatsapp_url} target="_blank" rel="noopener noreferrer"><WhatsAppIcon/><span>WhatsApp</span></a>}
     {s.messenger_url&&<a className="social-messenger" href={s.messenger_url} target="_blank" rel="noopener noreferrer"><MessengerIcon/><span>Messenger</span></a>}
    </div>
   </div>
   <LocationMap settings={s}/>
  </div>;
 if(page)return <div className="location-section location-page">{grid}</div>;
 return <section className="location-section" id="location"><div className="container"><SectionHeader title={title} level={headingLevel}/>{grid}</div></section>;
}
export function Gallery({item}:{item:Item}){return <ProductGallery item={item}/>;}
function SizePicker({item,size,onChange}:{item:Item;size:string;onChange:(size:string)=>void}){return <fieldset className="product-sizes"><legend>აირჩიეთ ზომა</legend><div className="product-size-options">{itemVariants(item).map(v=><button key={v.size} type="button" aria-pressed={v.size===size} className={v.size===size?'is-active':''} onClick={()=>onChange(v.size)}><strong>{v.size}</strong><Price price={v.price} salePrice={v.sale_price}/></button>)}</div></fieldset>}
export function ProductDetail({item,settings:s,furniture=false,related=[]}:{item:Item;settings:Settings;furniture?:boolean;related?:Item[]}){
 const variants=itemVariants(item);
 const [size,setSize]=useState(()=>(cheapestVariant(variants)??variants[0])?.size??'');
 const chosen=variants.find(v=>v.size===size)??null;
 const price=chosen?chosen.price:item.price;const sale=chosen?chosen.sale_price:item.sale_price;
 const wa=s.whatsapp_url+'?text='+encodeURIComponent('გამარჯობა, მაინტერესებს '+item.name+(chosen?' ('+chosen.size+')':'')+'.');
 return <Shell settings={s}><div className="container detail product-detail"><div className="breadcrumbs"><a href="/">მთავარი</a><span>/</span><a href={furniture?'/furniture':'/plants'}>{furniture?'ეზოს ავეჯი':'მცენარეები'}</a><span>/</span>{item.name}</div><div className="detail-grid"><Gallery item={item}/><div className="detail-copy"><span className="eyebrow">{furniture?'ეზოს ავეჯი':'მცენარეები'}</span><h1>{item.name}</h1>{!furniture&&hasText(item.latin_name)&&<p className="latin-name" lang="la">{item.latin_name}</p>}{!furniture&&<PlantCareChips care={item}/>}<div className="detail-price"><Price price={price} salePrice={sale}/>{hasDiscount(price,sale)&&<span className="detail-sale-label"><Flame size={15} aria-hidden="true"/>ფასდაკლება</span>}</div>{chosen&&<SizePicker item={item} size={chosen.size} onChange={setSize}/>}<dl className="product-specs">{!chosen&&<div><dt>{furniture?'კომპლექტაცია / ზომა':'სიმაღლე'}</dt><dd>{furniture?item.dimensions_or_set_details:heightInCentimeters(item.height??'')}</dd></div>}<div><dt>მარაგის სტატუსი</dt><dd className="detail-stock">{item.is_in_stock?'მარაგშია':'ხელმისაწვდომობა დააზუსტეთ'}</dd></div></dl><div className="detail-description"><h2>პროდუქტის შესახებ</h2><p>{item.description}</p></div><div className="detail-inquiry"><GardenAddButton item={item} furniture={furniture} size={chosen?.size}/><span>დაგვიკავშირდით პროდუქტის შესაკვეთად</span><div className="contact-actions">{s.whatsapp_url&&<Button href={wa}><WhatsAppIcon/>WhatsApp</Button>}{s.messenger_url&&<Button href={s.messenger_url} secondary><MessengerIcon/>Messenger</Button>}</div></div></div></div>{furniture?<FurnitureDetailsSection details={item}/>:<PlantCareSection care={item}/>}{related.length>0&&<section className="related-products" aria-label="მსგავსი პროდუქტები"><SectionHeader title="მსგავსი პროდუქტები"/><HomeProducts items={related} furniture={furniture}/></section>}</div></Shell>}

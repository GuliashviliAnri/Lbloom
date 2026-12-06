"use client";

import {useState} from 'react';
import {Flame} from 'lucide-react';
import type {Item,Settings} from '@/lib/types';
import {itemVariants,cheapestVariant} from '@/lib/variants';
import {hasDiscount} from '@/lib/pricing';
import {hasText} from '@/lib/plant-care';
import {heightInCentimeters} from '@/lib/measurements';
import {GardenAddButton} from './garden-list';
import {PlantCareChips,PlantCareSection,FurnitureDetailsSection} from './plant-care';
import {WhatsAppIcon,MessengerIcon} from './contact-icons';
import ProductGallery from './product-gallery';
import HomeProducts from './home-products';
import Price from './price';
import {Button,SectionHeader} from './site-ui';

export function Gallery({item}:{item:Item}){return <ProductGallery item={item}/>;}

function SizePicker({item,size,onChange}:{item:Item;size:string;onChange:(size:string)=>void}){return <fieldset className="product-sizes"><legend>აირჩიეთ ზომა</legend><div className="product-size-options">{itemVariants(item).map(v=><button key={v.size} type="button" aria-pressed={v.size===size} className={v.size===size?'is-active':''} onClick={()=>onChange(v.size)}><strong>{v.size}</strong><Price price={v.price} salePrice={v.sale_price}/></button>)}</div></fieldset>}

export function ProductDetail({item,settings:s,furniture=false,related=[]}:{item:Item;settings:Settings;furniture?:boolean;related?:Item[]}){
 const variants=itemVariants(item);
 const [size,setSize]=useState(()=>(cheapestVariant(variants)??variants[0])?.size??'');
 const chosen=variants.find(v=>v.size===size)??null;
 const price=chosen?chosen.price:item.price;const sale=chosen?chosen.sale_price:item.sale_price;
 const wa=s.whatsapp_url+'?text='+encodeURIComponent('გამარჯობა, მაინტერესებს '+item.name+(chosen?' ('+chosen.size+')':'')+'.');
 return <><div className="container detail product-detail"><div className="breadcrumbs"><a href="/">მთავარი</a><span>/</span><a href={furniture?'/furniture':'/plants'}>{furniture?'ეზოს ავეჯი':'მცენარეები'}</a><span>/</span>{item.name}</div><div className="detail-grid"><Gallery item={item}/><div className="detail-copy"><span className="eyebrow">{furniture?'ეზოს ავეჯი':'მცენარეები'}</span><h1>{item.name}</h1>{!furniture&&hasText(item.latin_name)&&<p className="latin-name" lang="la">{item.latin_name}</p>}{!furniture&&<PlantCareChips care={item}/>}<div className="detail-price"><Price price={price} salePrice={sale}/>{hasDiscount(price,sale)&&<span className="detail-sale-label"><Flame size={15} aria-hidden="true"/>ფასდაკლება</span>}</div>{chosen&&<SizePicker item={item} size={chosen.size} onChange={setSize}/>}<dl className="product-specs">{!chosen&&<div><dt>{furniture?'კომპლექტაცია / ზომა':'სიმაღლე'}</dt><dd>{furniture?item.dimensions_or_set_details:heightInCentimeters(item.height??'')}</dd></div>}<div><dt>მარაგის სტატუსი</dt><dd className="detail-stock">{item.is_in_stock?'მარაგშია':'ხელმისაწვდომობა დააზუსტეთ'}</dd></div></dl><div className="detail-description"><h2>პროდუქტის შესახებ</h2><p>{item.description}</p></div><div className="detail-inquiry"><GardenAddButton item={item} furniture={furniture} size={chosen?.size}/><span>დაგვიკავშირდით პროდუქტის შესაკვეთად</span><div className="contact-actions">{s.whatsapp_url&&<Button href={wa}><WhatsAppIcon/>WhatsApp</Button>}{s.messenger_url&&<Button href={s.messenger_url} secondary><MessengerIcon/>Messenger</Button>}</div></div></div></div>{furniture?<FurnitureDetailsSection details={item}/>:<PlantCareSection care={item}/>}{related.length>0&&<section className="related-products" aria-label="მსგავსი პროდუქტები"><SectionHeader title="მსგავსი პროდუქტები"/><HomeProducts items={related} furniture={furniture}/></section>}</div></>}

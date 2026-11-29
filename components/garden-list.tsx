'use client';
import {useEffect,useState} from 'react';
import {Check,Leaf,Plus,Search,ShoppingBag,Sprout,Armchair,ArrowUpRight} from 'lucide-react';
import type {Item,Settings} from '@/lib/types';
import {type GardenProduct,type GardenKind} from '@/lib/garden-list';
import YardPlanner from './yard-planner';
import {useGarden,addToGarden as add} from './garden-store';
import SizePicker from './size-picker';
export {useGarden};
import ResponsiveImage from './responsive-image';
import Price from './price';
import {itemVariants} from '@/lib/variants';
export function GardenListLink(){const list=useGarden();return <a href="/my-garden" className="my-garden-button" aria-label={'ჩემი ეზო: '+list.length+' პროდუქტი'}><ShoppingBag size={18} aria-hidden="true"/><span className="my-garden-button-text">ჩემი ეზო</span><b>{list.length}</b></a>}
export function GardenAddButton({item,furniture=false,compact=false,size}:{item:Item;furniture?:boolean;compact?:boolean;size?:string}){const entries=useGarden();const kind=furniture?'furniture':'plant';const sized=itemVariants(item).length>0;const saved=entries.some(e=>e.id===item.id&&e.kind===kind&&(!sized||!size||e.size===size));
 // A product with several sizes: the size is chosen in a small window on the card.
 if(sized&&!size)return <SizePicker item={item} furniture={furniture} compact={compact}/>;
 const label=saved?'ჩემი ეზოს სიაშია':'ჩემს ეზოში დამატება';const className='garden-add-button'+(compact?' is-compact':'')+(saved?' is-saved':'');return saved?<a className={className} href="/my-garden" title={label} aria-label={label+': '+item.name}><Check size={compact?18:19}/>{!compact&&<span>ჩემი ეზოს სიაშია</span>}</a>:<button type="button" className={className} disabled={entries.length>=100} title={label} aria-label={label+': '+item.name} onClick={()=>add(item,kind,size)}><Plus size={compact?18:19}/>{!compact&&<span>ჩემს ეზოში დამატება</span>}</button>}
export function GardenListBanner(){return <a className="garden-home-banner" href="/my-garden"><span className="garden-banner-icon"><Sprout size={29}/></span><span><small>შენი სივრცე · შენი არჩევანი</small><strong>შეაგროვე შენი ეზოს იდეები ერთ სიაში</strong><span>მცენარეები, ავეჯი და ყველაფერი, რაც შენს ეზოს უხდება.</span></span><span className="garden-banner-cta">ჩემი ეზოს სია<ArrowUpRight size={19}/></span></a>}
export default function GardenList({products,settings}:{products:GardenProduct[];settings:Settings}){
 const [tab,setTab]=useState<'all'|GardenKind>('all');const [query,setQuery]=useState('');const [limit,setLimit]=useState(8);
 // The list name and note fields were removed; clear what older visits left in this browser.
 useEffect(()=>{try{localStorage.removeItem('lbloom-garden-title');localStorage.removeItem('lbloom-garden-note')}catch{}},[]);
 const matching=products.filter(p=>(tab==='all'||p.kind===tab)&&p.item.name.toLocaleLowerCase('ka-GE').includes(query.trim().toLocaleLowerCase('ka-GE')));
 return <section className="container garden-page">
  <nav className="breadcrumbs" aria-label="გვერდის მდებარეობა"><a href="/">მთავარი</a><span>/</span><span>ჩემი ეზოს სია</span></nav>
  <div className="garden-page-heading"><div><span className="garden-kicker"><Leaf size={15}/>პატარა იდეიდან ლამაზ ეზომდე</span><h1>ჩემი ეზოს სია<span>.</span></h1><p>შეაგროვე რაც მოგწონს. ჩვენ ერთად დავაზუსტებთ დანარჩენს.</p></div><div className="garden-heading-mark" aria-hidden="true"><Sprout size={64} strokeWidth={1}/></div></div>
  <YardPlanner products={products} settings={settings}/>
  <section id="garden-catalog" className="garden-catalog"><div className="garden-catalog-heading"><div><span className="garden-kicker">მეტი იდეა შენი ეზოსთვის</span><h2>რას დაამატებ?</h2></div><label className="garden-search"><Search size={17}/><input type="search" value={query} placeholder="მოძებნე პროდუქტი" aria-label="სიისთვის პროდუქტის ძიება" onChange={e=>{setQuery(e.target.value);setLimit(8)}}/></label></div><div className="garden-tabs" role="group" aria-label="პროდუქტის ტიპი">{([{id:'all',name:'ყველა',Icon:ShoppingBag},{id:'plant',name:'მცენარეები',Icon:Sprout},{id:'furniture',name:'ეზოს ავეჯი',Icon:Armchair}] as const).map(t=><button key={t.id} type="button" aria-pressed={tab===t.id} className={tab===t.id?'is-active':''} onClick={()=>{setTab(t.id);setLimit(8)}}><t.Icon size={16}/>{t.name}</button>)}</div><div className="garden-picker-grid">{matching.slice(0,limit).map(p=><article className="garden-picker-card" key={p.kind+':'+p.item.id}><a href={'/'+(p.kind==='plant'?'plants':'furniture')+'/'+p.item.slug} className="garden-picker-image"><ResponsiveImage src={p.item.image_url} alt={p.item.name} sizes="(max-width:600px) 45vw, (max-width:1000px) 30vw, 300px"/></a><div className="garden-picker-copy"><span>{p.kind==='plant'?'მცენარე':'ეზოს ავეჯი'}</span><a href={'/'+(p.kind==='plant'?'plants':'furniture')+'/'+p.item.slug}><h3>{p.item.name}</h3></a><Price price={p.item.price} salePrice={p.item.sale_price} from={itemVariants(p.item).length>1}/></div><GardenAddButton item={p.item} furniture={p.kind==='furniture'} compact/></article>)}</div>{matching.length===0&&<p className="garden-no-results">პროდუქტი ვერ მოიძებნა. სცადე სხვა სიტყვა.</p>}{matching.length>limit&&<button type="button" className="garden-load-more" onClick={()=>setLimit(v=>v+8)}>მეტი პროდუქტის ნახვა<Plus size={16}/></button>}</section>
 </section>;
}

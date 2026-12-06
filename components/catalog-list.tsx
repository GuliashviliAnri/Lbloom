"use client";
import {useEffect,useId,useRef,useState} from 'react';
import {Search,X,SlidersHorizontal} from 'lucide-react';
import type {Item,Category} from '@/lib/types';
import {filterPlants,filterFurniture} from '@/lib/catalog-filter';
import {plantFilterGroups,resolvePlantGroup} from '@/lib/plant-groups';
import {furnitureFilterCategories,resolveFurnitureCategory} from '@/lib/furniture-categories';
import {ProductCard,FurnitureCard} from './product-card';
function prices(item: Item) {
 const values = [item, ...(item.variants ?? [])]
   .map(v => v.sale_price != null && v.price != null && v.sale_price < v.price
     ? v.sale_price : v.price)
   .filter((v): v is number => typeof v === 'number' && Number.isFinite(v));
 return values;
}

function heightValues(item: Item) {
 const values = (item.variants ?? []).map(v => v.size);
 if (item.height) values.push(item.height);
 return values.flatMap(value => {
   const nums = value.match(/\d+(?:[.,]\d+)?/g) ?? [];
   const factor = /სმ|cm/i.test(value) ? 1 : /მ|\bm\b/i.test(value) ? 100 : 1;
   return nums.map(n => Number(n.replace(',', '.')) * factor);
 });
}

export default function CatalogList({items,categories=[],furniture=false}:{items:Item[];categories?:Category[];furniture?:boolean}) {
 // The page is prerendered without query strings, so the server HTML always holds the full list
 // and URL filters (?category=, ?q=) are applied after hydration.
 const [category,setCategory]=useState('all');
 const [search,setSearch]=useState('');
 const limit=Math.max(50,Math.ceil(Math.max(0,...items.flatMap(prices))/50)*50);
 const [maxPrice,setMaxPrice]=useState(limit);
 const [materials,setMaterials]=useState<string[]>([]);
 const [lights,setLights]=useState<string[]>([]);
 const [heights,setHeights]=useState<string[]>([]);
 const [filtersOpen,setFiltersOpen]=useState(false);
 const materialOptions=Array.from(new Set(
   items.map(item=>item.material?.trim()).filter((v):v is string=>!!v)
 ));
 const toggle=(values:string[],value:string)=>values.includes(value)
   ?values.filter(v=>v!==value):[...values,value];

 const [urlRead,setUrlRead]=useState(false);
 const searchId=useId();const summary=useRef<HTMLDivElement>(null);
 useEffect(()=>{
  const query=new URLSearchParams(window.location.search);
  const initial=query.get('category');
  setCategory(furniture?resolveFurnitureCategory(initial,categories):resolvePlantGroup(initial,categories));
  setSearch(query.get('q')??'');
  setUrlRead(true);
 },[]);
 useEffect(()=>{
  if(!urlRead)return;
  const url=new URL(window.location.href);
  const values={category:category==='all'?'':category,q:search.trim()};
  url.searchParams.delete('sort');
  url.searchParams.delete('stock');
  for(const [key,value] of Object.entries(values)){if(value)url.searchParams.set(key,value);else url.searchParams.delete(key)}
  if(url.toString()!==window.location.href)window.history.replaceState(window.history.state,'',url);
 },[category,search,furniture,urlRead]);
 const groups=furniture?furnitureFilterCategories(items,categories):plantFilterGroups(items,categories);
 const allLabel=furniture?'ყველა ეზოს ავეჯი':'ყველა მცენარე';
 const selected=groups.find(c=>c.slug===category);
 const baseList=furniture?filterFurniture(items,{category,search},categories):filterPlants(items,categories,{category,search});
 const list=baseList.filter(item=>{
  if(maxPrice<limit && !prices(item).some(price=>price<=maxPrice))return false;
  if(furniture && materials.length &&
     !materials.includes(item.material?.trim()??''))return false;
  if(!furniture && lights.length &&
     !item.light?.some(value=>lights.includes(value)))return false;
  if(!furniture && heights.length){
   const sizes=heightValues(item);
   if(!sizes.length)return false;
   const low=Math.min(...sizes),high=Math.max(...sizes);
   if(!heights.some(value=>
     value==='small'?low<=50:
     value==='medium'?high>50&&low<=100:
     value==='large'?high>100&&low<=200:
     high>200))return false;
  }
  return true;
 });
 const filtered=category!=='all'||search.trim()!==''||
  maxPrice<limit||materials.length>0||lights.length>0||heights.length>0;
 const reset=()=>{
  setCategory('all');setSearch('');setMaxPrice(limit);
  setMaterials([]);setLights([]);setHeights([]);
 };
 return <div className={'plant-catalog refined-catalog'+(furniture?' furniture-catalog':'')}>
  <aside className="plant-filters refined-filters">
   <button className="mobile-filter-toggle" type="button"
    aria-expanded={filtersOpen}
    onClick={()=>setFiltersOpen(!filtersOpen)}>
    <SlidersHorizontal size={19}/>ფილტრები
    <span>{filtersOpen?'−':'+'}</span>
   </button>
   <div className={'filter-panel'+(filtersOpen?' is-open':'')}>
    <h2>ფილტრები</h2>
    <fieldset className="filter-group">
     <legend>ფასი (₾)</legend>
     <input className="price-range" type="range"
      aria-label="მაქსიმალური ფასი"
      min={0} max={limit} step={1} value={maxPrice}
      onChange={e=>setMaxPrice(Number(e.target.value))}/>
     <div className="filter-price-labels">
      <span>0 ₾</span><strong>{maxPrice} ₾</strong>
     </div>
    </fieldset>
    <fieldset className="filter-group">
     <legend>კატეგორიები</legend>
     {[{slug:'all',name:allLabel,count:items.length},...groups].map(c=>
      <label className="round-filter" key={c.slug}>
       <input type="radio" name={searchId+'category'}
        checked={category===c.slug}
        onChange={()=>setCategory(c.slug)}/>
       <span>{c.name}</span><small>{c.count}</small>
      </label>
     )}
    </fieldset>
    {furniture?<fieldset className="filter-group">
     <legend>მასალა</legend>
     {materialOptions.map(m=>
      <label className="round-filter" key={m}>
       <input type="checkbox" checked={materials.includes(m)}
        onChange={()=>setMaterials(toggle(materials,m))}/>
       <span>{m}</span>
      </label>
     )}
     {!materialOptions.length&&
      <p className="muted">მასალები მალე დაემატება.</p>}
    </fieldset>:<>
     <fieldset className="filter-group">
      <legend>სიმაღლე</legend>
      {[['small','50 სმ-მდე'],['medium','50–100 სმ'],
        ['large','100–200 სმ'],['tall','200 სმ-ზე მეტი']].map(([v,t])=>
       <label className="round-filter" key={v}>
        <input type="checkbox" checked={heights.includes(v)}
         onChange={()=>setHeights(toggle(heights,v))}/>
        <span>{t}</span>
       </label>
      )}
     </fieldset>
     <fieldset className="filter-group">
      <legend>მზის მოთხოვნა</legend>
      {[['sun','მზე'],['part_shade','ნახევარჩრდილი'],
        ['shade','ჩრდილი']].map(([v,t])=>
       <label className="round-filter" key={v}>
        <input type="checkbox" checked={lights.includes(v)}
         onChange={()=>setLights(toggle(lights,v))}/>
        <span>{t}</span>
       </label>
      )}
     </fieldset>
    </>}
    <button type="button" className="filter-reset" onClick={reset}>
     ფილტრების გასუფთავება
    </button>
    <button type="button" className="filter-done button"
     onClick={()=>setFiltersOpen(false)}>
     შედეგების ნახვა
    </button>
   </div>
  </aside>
  <div className="plant-results">
   <form className="catalog-toolbar catalog-search" role="search" onSubmit={e=>{e.preventDefault();summary.current?.focus()}}>
    <label className="sr-only" htmlFor={searchId}>{furniture?'ეზოს ავეჯის ძიება':'მცენარის ძიება'}</label>
    <div className="search-pill">
     <Search className="search-pill-icon" size={21} aria-hidden="true"/>
     <input id={searchId} type="search" enterKeyHint="search" autoComplete="off" value={search} onChange={e=>setSearch(e.target.value)} placeholder={furniture?'რომელ ავეჯს ეძებ?':'რომელ მცენარეს ეძებ?'}/>
     {search&&<button type="button" className="search-clear" onClick={()=>setSearch('')} aria-label="ძიების გასუფთავება"><X size={18}/></button>}
     <button type="submit" className="search-submit">ძიება</button>
    </div>
   </form>
   <div className="catalog-summary" ref={summary} tabIndex={-1}><p aria-live="polite"><strong>{selected?.name??allLabel}</strong><span>{list.length} {furniture?'პროდუქტი':'მცენარე'}</span></p>{filtered&&<button type="button" onClick={reset}><X size={15}/>გასუფთავება</button>}</div>
   {list.length?<div className="product-grid catalog-products">{list.map((item,i)=>{const priority=i===0?'high':i<4?'eager':undefined;return furniture?<FurnitureCard key={item.id} item={item} priority={priority}/>:<ProductCard key={item.id} item={item} priority={priority}/>})}</div>:<div className="catalog-empty"><Search size={26} aria-hidden="true"/><h3>{search.trim()?(furniture?'ეზოს ავეჯი ვერ მოიძებნა':'მცენარე ვერ მოიძებნა'):'ამ არჩევანით პროდუქტები არ მოიძებნა'}</h3><p>{search.trim()?'სცადე სხვა სახელი ან შეცვალე ფილტრები.':'აირჩიე სხვა კატეგორია ან გაასუფთავე ფილტრები.'}</p><button type="button" className="button" onClick={reset}>ფილტრების გასუფთავება</button><div className="empty-suggestions"><span>ან დაათვალიერე სხვა კატეგორია</span><div>{groups.filter(group=>group.count>0&&group.slug!==category).slice(0,3).map(group=><button type="button" key={group.slug} onClick={()=>{setSearch('');setCategory(group.slug)}}>{group.name}<small>{group.count}</small></button>)}<a href={furniture?'/plants':'/furniture'}>{furniture?'მცენარეების ნახვა':'ეზოს ავეჯის ნახვა'}</a></div></div></div>}
  </div>
 </div>;
}

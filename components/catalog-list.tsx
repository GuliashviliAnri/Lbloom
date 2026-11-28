"use client";
import {useEffect,useId,useRef,useState} from 'react';
import {Search,X} from 'lucide-react';
import type {Item,Category} from '@/lib/types';
import {filterPlants,filterFurniture} from '@/lib/catalog-filter';
import {plantFilterGroups,resolvePlantGroup} from '@/lib/plant-groups';
import {furnitureFilterCategories,resolveFurnitureCategory} from '@/lib/furniture-categories';
import {ProductCard,FurnitureCard} from './site';
// "ხშირად ეძებენ" chips: each one fills the search field.
const popularSearches={plants:['ნაძვი','თუია','ჩრდილის მცენარე','მარადმწვანე'],furniture:['სკამი','მაგიდა','საქანელა']};
export default function CatalogList({items,categories=[],furniture=false}:{items:Item[];categories?:Category[];furniture?:boolean}) {
 // The page is prerendered without query strings, so the server HTML always holds the full list
 // and URL filters (?category=, ?q=) are applied after hydration.
 const [category,setCategory]=useState('all');
 const [search,setSearch]=useState('');
 const [urlRead,setUrlRead]=useState(false);
 const searchId=useId();const suggestionsId=useId();const summary=useRef<HTMLDivElement>(null);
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
 const list=furniture?filterFurniture(items,{category,search},categories):filterPlants(items,categories,{category,search});
 const filtered=category!=='all'||search.trim()!=='';
 const reset=()=>{setCategory('all');setSearch('')};
 return <div className={'plant-catalog'+(furniture?' furniture-catalog':'')}>
  <aside className="plant-filters" aria-label={furniture?'ეზოს ავეჯის ფილტრები':'მცენარეების ფილტრები'}>
   <div className="filter-heading"><h2>კატეგორიები</h2><span>{groups.length}</span></div>
   <div className="desktop-categories">
    <button type="button" className="category-option" aria-pressed={category==='all'} onClick={()=>setCategory('all')}><span>{allLabel}</span><small>{items.length}</small></button>
    {groups.map(c=><button type="button" className="category-option" key={c.slug} aria-pressed={category===c.slug} onClick={()=>setCategory(c.slug)}><span>{c.name}</span><small>{c.count}</small></button>)}
   </div>
   <label className="mobile-category">კატეგორია<select value={category} onChange={e=>setCategory(e.target.value)}><option value="all">{allLabel} ({items.length})</option>{groups.map(c=><option key={c.slug} value={c.slug}>{c.name} ({c.count})</option>)}</select></label>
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
    <div className="search-suggestions"><span id={suggestionsId}>ხშირად ეძებენ:</span><ul aria-labelledby={suggestionsId}>{popularSearches[furniture?'furniture':'plants'].map(term=><li key={term}><button type="button" aria-pressed={search.trim()===term} onClick={()=>setSearch(term)}>{term}</button></li>)}</ul></div>
   </form>
   <div className="catalog-summary" ref={summary} tabIndex={-1}><p aria-live="polite"><strong>{selected?.name??allLabel}</strong><span>{list.length} {furniture?'პროდუქტი':'მცენარე'}</span></p>{filtered&&<button type="button" onClick={reset}><X size={15}/>გასუფთავება</button>}</div>
   {list.length?<div className="product-grid catalog-products">{list.map((item,i)=>{const priority=i===0?'high':i<4?'eager':undefined;return furniture?<FurnitureCard key={item.id} item={item} priority={priority}/>:<ProductCard key={item.id} item={item} priority={priority}/>})}</div>:<div className="catalog-empty"><Search size={26} aria-hidden="true"/><h3>{search.trim()?(furniture?'ეზოს ავეჯი ვერ მოიძებნა':'მცენარე ვერ მოიძებნა'):'ამ არჩევანით პროდუქტები არ მოიძებნა'}</h3><p>{search.trim()?'სცადე სხვა სახელი ან შეცვალე ფილტრები.':'აირჩიე სხვა კატეგორია ან გაასუფთავე ფილტრები.'}</p><button type="button" className="button" onClick={reset}>ფილტრების გასუფთავება</button><div className="empty-suggestions"><span>ან დაათვალიერე სხვა კატეგორია</span><div>{groups.filter(group=>group.count>0&&group.slug!==category).slice(0,3).map(group=><button type="button" key={group.slug} onClick={()=>{setSearch('');setCategory(group.slug)}}>{group.name}<small>{group.count}</small></button>)}<a href={furniture?'/plants':'/furniture'}>{furniture?'მცენარეების ნახვა':'ეზოს ავეჯის ნახვა'}</a></div></div></div>}
  </div>
 </div>;
}

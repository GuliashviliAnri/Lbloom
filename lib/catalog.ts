import {unstable_cache} from 'next/cache';
import {createClient} from '@supabase/supabase-js';
import {supabaseUrl,supabasePublishableKey} from './supabase-config';
import * as seed from './data';
import {rowWithoutDashes} from './no-dashes';
import {unquoteTitle} from './story-list';
import {CATALOG_REVALIDATE_SECONDS,scopeTags,type Scope} from './catalog-tags';
import type {GardenStory,Item,Category,Service,Settings} from './types';
type Catalog={categories:Category[];products:Item[];furniture:Item[];services:Service[];settings:Settings;garden_stories:GardenStory[];connected:boolean;setupRequired?:boolean};
// Public pages share one cached copy per scope/slug; admin changes expire it via /api/revalidate.
const cachedByScope=new Map<Scope,(slug?:string)=>Promise<Catalog>>();
export function catalog(scope:Scope='all',slug?:string):Promise<Catalog>{
 let cached=cachedByScope.get(scope);
 if(!cached){
  cached=unstable_cache((s?:string)=>loadCatalog(scope,s),['catalog',scope],{tags:scopeTags(scope),revalidate:CATALOG_REVALIDATE_SECONDS});
  cachedByScope.set(scope,cached);
 }
 return cached(slug);
}
async function loadCatalog(scope:Scope,slug?:string):Promise<Catalog>{
 const home=scope==='home';
 const needs=(section:Scope)=>home||scope==='all'||scope===section;
 const skip=()=>Promise.resolve({data:[],error:null});
 const url=supabaseUrl;const key=supabasePublishableKey;
 if(!url||!key)return {...seed,connected:false};
 const db=createClient(url,key,{auth:{persistSession:false,autoRefreshToken:false,detectSessionInUrl:false}});
 function items(table:'products'|'furniture'){
  if(!needs(table==='products'?'plants':'furniture'))return skip();
  let query=db.from(table).select('*').order('sort_order',{ascending:true}).order('created_at',{ascending:false}).order('id',{ascending:false});
  if(slug)query=query.eq('slug',slug).limit(1);
  return query.returns<Item[]>();
 }
 function services(){
  if(!needs('services'))return skip();
  const query=db.from('services').select('*').order('sort_order',{ascending:true}).order('created_at',{ascending:false}).order('id',{ascending:false});
  return (slug?query.eq('slug',slug).limit(1):query).returns<Service[]>();
 }
 function stories(){
  if(!needs('stories'))return skip();
  const columns=slug||scope==='all'?'*':'id,title,slug,excerpt,image_url,is_published,sort_order,created_at';
  const query=db.from('garden_stories').select(columns).eq('is_published',true).order('sort_order',{ascending:true}).order('created_at',{ascending:false}).order('id',{ascending:false});
  return (slug?query.eq('slug',slug).limit(1):home?query.limit(4):query).returns<(Omit<GardenStory,'body'>&{body?:string})[]>();
 }
 const [c,p,f,s,t,n]=await Promise.all([
  !home&&!slug&&(needs('plants')||needs('furniture'))?db.from('categories').select('*').order('sort_order'):skip(),
  items('products'),items('furniture'),services(),
  db.from('site_settings').select('*').eq('id',1).single(),stories()
 ]);
 // Preserve setup fallback; admin changes reach public pages through tag revalidation.
 if([c,p,f,s,t,n].some(x=>x.error&&['PGRST205','42P01'].includes(x.error.code)))return {...seed,connected:false,setupRequired:true};
 if([c,p,f,s,t,n].some(x=>x.error))throw new Error('კატალოგი დროებით მიუწვდომელია.');
 const cards=(rows:Item[]|null)=>slug?rows??[]:(rows??[]).map(row=>({...row,gallery_images:[]}));
 // Text from the database is shown without long/en dashes (owner's rule), whatever was typed in the admin.
 const clean=<T,>(rows:T[])=>rows.map(rowWithoutDashes);
 const result={categories:c.data??[],products:cards(p.data),furniture:cards(f.data),services:s.data??[],settings:t.data?{...t.data,instagram_url:t.data.instagram_url||seed.settings.instagram_url}:seed.settings,garden_stories:(n.data??[]).map(row=>({...row,body:row.body??''})),connected:true};
 return {...result,categories:clean(result.categories),products:clean(result.products),furniture:clean(result.furniture),services:clean(result.services),garden_stories:clean(result.garden_stories).map(story=>({...story,title:unquoteTitle(story.title)})),settings:rowWithoutDashes(result.settings)};
}

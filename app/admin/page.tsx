"use client";
/* eslint-disable @next/next/no-html-link-for-pages -- Native links preserve navigation in the Sites runtime. */
import AdminOrders from '@/components/admin-orders';
import AdminReorderHandle from '@/components/admin-reorder-handle';
import StoryViews from '@/components/story-views';
import AdminRichText from '@/components/admin-rich-text';
import AdminGallery from '@/components/admin-gallery';
import AdminVariants,{toVariantDrafts,hasVariantRows,type VariantDraft} from '@/components/admin-variants';
import {cheapestVariant} from '@/lib/variants';
import type {Variant} from '@/lib/types';
import {automaticSlug} from '@/lib/automatic-slug';
import {noDashes} from '@/lib/no-dashes';
import {AdminPlantCare,AdminFurnitureDetails} from '@/components/admin-plant-care';
import {plantCareFields,furnitureDetailFields,cleanCareValues} from '@/lib/plant-care';
import {draftFingerprint,useAdminUnsavedChanges} from '@/components/admin-unsaved-changes';
import AdminCategoryPicker,{type AdminCategory} from '@/components/admin-category-picker';
import {HeightInput,FurnitureMeasurements} from '@/components/admin-measurements';
import {heightInCentimeters} from '@/lib/measurements';
import {prepareImage} from '@/lib/prepare-image';
import Price from '@/components/price';
import {settings as defaultSettings} from '@/lib/data';
import {defaultPlantFilters} from '@/lib/admin-categories';
import DirectionIcon from '@/components/direction-icon';
import {useEffect,useState,useCallback} from 'react';import {Sprout,Armchair,FolderTree,Shovel,Newspaper,Settings,Search,Plus,Pencil,Trash2,LogOut,ExternalLink,LoaderCircle,X,ClipboardList} from 'lucide-react';import {supabase} from '@/lib/supabase';import {refreshPublicPages} from '@/lib/admin-revalidate';import {furnitureCategories,furnitureCategory} from '@/lib/furniture-categories';
type Table='products'|'furniture'|'services'|'garden_stories'|'site_settings';type Row=Record<string,string|number|boolean|string[]|null|VariantDraft[]|Variant[]>;
const tabs:Record<Table,string>={products:'მცენარეები',furniture:'ეზოს ავეჯი',services:'სერვისები',garden_stories:'საბაღე ამბები',site_settings:'საიტის ინფორმაცია'};
const labels:Record<string,string>={excerpt:'მოკლე შესავალი',body:'ამბის სრული ტექსტი',is_published:'გამოქვეყნებულია',name:'სახელი',title:'სათაური',price:'ჩვეულებრივი ფასი (₾)',sale_price:'ფასდაკლებული ფასი (₾)',height:'სიმაღლე',description:'აღწერა',dimensions_or_set_details:'კომპლექტაცია / ზომები',image_url:'მთავარი ფოტო',body_image_url:'ფოტო სტატიის შიგნით',variants:'ზომები და ფასები',gallery_images:'დამატებითი ფოტოები',category_id:'კატეგორია',category_slug:'ეზოს ავეჯის კატეგორია',is_in_stock:'მარაგშია',hero_image_url:'მთავარი გვერდის ფოტო (ცარიელი = ნაგულისხმევი ფოტო)',includes:'რას მოიცავს (თითო პუნქტი ახალ ხაზზე)',price_label:'ფასის ხაზი',phone:'ტელეფონი',address:'მისამართი',google_maps_url:'Google Maps-ის პირდაპირი ბმული',google_maps_embed_url:'Google Maps embed ბმული',working_hours:'სამუშაო საათები',facebook_url:'Facebook ბმული',instagram_url:'Instagram ბმული',whatsapp_url:'WhatsApp ბმული',messenger_url:'Messenger ბმული'};
const fields:Record<Table,string[]>={products:['name','category_id','variants','price','sale_price','height','description','image_url','gallery_images','is_in_stock',...plantCareFields],furniture:['name','category_slug','price','sale_price','description','dimensions_or_set_details','image_url','gallery_images','is_in_stock',...furnitureDetailFields],services:['title','description','includes','price_label','image_url'],garden_stories:['title','excerpt','body','image_url','body_image_url','is_published'],site_settings:['hero_image_url','phone','address','google_maps_url','google_maps_embed_url','working_hours','facebook_url','instagram_url','whatsapp_url','messenger_url']};
const icons={products:Sprout,furniture:Armchair,services:Shovel,garden_stories:Newspaper,site_settings:Settings};
function fresh(t:Table):Row{return Object.fromEntries(fields[t].map(f=>[f,f==='show_care'?true:f.startsWith('is_')?false:['gallery_images','variants','light','planting_seasons','includes'].includes(f)?[]:f==='sort_order'?0:'']))}
// Care / furniture-detail fields have their own section instead of the generic inputs.
const sectionFields=new Set<string>([...plantCareFields,...furnitureDetailFields]);
const defaultCategories:Row[]=[...defaultPlantFilters.map((c,i)=>({...c,id:'preset:'+c.slug,kind:'plant',group_slug:c.slug,sort_order:i})),...furnitureCategories.map((c,i)=>({...c,id:'preset:'+c.slug,kind:'furniture',group_slug:'other',sort_order:i}))];
function mergeCategories(saved:Row[]):Row[]{return [...saved,...defaultCategories.filter(c=>!saved.some(r=>r.slug===c.slug))]}
export default function Admin(){const[ready,setReady]=useState(!supabase);const[authorized,setAuthorized]=useState(false);const[email,setEmail]=useState('');const[password,setPassword]=useState('');const[table,setTable]=useState<Table>('products');const[rows,setRows]=useState<Row[]>([]);const[cats,setCats]=useState<Row[]>(defaultCategories);const[draft,setDraft]=useState<Row>(fresh('products'));const[editing,setEditing]=useState(false);const[message,setMessage]=useState('');const[busy,setBusy]=useState(false);const[uploading,setUploading]=useState(false);const[deleting,setDeleting]=useState<string|null>(null);const[query,setQuery]=useState('');const[ordering,setOrdering]=useState(false);
const [ordersOpen,setOrdersOpen]=useState(false);
useEffect(()=>{if(new URLSearchParams(window.location.search).get('section')==='orders')setOrdersOpen(true)},[]);
const [baseline,setBaseline]=useState(()=>draftFingerprint(fresh('products'),fields.products));
const dirty=authorized&&editing&&draftFingerprint(draft,fields[table])!==baseline;
const working=authorized&&(busy||uploading||ordering);
const {requestLeave,warning}=useAdminUnsavedChanges(dirty,working);
useEffect(()=>{if(!supabase)return;let mounted=true;async function check(){const{data:{user}}=await supabase!.auth.getUser();if(!mounted)return;let allowed=false;if(user){const{data,error}=await supabase!.from('admins').select('user_id').eq('user_id',user.id).maybeSingle();allowed=Boolean(data&&!error)}setAuthorized(allowed);setReady(true)}void check();const{data:{subscription}}=supabase.auth.onAuthStateChange(()=>{setTimeout(()=>void check(),0)});return()=>{mounted=false;subscription.unsubscribe()}},[]);
const load=useCallback(async(t:Table)=>{
 if(!supabase)return;
 setBusy(true);setMessage('');
 try{
  const [result,c]=await Promise.all([
   supabase.from(t).select('*').order(t==='site_settings'?'id':'sort_order',{ascending:true}).order(t==='site_settings'?'id':'created_at',{ascending:false}).order('id',{ascending:false}).abortSignal(AbortSignal.timeout(12000)),
   supabase.from('categories').select('*').order('sort_order').abortSignal(AbortSignal.timeout(12000))
  ]);
  const{data,error}=result;
  if(error){setRows([]);setMessage(['PGRST205','42P01'].includes(error.code)?'ბაზის ცხრილები ჯერ არ არის შექმნილი. გაუშვით სრული SQL სკრიპტი Supabase-ში.':'მონაცემების ჩატვირთვა ვერ მოხერხდა. სცადეთ ხელახლა.');}
  else{setRows(data??[]);if(t==='site_settings'){const loaded={...defaultSettings,...data?.[0],instagram_url:data?.[0]?.instagram_url||defaultSettings.instagram_url};setDraft(loaded);setBaseline(draftFingerprint(loaded,fields.site_settings));setEditing(true)}}
  setCats(mergeCategories(c.data??[]));
  if(c.error&&['PGRST205','42P01'].includes(c.error.code))setMessage('საწყისი კატეგორიები ხელმისაწვდომია ასარჩევად. შენახვის გასააქტიურებლად გაუშვით სრული SQL სკრიპტი.');
 }catch{setMessage('კავშირი ვერ დამყარდა. განაახლეთ გვერდი და სცადეთ ხელახლა.')}
 finally{setBusy(false)}
},[])
useEffect(()=>{if(!authorized)return;const timer=setTimeout(()=>void load(table),0);return()=>clearTimeout(timer)},[authorized,table,load]);
async function login(e:React.FormEvent){e.preventDefault();if(!supabase)return;setBusy(true);const{error}=await supabase.auth.signInWithPassword({email,password});setPassword('');setMessage(error?'შესვლა ვერ მოხერხდა. გადაამოწმეთ ელფოსტა და პაროლი.':'თუ ანგარიში არ არის ადმინისტრატორად დამატებული, წვდომა შეზღუდული დარჩება.');setBusy(false)}
function switchTable(t:Table){if(t===table&&!ordersOpen)return;requestLeave(()=>{setOrdersOpen(false);setTable(t);setDraft(fresh(t));setBaseline(draftFingerprint(fresh(t),fields[t]));setEditing(false);setMessage('');setDeleting(null);setQuery('')})}
async function upload(files:FileList|null,field:string){
 if(!files||!supabase)return;const list=Array.from(files);
 if(list.some(file=>!['image/jpeg','image/png','image/webp'].includes(file.type)||file.size>8388608)){setMessage('გამოიყენეთ JPG, PNG ან WebP ფოტო, მაქსიმუმ 8 MB.');return}
 setUploading(true);setMessage('');const urls:string[]=[];
 try{
  for(const original of list){
   const file=await prepareImage(original,1600);
   const bucket='product-images';const name=crypto.randomUUID()+'.'+file.type.split('/')[1];
   const {error}=await supabase.storage.from(bucket).upload(name,file,{contentType:file.type,upsert:false});if(error)throw error;
   urls.push(supabase.storage.from(bucket).getPublicUrl(name).data.publicUrl);
  }
 }catch{setMessage('ფოტოს ატვირთვა ვერ მოხერხდა. სცადეთ ხელახლა.')}
 finally{
  if(urls.length)setDraft(d=>({...d,[field]:field==='gallery_images'?[...(Array.isArray(d[field])?d[field] as string[]:[]),...urls]:urls[0]}));
  setUploading(false);
 }
}
async function saveOrder(next:Row[],before:Row[]){
 if(!supabase)return;setOrdering(true);setMessage('');
 try{const {error}=await supabase.rpc('reorder_catalog_items',{p_table:table,p_ids:next.map(row=>String(row.id))});
  if(error){setRows(before);await load(table);setMessage(error.code==='40001'?'სიაში ახალი ცვლილებაა. სცადეთ გადაადგილება ხელახლა.':'თანმიმდევრობა ვერ შეინახა. სცადეთ ხელახლა.');}
  else{setRows(next.map((row,i)=>({...row,sort_order:i+1})));setMessage('თანმიმდევრობა შენახულია.');void refreshPublicPages(table);}
 }catch{setRows(before);setMessage('თანმიმდევრობა ვერ შეინახა. სცადეთ ხელახლა.');}finally{setOrdering(false);}
}
async function save(e:React.FormEvent){e.preventDefault();if(!supabase||uploading)return;setBusy(true);setMessage('');const payload:Row={};for(const f of fields[table])payload[f]=draft[f]??(f==='category_slug'?furnitureCategory({name:String(draft.name??'')}):'');let categoryChanged=false;if(['products','furniture','services','garden_stories'].includes(table)){payload.slug=draft.slug||automaticSlug(String(payload.name??payload.title??''));if(!draft.slug)setDraft(d=>({...d,slug:payload.slug}))}if((table==='products'&&String(payload.category_id).startsWith('preset:'))||(table==='furniture'&&cats.some(c=>c.slug===payload.category_slug&&String(c.id).startsWith('preset:')))){const chosen=cats.find(c=>table==='products'?c.id===payload.category_id:c.slug===payload.category_slug);if(chosen){const{data:resolved,error}=await supabase.from('categories').upsert({name:chosen.name,slug:chosen.slug,kind:table==='furniture'?'furniture':'plant',group_slug:chosen.group_slug,sort_order:chosen.sort_order},{onConflict:'slug',ignoreDuplicates:true}).select('id').maybeSingle();let id=resolved?.id;if(!id&&!error){const existing=await supabase.from('categories').select('id').eq('slug',chosen.slug).single();id=existing.data?.id}if(error||!id){setMessage('კატეგორიის შენახვისთვის ჯერ გაუშვით ბაზის სრული SQL სკრიპტი.');setBusy(false);return}categoryChanged=true;if(table==='products')payload.category_id=id}}if(table==='products')payload.height=heightInCentimeters(String(payload.height??''));for(const f of ['price','sale_price'])if(f in payload)payload[f]=payload[f]===''?null:Number(payload[f]);if(table==='products'){
 const sizes:Variant[]=[];
 for(const d of toVariantDrafts(payload.variants)){
  const size=d.size.trim();const price=d.price.trim()===''?null:Number(d.price);const sale=d.sale_price.trim()===''?null:Number(d.sale_price);
  const problem=!size?'მიუთითეთ ყველა ზომის დასახელება ან წაშალეთ ცარიელი ზომა.':sizes.some(v=>v.size===size)?'ზომა „'+size+'“ ორჯერაა დამატებული.':(price!==null&&(!Number.isFinite(price)||price<0))?'ზომის „'+size+'“ ფასი არასწორია.':(sale!==null&&(price===null||!Number.isFinite(sale)||sale<0||sale>=price))?'ზომის „'+size+'“ ფასდაკლებული ფასი ჩვეულებრივ ფასზე ნაკლები უნდა იყოს.':'';
  if(problem){setMessage(problem);setBusy(false);return}
  sizes.push({size,price,sale_price:sale});
 }
 payload.variants=sizes;
 if(sizes.length)payload.height='';
 // Cards, sorting and search engines read the product price, so it follows the cheapest size.
 if(sizes.length){const cheapest=cheapestVariant(sizes);payload.price=cheapest?cheapest.price:null;payload.sale_price=cheapest?cheapest.sale_price:null;}
 if(!sizes.length&&!rows.some(r=>Object.prototype.hasOwnProperty.call(r,'variants')))delete payload.variants;
}
// Before the hero-photo migration runs, an empty value is simply not sent.
if(table==='site_settings'&&!payload.hero_image_url&&!rows.some(r=>Object.prototype.hasOwnProperty.call(r,'hero_image_url')))delete payload.hero_image_url;if(table==='garden_stories'&&!payload.body_image_url&&!rows.some(r=>Object.prototype.hasOwnProperty.call(r,'body_image_url')))delete payload.body_image_url;if(table==='products'||table==='furniture'){
 if(payload.sale_price!==null&&(payload.price===null||!Number.isFinite(Number(payload.sale_price))||Number(payload.sale_price)<0||Number(payload.sale_price)>=Number(payload.price))){setMessage('ფასდაკლებული ფასი ჩვეულებრივ ფასზე ნაკლები უნდა იყოს. ფასდაკლების გასაუქმებლად დატოვეთ ველი ცარიელი.');setBusy(false);return}
 if(payload.sale_price===null&&!rows.some(r=>Object.prototype.hasOwnProperty.call(r,'sale_price')))delete payload.sale_price;
}if(table==='services'){
 // "რას მოიცავს": one item per line; empty lines dropped; same limits as the database checks.
 const items=(Array.isArray(draft.includes)?draft.includes as string[]:String(draft.includes??'').split('\n')).map(item=>String(item).trim()).filter(Boolean);
 if(items.length>8||items.some(item=>item.length>80)){setMessage('„რას მოიცავს“: მაქსიმუმ 8 პუნქტი, თითო 80 სიმბოლომდე.');setBusy(false);return}
 const priceLabel=String(draft.price_label??'').trim();if(priceLabel.length>60){setMessage('ფასის ხაზი: მაქსიმუმ 60 სიმბოლო.');setBusy(false);return}
 payload.includes=items.length?items:null;payload.price_label=priceLabel||null;
}if(table==='products'||table==='furniture'){
 // Care and furniture details: clean values, known options only, numbers in range (the database checks again).
 const cleaned=cleanCareValues(table==='products'?plantCareFields:furnitureDetailFields,draft);
 if('error' in cleaned){setMessage(cleaned.error);setBusy(false);return}
 Object.assign(payload,cleaned.values);
}
// No long/en dashes are saved: ranges get "-", names and titles ": ", other text ", ".
for(const [key,value] of Object.entries(payload)){if(typeof value==='string')payload[key]=noDashes(value,key==='name'||key==='title');else if(Array.isArray(value)&&value.every(item=>typeof item==='string'))payload[key]=(value as string[]).map(item=>noDashes(item));}
if(Array.isArray(payload.variants))payload.variants=(payload.variants as Variant[]).map(v=>({...v,size:noDashes(v.size)}));
const result=table==='site_settings'?await supabase.from(table).upsert({...payload,id:1}):draft.id?await supabase.from(table).update(payload).eq('id',draft.id):await supabase.from(table).insert(payload);if(result.error){setMessage(result.error.code==='23514'?'ერთ-ერთი მნიშვნელობა დაუშვებელია (მაგ. ძალიან გრძელი ტექსტი ან არასწორი რიცხვი). გადაამოწმეთ ველები.':result.error.code==='PGRST204'&&('latin_name' in payload||'material' in payload)?'მოვლის / დეტალების ველების შესანახად ჯერ გაუშვით ახალი მიგრაცია Supabase-ში.':result.error.code==='PGRST204'&&('variants' in payload||'body_image_url' in payload)?'ახალი ველების (ზომები / სტატიის ფოტო) შესანახად ერთხელ გაუშვით განახლებული SQL სკრიპტი Supabase-ის SQL Editor-ში.':result.error.code==='PGRST204'&&'sale_price' in payload?'ფასდაკლების შესანახად გაუშვით ფასდაკლებების SQL ფაილი Supabase-ის SQL Editor-ში.':result.error.code==='23505'?'ჩანაწერი ამ სახელით უკვე არსებობს. სცადეთ ხელახლა.':'შენახვა ვერ მოხერხდა. გადაამოწმეთ ველები და კავშირი.');setBusy(false);return}setBaseline(draftFingerprint({...draft,...payload},fields[table]));await refreshPublicPages(table,...(categoryChanged?['categories' as const]:[]));await load(table);if(table!=='site_settings'){setEditing(false);setDraft(fresh(table))}setMessage('ცვლილებები შენახულია.');setBusy(false)}
async function remove(id:string){if(!supabase)return;setBusy(true);const{error}=await supabase.from(table).delete().eq('id',id);if(error){setMessage('წაშლა ვერ მოხერხდა. კატეგორიის წაშლამდე მასთან დაკავშირებული პროდუქტები გადაიტანეთ.');setBusy(false)}else{setDeleting(null);await refreshPublicPages(table);await load(table);setMessage('ჩანაწერი წაშლილია.')}}
const categoryOptions:AdminCategory[]=cats.map(c=>({id:String(c.id),name:String(c.name),slug:String(c.slug),kind:String(c.kind??'plant'),group_slug:String(c.group_slug??'other')}));
async function createCategory(data:{name:string;slug:string;kind:'plant'|'furniture';group_slug:string}):Promise<AdminCategory|null>{
 if(!supabase)return null;
 setBusy(true);
 try {
 const{data:created,error}=await supabase.from('categories').insert({...data,sort_order:cats.filter(c=>(c.kind??'plant')===data.kind).length}).select('*').single();
 if(error){setMessage(error.code==='23505'?'ეს კატეგორია უკვე არსებობს. აირჩიეთ სიიდან.':'კატეგორია ვერ შეინახა. გადაამოწმეთ სრული SQL სკრიპტის გაშვება.');return null}
 setCats(c=>[...c,created]);setMessage('კატეგორია დამატებულია და არჩეულია.');void refreshPublicPages('categories');return created as AdminCategory;
 }catch{setMessage('კატეგორია ვერ შეინახა. სცადეთ ხელახლა.');return null}finally{setBusy(false)}
}
function renderField(f:string){const value=draft[f];if(f==='variants')return <AdminVariants value={value} current={{size:draft.height?heightInCentimeters(String(draft.height)):'',price:draft.price==null?'':String(draft.price),sale_price:draft.sale_price==null?'':String(draft.sale_price)}} disabled={working} onChange={rows=>setDraft(d=>({...d,variants:rows}))}/>;if(table==='products'&&['price','sale_price','height'].includes(f)&&hasVariantRows(draft.variants))return null;if(table==='garden_stories'&&f==='body')return <AdminRichText label={labels[f]} value={String(value??'')} onChange={v=>setDraft(d=>({...d,[f]:v}))}/>;if(f==='sale_price')return <label>{labels[f]}<input type="number" min="0" step="0.01" value={String(value??'')} placeholder="ფასდაკლების გარეშე" onChange={e=>setDraft(d=>({...d,sale_price:e.target.value}))}/></label>;if(f==='includes')return <label className="full">{labels[f]}<textarea rows={4} maxLength={700} value={Array.isArray(value)?(value as string[]).join('\n'):String(value??'')} placeholder={'ადგილის მიხედვით შერჩევა\nბიუჯეტის მიხედვით ვარიანტები'} onChange={e=>setDraft(d=>({...d,includes:e.target.value}))}/><span className="admin-field-hint">მაქსიმუმ 8 პუნქტი, თითო 80 სიმბოლომდე.</span></label>;if(f==='price_label')return <label>{labels[f]}<input type="text" maxLength={60} value={String(value??'')} placeholder="მაგ. უფასოდ ბაზრობაზე ან შეთანხმებით" onChange={e=>setDraft(d=>({...d,price_label:e.target.value}))}/></label>;if(f==='height')return <HeightInput value={String(value??'')} onChange={v=>setDraft(d=>({...d,height:v}))}/>;if(f==='dimensions_or_set_details')return <FurnitureMeasurements value={String(value??'')} onChange={v=>setDraft(d=>({...d,dimensions_or_set_details:v}))}/>;if(f.startsWith('is_'))return <label className="checkbox"><input type="checkbox" checked={Boolean(value)} onChange={e=>setDraft({...draft,[f]:e.target.checked})}/>{labels[f]}</label>;if(['image_url','gallery_images','body_image_url','hero_image_url'].includes(f))return <div className="full"><label>{labels[f]}<input className="admin-file-input" type="file" accept="image/jpeg,image/png,image/webp" multiple={f==='gallery_images'} onChange={e=>{void upload(e.target.files,f);e.target.value=''}} disabled={uploading}/></label>{f==='gallery_images'?<AdminGallery photos={Array.isArray(value)?value as string[]:[]} disabled={working} onChange={photos=>setDraft(d=>({...d,gallery_images:photos}))}/>:<><input aria-label={labels[f]+' ბმული'} type="text" inputMode="url" value={String(value??'')} placeholder="https://… ან /ფოტო.jpg" onChange={e=>setDraft({...draft,[f]:e.target.value})}/>{Boolean(value)&&<div className="admin-photo-preview"><img className="upload-preview" src={String(value)} alt="არჩეული ფოტო"/><button className="admin-photo-remove" type="button" aria-label={labels[f]+': ამოღება'} title="ფოტოს ამოღება" onClick={()=>setDraft(d=>({...d,[f]:''}))}><X size={18}/></button></div>}</>}</div>;if(f==='category_slug'||f==='category_id')return <AdminCategoryPicker kind={f==='category_id'?'plant':'furniture'} categories={categoryOptions} value={String(value??'')} onChange={v=>setDraft(d=>({...d,[f]:v}))} onCreate={createCategory}/>;return <label className={['description','excerpt','body','dimensions_or_set_details'].includes(f)?'full':''}>{labels[f]}{['description','excerpt','body'].includes(f)?<textarea required value={String(value??'')} onChange={e=>setDraft({...draft,[f]:e.target.value})}/>:<input type={f==='price'?'number':f.endsWith('_url')?'url':'text'} min={f==='price'?0:undefined} step={f==='price'?'0.01':undefined} required={['name','title','phone','working_hours'].includes(f)} value={String(value??'')} onChange={e=>setDraft({...draft,[f]:e.target.value})}/>}</label>}
const visibleRows=rows.filter(r=>String(r.name??r.title??'').toLocaleLowerCase('ka').includes(query.trim().toLocaleLowerCase('ka')));
const imageFields=fields[table].filter(f=>['image_url','gallery_images','body_image_url','hero_image_url'].includes(f));
const statusFields=fields[table].filter(f=>f.startsWith('is_')&&!sectionFields.has(f));
const mainFields=fields[table].filter(f=>!imageFields.includes(f)&&!statusFields.includes(f)&&!sectionFields.has(f));
function startEdit(row?:Row){const next=row??fresh(table);setDraft(next);setBaseline(draftFingerprint(next,fields[table]));setEditing(true);setMessage('');setDeleting(null);window.scrollTo({top:0,behavior:'smooth'})}
const brand=<a href="/" className="admin-brand"><img src="/logo-mark.webp" alt="LBLOOM ლოგო"/><span><strong>LBLOOM</strong><small>საბაღე ცენტრი</small></span></a>;
if(!ready)return <div className="admin admin-loading" role="status"><LoaderCircle className="admin-spinner" size={24}/>იტვირთება…</div>;
if(!supabase)return <div className="admin admin-login"><div className="admin-login-card">{brand}<h1>ადმინისტრირება</h1><p className="notice">ადმინისტრირების გასააქტიურებლად საჭიროა Supabase-ის პროექტის დაკავშირება.</p><a className="admin-site-link" href="/">საიტზე დაბრუნება</a></div></div>;
if(!authorized)return <div className="admin admin-login"><div className="admin-login-card">{brand}<div className="admin-login-heading"><span className="admin-kicker">მართვის პანელი</span><h1>მოგესალმებით</h1><p>შედით ადმინისტრატორის ანგარიშით.</p></div><form className="admin-form admin-login-form" onSubmit={login}><label>ელფოსტა<input type="email" autoComplete="username" placeholder="თქვენი ელფოსტა" required value={email} onChange={e=>setEmail(e.target.value)}/></label><label>პაროლი<input type="password" autoComplete="current-password" placeholder="თქვენი პაროლი" required value={password} onChange={e=>setPassword(e.target.value)}/></label><button className="button" disabled={busy||ordering}>{busy?<><LoaderCircle className="admin-spinner" size={18}/>მიმდინარეობს…</>:'შესვლა'}</button></form>{message&&<p className="admin-notice" role="status">{message}</p>}<a href="/" className="admin-site-link"><DirectionIcon direction="left" size={16}/>საიტზე დაბრუნება</a></div></div>;
return <div className="admin admin-workspace">{warning}
 <aside className="admin-sidebar">{brand}<span className="admin-kicker">მართვის პანელი</span><nav className="admin-tabs" aria-label="ადმინისტრირების სექციები"><button type="button" disabled={working} aria-pressed={ordersOpen} onClick={()=>requestLeave(()=>{setEditing(false);setMessage('');setOrdersOpen(true)})}><ClipboardList size={19}/><span>შეკვეთები</span></button>{Object.entries(tabs).map(([t,n])=>{const Icon=icons[t as Table];return <button key={t} type="button" disabled={working} aria-pressed={!ordersOpen&&table===t} onClick={()=>switchTable(t as Table)}><Icon size={19}/><span>{n}</span></button>})}</nav><a href="/" className="admin-site-link"><ExternalLink size={17}/>საიტის ნახვა</a></aside>
 <main className={"admin-main"+(ordersOpen?" orders-admin-main":"")}>
  <header className="admin-topbar"><span>LBLOOM · ადმინისტრირება{dirty&&<small className="admin-unsaved-indicator" role="status">შეუნახავი ცვლილებები</small>}</span><button type="button" className="admin-plain-button" onClick={()=>requestLeave(()=>void supabase!.auth.signOut())} disabled={working}><LogOut size={17}/>გასვლა</button></header>
  {ordersOpen?<AdminOrders/>:<>
  <div className="admin-page-heading"><div><span className="admin-kicker">{editing&&table!=='site_settings'?'ჩანაწერის მართვა':'კონტენტის მართვა'}</span><h1>{tabs[table]}</h1><p>{table==='site_settings'?'საკონტაქტო ინფორმაცია და სოციალური ქსელების ბმულები.':editing?(draft.id?'შეცვალეთ ჩანაწერის ინფორმაცია.':'შეავსეთ ინფორმაცია ახალი ჩანაწერისთვის.'):'დაამატეთ ახალი ჩანაწერი ან შეცვალეთ არსებული.'}</p></div>{!editing&&table!=='site_settings'&&<button className="button" disabled={busy||ordering} onClick={()=>startEdit()}><Plus size={18}/>დამატება</button>}{editing&&table!=='site_settings'&&<button className="admin-plain-button" disabled={working} onClick={()=>requestLeave(()=>setEditing(false))}><DirectionIcon direction="left" size={17}/>სიაში დაბრუნება</button>}</div>
  {message&&<p className="admin-notice" role="status">{message}{message.includes('SQL')&&<> <a href="/database-setup.sql" download className="text-link">სრული SQL ფაილის ჩამოტვირთვა</a></>}</p>}
  {editing?<form className="admin-form admin-editor" onSubmit={save} aria-busy={busy||uploading}>
   {(table==='products'||table==='furniture')?<><div className="admin-product-layout">
    <div className="admin-product-information">
     <fieldset disabled={working}><legend>პროდუქტის ინფორმაცია</legend><div className="admin-fields">{mainFields.filter(f=>!(table==='products'&&['price','sale_price','height'].includes(f)&&hasVariantRows(draft.variants))).map(f=><div key={f} className={['name','category_id','category_slug','variants','height','description','dimensions_or_set_details'].includes(f)?'full':''}>{renderField(f)}</div>)}</div></fieldset>
     <fieldset disabled={working}><legend>ხელმისაწვდომობა</legend><div className="admin-fields">{statusFields.map(f=><div key={f}>{renderField(f)}</div>)}</div></fieldset>
    </div>
    <fieldset disabled={working} className="admin-product-images"><legend>პროდუქტის ფოტოები</legend>
     <p className="admin-field-hint">პირველი ფოტო ქარდზე გამოჩნდება, დამატებითი ფოტოები კი პროდუქტის გალერეაში.</p>
     <div className="admin-photo-fields">{imageFields.map(f=><div key={f} className={f==='image_url'?'admin-primary-photo':'admin-extra-photos'}>{renderField(f)}{f==='image_url'&&!draft.image_url&&<div className="admin-product-photo-empty">{table==='products'?<Sprout size={32}/>:<Armchair size={32}/>}<span>აქ გამოჩნდება მთავარი ფოტო</span></div>}</div>)}</div>
     <p className="admin-field-hint">JPG, PNG ან WebP · თითო ფოტო მაქსიმუმ 8 MB</p>
    </fieldset>
   </div>{table==='products'?<AdminPlantCare draft={draft} disabled={working} onChange={(f,v)=>setDraft(d=>({...d,[f]:v as Row[string]}))}/>:<AdminFurnitureDetails draft={draft} disabled={working} onChange={(f,v)=>setDraft(d=>({...d,[f]:v as Row[string]}))}/>}</>:<>
   <fieldset disabled={working}><legend>{table==='site_settings'?'საიტის ინფორმაცია':'ძირითადი ინფორმაცია'}</legend><div className="admin-fields">{mainFields.map(f=><div key={f} className={['description','excerpt','body','dimensions_or_set_details','includes'].includes(f)?'full':''}>{renderField(f)}</div>)}</div></fieldset>
   {imageFields.length>0&&<fieldset disabled={working}><legend>ფოტოები</legend><p className="admin-field-hint">JPG, PNG ან WebP · თითო ფოტო მაქსიმუმ 8 MB</p><div className="admin-fields">{imageFields.map(f=><div className="full admin-media-field" key={f}>{renderField(f)}</div>)}</div></fieldset>}
   {statusFields.length>0&&<fieldset disabled={working}><legend>გამოჩენა და პარამეტრები</legend><div className="admin-fields">{statusFields.map(f=><div key={f}>{renderField(f)}</div>)}</div></fieldset>}
   </>}
   <div className="admin-savebar"><span>{uploading?'ფაილი იტვირთება…':dirty?'შეუნახავი ცვლილებები':draft.id?'არსებული ჩანაწერის რედაქტირება':'ახალი ჩანაწერი'}</span><div>{table!=='site_settings'&&<button className="button secondary" type="button" disabled={working} onClick={()=>requestLeave(()=>setEditing(false))}>გაუქმება</button>}<button className="button" disabled={working}>{busy||uploading?<><LoaderCircle className="admin-spinner" size={17}/>მიმდინარეობს…</>:'ცვლილებების შენახვა'}</button></div></div>
  </form>:<section className="admin-records" aria-label={tabs[table]}>
   <div className="admin-list-toolbar"><label className="admin-search"><Search size={19}/><input type="search" aria-label="ჩანაწერების ძიება" placeholder="მოძებნეთ სახელით…" value={query} onChange={e=>setQuery(e.target.value)}/></label><span>{ordering?'თანმიმდევრობა ინახება…':query?visibleRows.length+' / '+rows.length:rows.length} {!ordering&&'ჩანაწერი'}</span></div><p className="admin-order-hint">{query.trim()?'გადაადგილებისთვის გაასუფთავეთ ძიება.':'თანმიმდევრობის შესაცვლელად სახელური ზემოთ ან ქვემოთ გადაათრიეთ. ახალი ჩანაწერი ყოველთვის პირველია.'}</p>
   {busy?<div className="admin-empty" role="status"><LoaderCircle className="admin-spinner" size={22}/>მონაცემები იტვირთება…</div>:visibleRows.length===0?<div className="admin-empty"><FolderTree size={28}/><h2>{query?'ჩანაწერი ვერ მოიძებნა':'ჩანაწერები ჯერ არ არის'}</h2><p>{query?'სცადეთ სხვა საძიებო სიტყვა.':'პირველი ჩანაწერის შესაქმნელად გამოიყენეთ „დამატება“.'}</p></div>:<div className="admin-list">{visibleRows.map(r=>{const image=String(r.image_url??'');const Icon=icons[table];const category=cats.find(c=>c.id===r.category_id);return <article className="admin-row" data-order-id={String(r.id)} key={String(r.id)}>
    <div className="admin-row-content"><AdminReorderHandle id={String(r.id)} title={String(r.name??r.title??'ჩანაწერი')} rows={rows} onChange={setRows} onSave={(next,before)=>void saveOrder(next,before)} disabled={busy||ordering||Boolean(query.trim())}/><div className="admin-row-photo">{image?<img src={image} alt="" loading="lazy"/>:<Icon size={23}/>}</div><div className="admin-row-name"><strong>{String(r.name??r.title??'')}</strong><div className="admin-row-meta">{category&&<span>{String(category.name)}</span>}{Boolean(r.category_slug)&&<span>{String(cats.find(c=>c.slug===r.category_slug)?.name??furnitureCategories.find(c=>c.slug===r.category_slug)?.name??'')}</span>}{Array.isArray(r.variants)&&r.variants.length>0?<span>{r.variants.length} ზომა</span>:Boolean(r.height)&&<span>{heightInCentimeters(String(r.height))}</span>}{table==='garden_stories'&&<span className="admin-tag">{r.is_published?'გამოქვეყნებულია':'მონახაზი'}</span>}{table==='garden_stories'&&<StoryViews storyId={String(r.id)}/>}</div></div></div>
    <div className="admin-row-actions">{(table==='products'||table==='furniture')&&<span className="admin-row-price"><Price price={r.price===null||r.price===''||r.price===undefined?null:Number(r.price)} salePrice={r.sale_price===null||r.sale_price===''||r.sale_price===undefined?null:Number(r.sale_price)}/></span>}<button className="admin-edit-button" disabled={busy||ordering} onClick={()=>startEdit(r)}><Pencil size={16}/><span>რედაქტირება</span></button>{deleting===r.id?<div className="admin-delete-confirm"><span>წავშალოთ ჩანაწერი?</span><button className="admin-delete-button" onClick={()=>void remove(String(r.id))} disabled={busy||ordering}>წაშლა</button><button className="admin-plain-button" onClick={()=>setDeleting(null)}>გაუქმება</button></div>:<button className="admin-delete-button" aria-label={String(r.name??r.title)+': წაშლა'} disabled={busy||ordering} onClick={()=>setDeleting(String(r.id))}><Trash2 size={17}/></button>}</div>
   </article>})}</div>}
  </section>}
 </>}
 </main>
</div>}

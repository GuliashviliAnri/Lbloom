import {cache} from 'react';
import {notFound} from 'next/navigation';
import {catalog} from '@/lib/catalog';
import {staticSlugs} from '@/lib/static-slugs';
import {ProductDetail} from '@/components/site';
import StructuredData from '@/components/structured-data';
import {relatedProducts} from '@/lib/related-products';
import {previousPlantSlug} from '@/lib/slug-redirects';
import {productMetadata,productData,breadcrumbData} from '@/lib/seo';
export const revalidate=86400;
export async function generateStaticParams(){return staticSlugs(async()=>(await catalog('plants')).products);}
const load=cache(async(slug:string)=>{const [d,list]=await Promise.all([catalog('plants',slug),catalog('plants')]);let item=d.products.find(p=>p.slug===slug);
 // A renamed slug keeps working before the database migration renames the row.
 const previous=previousPlantSlug(slug);if(!item&&previous)item=list.products.find(p=>p.slug===previous);
 if(!item)notFound();return {d,list,item:{...item,slug}};});
export async function generateMetadata({params}:{params:Promise<{slug:string}>}){const {slug}=await params;const {item}=await load(slug);return productMetadata(item,false);}
export default async function Page({params}:{params:Promise<{slug:string}>}){
 const {slug}=await params;const {d,list,item}=await load(slug);
 return <>{d.connected&&<StructuredData data={[productData(item,false),breadcrumbData([{name:'მთავარი',path:'/'},{name:'მცენარეები',path:'/plants'},{name:item.name,path:'/plants/'+encodeURIComponent(item.slug)}])]}/>}<ProductDetail item={item} settings={d.settings} related={relatedProducts(item,list.products)} furniture={false}/></>;
}

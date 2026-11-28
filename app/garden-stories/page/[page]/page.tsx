import {notFound} from 'next/navigation';
import {pageMetadata,breadcrumbData} from '@/lib/seo';
import StructuredData from '@/components/structured-data';
import {catalog} from '@/lib/catalog';
import {Shell} from '@/components/site';
import {StoriesOtherPage,StoriesQuestion} from '@/components/stories-page';
import {splitStories,pageCount,pageItems} from '@/lib/story-list';
export const revalidate=86400;
// Older articles as normal pages so search engines find all of them. Reached as
// /garden-stories?page=N through a rewrite; the canonical URL is that ?page=N address.
async function load(raw:string){
 const page=Number(raw);if(!/^\d{1,3}$/.test(raw)||page<2)notFound();
 const d=await catalog('stories');const {rest}=splitStories(d.garden_stories);const pages=pageCount(rest);
 if(page>pages)notFound();
 return {d,page,pages,items:pageItems(rest,page)};
}
export async function generateStaticParams(){const {rest}=splitStories((await catalog('stories')).garden_stories);return Array.from({length:Math.max(0,pageCount(rest)-1)},(_,i)=>({page:String(i+2)}));}
export async function generateMetadata({params}:{params:Promise<{page:string}>}){const {page}=await params;const {page:n}=await load(page);return pageMetadata('საბაღე ამბები, გვერდი '+n+' | Lbloom','Lbloom-ის საბაღე ამბების არქივი, გვერდი '+n+': რჩევები მცენარეების შერჩევაზე, დარგვასა და მოვლაზე და ისტორიები ელიავას ბაზრობის საბაღე ცენტრიდან.','/garden-stories?page='+n);}
export default async function Page({params}:{params:Promise<{page:string}>}){
 const {page:raw}=await params;const {d,page,pages,items}=await load(raw);
 return <Shell settings={d.settings}>{d.connected&&<StructuredData data={breadcrumbData([{name:'მთავარი',path:'/'},{name:'საბაღე ამბები',path:'/garden-stories'},{name:'გვერდი '+page,path:'/garden-stories?page='+page}])}/>}
  <section className="container section page-section stories-page"><h1>საბაღე ამბები: გვერდი {page}</h1><StoriesOtherPage items={items} page={page} pages={pages}/><StoriesQuestion/></section>
 </Shell>;
}

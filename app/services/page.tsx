/* eslint-disable @next/next/no-html-link-for-pages -- Native links preserve navigation in the Sites runtime. */
import {pageMetadata,pageTitle,breadcrumbData} from '@/lib/seo';
import StructuredData from '@/components/structured-data';
import {catalog} from '@/lib/catalog';
import {Shell} from '@/components/site';
import ServiceRow from '@/components/service-row';
export const revalidate=86400;
export const metadata=pageMetadata(pageTitle("ჩვენი სერვისები"), "Lbloom-ის საბაღე სერვისები თბილისში: მცენარეების შერჩევა და კონსულტაცია, დარგვა, გამწვანება და სეზონური მოვლა. მოგვწერეთ ეზოს ფოტო და შევთანხმდეთ.", "/services");
export default async function Page(){
 const d=await catalog('services');
 return <Shell settings={d.settings}>{d.connected&&<StructuredData data={breadcrumbData([{name:'მთავარი',path:'/'},{name:'ჩვენი სერვისები',path:'/services'}])}/>}
  <section className="container section page-section services-page">
   <h1>ჩვენი სერვისები</h1>
   <p className="services-intro">შერჩევიდან დარგვამდე და მოვლამდე. ეზოს ფოტო მოგვწერე და გეტყვით, რით შეგვიძლია დაგეხმაროთ.</p>
   <ol className="service-rows">{d.services.map((s,i)=><ServiceRow key={s.id} service={s} index={i} settings={d.settings}/>)}</ol>

  </section>
 </Shell>;
}

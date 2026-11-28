import {pageMetadata,pageTitle,breadcrumbData} from '@/lib/seo';
import StructuredData from '@/components/structured-data';
import GardenStories from '@/components/garden-stories';
import {catalog} from '@/lib/catalog';import {Shell} from '@/components/site';
export const revalidate=86400;
export const metadata=pageMetadata(pageTitle("საბაღე ამბები და რჩევები"), "Lbloom-ის საბაღე ამბები და რჩევები: მცენარეების შერჩევა, დარგვა, მოვლა, ცოცხალი ღობე და ეზოს მოწყობა. წაიკითხეთ პრაქტიკული რჩევები ჩვენი გამოცდილებიდან.", "/garden-stories");

export default async function Page(){const d=await catalog('stories');return <Shell settings={d.settings}>{d.connected&&<StructuredData data={breadcrumbData([{name:'მთავარი',path:'/'},{name:'საბაღე ამბები',path:'/garden-stories'}])}/>}<section className="container section page-section stories-page"><h1>საბაღე ამბები</h1><GardenStories stories={d.garden_stories}/></section></Shell>}

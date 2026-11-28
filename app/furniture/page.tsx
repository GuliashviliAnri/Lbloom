import {pageMetadata,categoryTitle,breadcrumbData} from '@/lib/seo';
import StructuredData from '@/components/structured-data';
import {Suspense} from 'react';import {catalog} from '@/lib/catalog';import {Shell} from '@/components/site';import CatalogList from '@/components/catalog-list';
export const revalidate=86400;
export const metadata=pageMetadata(categoryTitle("ეზოს ავეჯი"), "ეზოს ავეჯი Lbloom-ში: სკამები, მაგიდები და კომპლექტები თქვენი ეზოსა და ტერასისთვის. ნახეთ ფოტოები, ფასები, ზომები და კომპლექტაცია, მიტანა თბილისში.", "/furniture");

export default async function Page(){const d=await catalog('furniture');return <Shell settings={d.settings}>{d.connected&&<StructuredData data={breadcrumbData([{name:'მთავარი',path:'/'},{name:'ეზოს ავეჯი',path:'/furniture'}])}/>}<section className="container section page-section plants-page"><div className="plants-page-heading"><div className="breadcrumbs"><a href="/">მთავარი</a><span>/</span><span>ეზოს ავეჯი</span></div><h1>ეზოს ავეჯი</h1></div><Suspense fallback={<p>იტვირთება…</p>}><CatalogList items={d.furniture} categories={d.categories} furniture={true}/></Suspense></section></Shell>}

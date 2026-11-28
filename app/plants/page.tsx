import {pageMetadata,categoryTitle,breadcrumbData} from '@/lib/seo';
import StructuredData from '@/components/structured-data';
import {Suspense} from 'react';import {catalog} from '@/lib/catalog';import {Shell} from '@/components/site';import CatalogList from '@/components/catalog-list';
export const revalidate=86400;
export const metadata=pageMetadata(categoryTitle("მცენარეები"), "მცენარეები თქვენი ეზოსთვის Lbloom-ის საბაღე ცენტრში ელიავას ბაზრობაზე: ტუია, ნაძვი, ცოცხალი ღობე და სხვა. ნახეთ ფასები, ზომები, ფოტოები და მარაგი.", "/plants");

export default async function Page(){const d=await catalog('plants');return <Shell settings={d.settings}>{d.connected&&<StructuredData data={breadcrumbData([{name:'მთავარი',path:'/'},{name:'მცენარეები',path:'/plants'}])}/>}<section className="container section page-section plants-page"><div className="plants-page-heading"><div className="breadcrumbs"><a href="/">მთავარი</a><span>/</span><span>მცენარეები</span></div><h1>მცენარეები</h1></div><Suspense fallback={<p>იტვირთება…</p>}><CatalogList items={d.products} categories={d.categories} furniture={false}/></Suspense></section></Shell>}

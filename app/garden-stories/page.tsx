import {pageMetadata,breadcrumbData} from '@/lib/seo';
import StructuredData from '@/components/structured-data';
import {catalog} from '@/lib/catalog';
import {Shell} from '@/components/site';
import {StoriesFirstPage,StoriesQuestion} from '@/components/stories-page';
import {splitStories} from '@/lib/story-list';
export const revalidate=86400;
export const metadata=pageMetadata("საბაღე ამბები: რჩევები ეზოსთვის, ისტორიები ელიავას ბაზრობიდან | Lbloom", "Lbloom-ის საბაღე ამბები: პრაქტიკული რჩევები მცენარეების შერჩევაზე, დარგვასა და მოვლაზე, ეზოს მოწყობაზე და ისტორიები ელიავას ბაზრობის საბაღე ცენტრიდან.", "/garden-stories");
// ?page=2, ?page=3 … are served by app/garden-stories/page/[page] (see the rewrite in next.config.ts).
export default async function Page(){
 const d=await catalog('stories');
 const {featured,rest}=splitStories(d.garden_stories);
 // The featured card needs the article text for its reading time and first sentences.
 const full=featured?(await catalog('stories',featured.slug)).garden_stories.find(s=>s.slug===featured.slug)??featured:undefined;
 return <Shell settings={d.settings}>{d.connected&&<StructuredData data={breadcrumbData([{name:'მთავარი',path:'/'},{name:'საბაღე ამბები',path:'/garden-stories'}])}/>}
  <section className="container section page-section stories-page"><h1>საბაღე ამბები</h1><StoriesFirstPage featured={full} rest={rest}/><StoriesQuestion/></section>
 </Shell>;
}

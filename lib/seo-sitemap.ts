import {siteUrl} from './seo';
import {splitStories,pageCount,pageItems} from './story-list';
import type {Item,Service,GardenStory} from './types';
import type {MetadataRoute} from 'next';
type Row={slug:string;updated_at?:string;created_at?:string};
const changed=(row:{updated_at?:string;created_at?:string})=>[row.updated_at,row.created_at].map(value=>value&&Number.isFinite(Date.parse(value))?Date.parse(value):0).reduce((a,b)=>Math.max(a,b),0);
const iso=(time:number)=>time?new Date(time).toISOString():undefined;
const newest=(rows:Row[])=>rows.reduce((a,row)=>Math.max(a,changed(row)),0);
/** Every public product, category, service and article URL; lastmod is the newest edit shown on that page. */
export function sitemapEntries(data:{products:Item[];furniture:Item[];services:Service[];garden_stories:GardenStory[]}):MetadataRoute.Sitemap{
 const stories=data.garden_stories.filter(story=>story.is_published);
 const lists:[string,Row[]][]=[['/plants',data.products],['/furniture',data.furniture],['/services',data.services],['/garden-stories',stories]];
 const all=lists.flatMap(([,rows])=>rows);
 const page=(path:string,time:number)=>{const lastModified=iso(time);return {url:siteUrl(path),...(lastModified?{lastModified}:{})};};
 const entries:MetadataRoute.Sitemap=[page('/',newest(all)),...lists.map(([path,rows])=>page(path,newest(rows))),page('/contact',0),page('/privacy',0)];
 for(const [path,rows] of lists)for(const row of rows)if(row.slug)entries.push(page(path+'/'+encodeURIComponent(row.slug),changed(row)));
 // Older stories pages (?page=2 …), so every article is reachable through a listing page.
 const {rest}=splitStories(stories);for(let n=2;n<=pageCount(rest);n++)entries.push(page('/garden-stories?page='+n,newest(pageItems(rest,n))));
 return [...new Map(entries.map(entry=>[entry.url,entry])).values()];
}

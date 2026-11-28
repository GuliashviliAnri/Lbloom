// /garden-stories: the newest article is featured; the rest are shown 6 at a time
// ("მეტის ნახვა" on the page, and ?page=2, ?page=3 … so search engines find every article).
import type {GardenStory} from './types';
export const storiesPerPage=6;
const time=(story:GardenStory)=>{const t=Date.parse(story.created_at??'');return Number.isFinite(t)?t:0;};
export function newestFirst(stories:GardenStory[]){return [...stories].sort((a,b)=>time(b)-time(a));}
/** Featured story and the grid list without it (so the featured one is never shown twice). */
export function splitStories(stories:GardenStory[]){const [featured,...rest]=newestFirst(stories);return {featured,rest};}
export function pageCount(rest:GardenStory[]){return Math.max(1,Math.ceil(rest.length/storiesPerPage));}
export function pageItems(rest:GardenStory[],page:number){return rest.slice((page-1)*storiesPerPage,page*storiesPerPage);}
/** Plain text of a stored article body (rich HTML or plain text). */
export function plainText(body:string){return body.replace(/<!--[\s\S]*?-->/g,' ').replace(/<br\s*\/?>/gi,' ').replace(/<\/(p|div|h\d|li)>/gi,' ').replace(/<[^>]+>/g,' ').replace(/&nbsp;/g,' ').replace(/&amp;/g,'&').replace(/&quot;/g,'"').replace(/&#39;/g,"'").replace(/&lt;/g,'<').replace(/&gt;/g,'>').replace(/\s+/g,' ').trim();}
/** "X წთ საკითხავი" at about 200 words a minute. */
export function readingMinutes(body:string){const words=plainText(body).split(' ').filter(Boolean).length;return Math.max(1,Math.round(words/200));}
/** The first one or two sentences, kept short for the featured card. */
export function leadSentences(text:string,max=240){
 const sentences=plainText(text).match(/[^.!?]+[.!?]+/g)??[plainText(text)];
 let out=sentences[0]?.trim()??'';
 if(sentences[1]&&(out+' '+sentences[1].trim()).length<=max)out+=' '+sentences[1].trim();
 return out.length>max?out.slice(0,max-1).replace(/\s+\S*$/,'')+'…':out;
}
/** Removes quotation marks that wrap a whole title: „რატომ…“ → რატომ… */
export function unquoteTitle(title:string){const t=title.trim();return /^[„"“”«']/.test(t)&&/[„"“”»']$/.test(t)?t.slice(1,-1).trim():t;}

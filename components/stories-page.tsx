/* eslint-disable @next/next/no-html-link-for-pages -- Native links preserve navigation in the Sites runtime. */
import type {GardenStory} from '@/lib/types';
import ResponsiveImage from './responsive-image';
import StoryDate from './story-date';
import StoriesList from './stories-list';
import StoryCard from './story-card';
import {WhatsAppIcon} from './contact-icons';
import {leadSentences,readingMinutes,storiesPerPage} from '@/lib/story-list';

/** Newest article: big photo left; date, reading time, title, first sentences and "წაიკითხე" right. */
export function FeaturedStory({story}:{story:GardenStory}){
 const href='/garden-stories/'+story.slug;
 return <article className="story-featured-card">
  <a className="story-featured-photo" href={href} tabIndex={-1} aria-hidden="true"><ResponsiveImage src={story.image_url} alt="" width={1200} height={900} sizes="(max-width:767px) 100vw, 55vw" fetchPriority="high"/></a>
  <div className="story-featured-copy">
   <p className="story-featured-meta"><StoryDate value={story.created_at}/><span aria-hidden="true">·</span><span>{readingMinutes(story.body||story.excerpt)} წთ საკითხავი</span></p>
   <h2><a href={href}>{story.title}</a></h2>
   <p className="story-featured-lead">{leadSentences(story.body||story.excerpt)}</p>
   <a className="button" href={href}>წაიკითხე<span className="sr-only">: {story.title}</span></a>
  </div>
 </article>;
}

/** Green strip at the bottom of the stories pages. */
export function StoriesQuestion(){
 return <aside className="stories-question" aria-labelledby="stories-question-title">
  <div><h2 id="stories-question-title">შეკითხვა გაქვს შენს ეზოზე?</h2><p>მოგვწერე ფოტო და გიპასუხებთ, რა გააკეთო.</p></div>
  <a className="button stories-question-button" href="https://wa.me/995574240286" target="_blank" rel="noopener noreferrer"><WhatsAppIcon/>მოგვწერე WhatsApp-ზე</a>
 </aside>;
}

/** Page 1: featured + first 6 (more on "მეტის ნახვა"). */
export function StoriesFirstPage({featured,rest}:{featured?:GardenStory;rest:GardenStory[]}){
 if(!featured)return <p className="empty">საბაღე ამბები მალე დაემატება.</p>;
 return <><ul className="story-card-grid stories-grid"><li><StoryCard story={featured}/></li>{rest.slice(0,2).map(story=><li key={story.id}><StoryCard story={story}/></li>)}</ul>{rest.length>2&&<StoriesList stories={rest.slice(2)} first={storiesPerPage-2} step={storiesPerPage}/>}</>;
}

/** Pages 2, 3 …: plain crawlable lists with previous/next links. */
export function StoriesOtherPage({items,page,pages}:{items:GardenStory[];page:number;pages:number}){
 const link=(n:number)=>n<=1?'/garden-stories':'/garden-stories?page='+n;
 return <>
  <ul className="story-card-grid stories-grid">{items.map(story=><li key={story.id}><StoryCard story={story}/></li>)}</ul>
  <nav className="stories-pages" aria-label="გვერდები">
   <a className="button secondary" href={link(page-1)}>წინა გვერდი</a>
   <span>გვერდი {page} / {pages}</span>
   {page<pages&&<a className="button secondary" href={link(page+1)}>შემდეგი გვერდი</a>}
  </nav>
 </>;
}

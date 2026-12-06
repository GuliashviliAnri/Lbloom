/* eslint-disable @next/next/no-html-link-for-pages -- Native links preserve navigation in the Sites runtime. */
import type {GardenStory} from '@/lib/types';
import StoriesList from './stories-list';
import StoryCard from './story-card';
import {storiesPerPage} from '@/lib/story-list';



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

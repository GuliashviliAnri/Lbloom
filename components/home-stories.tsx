/* eslint-disable @next/next/no-html-link-for-pages -- Native links preserve navigation in the Sites runtime. */
import type {GardenStory} from '@/lib/types';
import ResponsiveImage from './responsive-image';
import StoryDate from './story-date';
import DirectionIcon from './direction-icon';
/** One article card: photo, date, title and "წაიკითხე →" (home page and /garden-stories). */
export function StoryTile({story}:{story:GardenStory}){
 return <a className="home-story" href={'/garden-stories/'+story.slug}>
  <span className="home-story-photo"><ResponsiveImage src={story.image_url} alt="" width={800} height={560} sizes="(max-width:599px) 90vw, (max-width:1023px) 46vw, 30vw"/></span>
  <StoryDate value={story.created_at}/>
  <h3>{story.title}</h3>
  <span className="home-story-more">წაიკითხე<DirectionIcon size={16}/></span>
 </a>;
}
/** Home page "საბაღე ამბები": the 4 latest articles side by side (lb-HomeNew.png). */
export default function HomeStories({stories}:{stories:GardenStory[]}){
 const latest=stories.slice(0,4);
 if(!latest.length)return <div className="empty">საბაღე ამბები მალე დაემატება.</div>;
 return <ul className="home-stories">{latest.map(story=><li key={story.id}><StoryTile story={story}/></li>)}</ul>;
}

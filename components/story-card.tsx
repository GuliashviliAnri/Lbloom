/* eslint-disable @next/next/no-html-link-for-pages -- Native links preserve navigation in the Sites runtime. */
import type {GardenStory} from '@/lib/types';
import ResponsiveImage from './responsive-image';
import StoryDate from './story-date';
import DirectionIcon from './direction-icon';
/** One article card, styled like the product cards (lb-Fixes.png): photo on top, then date,
 * title (at most 3 lines) and "წაიკითხე →". The whole card is one link. Used on the home page and /garden-stories. */
export default function StoryCard({story,priority=false}:{story:GardenStory;priority?:boolean}){
 return <a className="story-card-v2" href={'/garden-stories/'+story.slug}>
  <span className="story-card-v2-photo"><ResponsiveImage src={story.image_url} alt="" width={800} height={520} loading={priority?'eager':'lazy'} sizes="(max-width:599px) 92vw, (max-width:1023px) 46vw, 30vw"/></span>
  <span className="story-card-v2-body">
   <StoryDate value={story.created_at}/>
   <h3>{story.title}</h3>
   <span className="story-card-v2-more">წაიკითხე<DirectionIcon size={16}/></span>
  </span>
 </a>;
}
